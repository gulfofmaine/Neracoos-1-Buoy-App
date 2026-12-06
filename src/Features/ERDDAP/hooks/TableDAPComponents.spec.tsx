import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { PlatformTimeSeries } from "../types"
import { UseDatasets } from "./TableDAPComponents"

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/water-level/sensor/X"),
}))

vi.mock("@sentry/react", () => ({
  captureMessage: vi.fn(),
  addBreadcrumb: vi.fn(),
}))

const timeseries: PlatformTimeSeries = {
  data_type: { standard_name: "sea_surface_height", long_name: "Water Level", units: "m" },
  server: "http://neracoos.org/erddap",
  variable: "water_level",
  dataset: "sensor_X",
  start_time: "2010-01-01",
  constraints: {},
}

describe("UseDatasets", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("shows a reset alert and does not fetch when the start is after the end", () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)

    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <UseDatasets
          timeSeries={[timeseries]}
          startTime={new Date("2026-06-18T00:00:00Z")}
          endTime={new Date("2025-12-20T00:00:00Z")}
        >
          {() => <div>chart</div>}
        </UseDatasets>
      </QueryClientProvider>,
    )

    expect(screen.getByText(/start date is after the end date/i)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /reset to the default dates/i })).toHaveAttribute(
      "href",
      "/water-level/sensor/X",
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
