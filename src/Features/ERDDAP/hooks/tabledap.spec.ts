import * as Sentry from "@sentry/react"
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest"
import { PlatformTimeSeries } from "../types"
import {
  FORBIDDEN,
  NO_DATA,
  checkErddapResponse,
  erddapRetry,
  getDatasetGroup,
  groupByServerDatasetConstraint,
  urlBuilder,
} from "./tabledap"

vi.mock("@sentry/react", () => ({
  captureMessage: vi.fn(),
  addBreadcrumb: vi.fn(),
}))

const timeseries: PlatformTimeSeries = {
  data_type: {
    standard_name: "air_temperature",
    long_name: "Air Temperature",
    units: "Celsius",
  },
  server: "http://neracoos.org/erddap",
  variable: "temp",
  dataset: "A01_met",
  start_time: "2010-01-01",
  constraints: {},
}
const startTime = new Date("2021-04-21T00:00:00Z")

describe("TableDAP urlBuilder", () => {
  it("Will produce a non-proxied URL when appropriate", () => {
    const url = urlBuilder([timeseries], startTime)

    expect(url).toEqual(
      "http://neracoos.org/erddap/tabledap/A01_met.json?time%2Ctemp&time%3E%3D%222021-04-21T00%3A00%3A00.000Z%22",
    )
    expect(url).not.toContain("proxy")
  })

  it("Will produce a proxy url when appropriate", () => {
    const cors_proxy_url = "/api/servers/1/proxy"
    const url = urlBuilder([{ ...timeseries, cors_proxy_url }], startTime)

    expect(url).toContain(cors_proxy_url)
    expect(url).toContain(
      "/api/servers/1/proxy/tabledap/A01_met.json?time%2Ctemp&time%3E%3D%222021-04-21T00%3A00%3A00.000Z%22",
    )
    expect(url).not.toContain("erddap")
  })
})

const emptyBody = `Error {\n    code=404;\n    message="Not Found: Your query produced no matching results. (nRows = 0)";\n}`
const unknownBody = `Error {\n    code=404;\n    message="Not Found: Currently unknown datasetID=Hohonu_tide_Bath_ME_nope";\n}`

describe("ERDDAP response handling", () => {
  const fetchGroup = groupByServerDatasetConstraint([timeseries])[0]

  const mockFetch = (body: string, status: number) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(body, { status })),
    )
  }

  beforeEach(() => {
    vi.mocked(Sentry.captureMessage).mockClear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("rejects with NO_DATA and skips Sentry for an empty-result 404", async () => {
    mockFetch(emptyBody, 404)

    await expect(getDatasetGroup(fetchGroup, startTime)).rejects.toThrow(NO_DATA)
    expect(Sentry.captureMessage).not.toHaveBeenCalled()
  })

  it("reports an unknown dataset 404 to Sentry", async () => {
    mockFetch(unknownBody, 404)

    await expect(getDatasetGroup(fetchGroup, startTime)).rejects.toThrow()
    expect(Sentry.captureMessage).toHaveBeenCalledTimes(1)
  })

  it("reports a 500 and does not fall through to json parsing", async () => {
    mockFetch("Internal Server Error", 500)

    const error = await getDatasetGroup(fetchGroup, startTime).catch((e) => e)
    expect(error).toBeInstanceOf(Error)
    expect(error).not.toBeInstanceOf(SyntaxError)
    expect(error.message).toContain("500")
    expect(Sentry.captureMessage).toHaveBeenCalledTimes(1)
  })

  it("rejects with FORBIDDEN on 403", async () => {
    mockFetch("Forbidden", 403)

    await expect(getDatasetGroup(fetchGroup, startTime)).rejects.toThrow(FORBIDDEN)
  })

  it("resolves for a valid 200 response", async () => {
    mockFetch(
      JSON.stringify({
        table: {
          columnNames: ["time", "temp"],
          columnTypes: ["String", "double"],
          columnUnits: ["UTC", "Celsius"],
          rows: [["2021-04-21T00:00:00Z", 12.5]],
        },
      }),
      200,
    )

    const result = await getDatasetGroup(fetchGroup, startTime)
    expect(result).toHaveLength(1)
    expect(result[0].timeSeries[0].reading).toBe(12.5)
    expect(Sentry.captureMessage).not.toHaveBeenCalled()
  })

  it("checkErddapResponse resolves for ok responses", async () => {
    await expect(checkErddapResponse(new Response("{}", { status: 200 }), "url")).resolves.toBeUndefined()
  })
})

describe("erddapRetry", () => {
  it("does not retry NO_DATA or FORBIDDEN", () => {
    expect(erddapRetry(0, new Error(NO_DATA))).toBe(false)
    expect(erddapRetry(0, new Error(FORBIDDEN))).toBe(false)
  })

  it("retries generic errors up to 3 times", () => {
    expect(erddapRetry(0, new Error("boom"))).toBe(true)
    expect(erddapRetry(3, new Error("boom"))).toBe(false)
  })
})
