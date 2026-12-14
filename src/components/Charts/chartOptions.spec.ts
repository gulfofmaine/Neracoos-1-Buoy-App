import Highcharts from "highcharts"
import { afterEach, describe, it, expect, vi } from "vitest"
import { baseChartOptions, noLegendChartOptions } from "./chartOptions"

describe("reduced motion", () => {
  afterEach(async () => {
    vi.unstubAllGlobals()
    // Highcharts itself is loaded once (resetModules does not reload it), so undo what a test set on it
    const { getHighcharts } = await import("@highcharts/react")
    getHighcharts().setOptions({ chart: { animation: true }, plotOptions: { series: { animation: true } } })
  })

  async function animationWhen(reduce: boolean) {
    vi.resetModules()
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: reduce && query === "(prefers-reduced-motion: reduce)",
    }))
    const { getHighcharts } = await import("@highcharts/react")
    await import("./chartOptions")
    const options = getHighcharts().getOptions()
    return { chart: options.chart?.animation, series: options.plotOptions?.series?.animation }
  }

  it("turns chart animations off when the reader asks for less motion", async () => {
    expect(await animationWhen(true)).toEqual({ chart: false, series: false })
  })

  it("leaves them on otherwise", async () => {
    const animation = await animationWhen(false)
    expect(animation.chart).not.toBe(false)
    expect(animation.series).not.toBe(false)
  })
})

describe("chart time options", () => {
  // Highcharts 12+ defaults to UTC unless `timezone` is explicitly `undefined`,
  // which would put the axis out of step with the toLocaleString() tooltips.
  it("uses the browser's local timezone", () => {
    expect(baseChartOptions.time).toHaveProperty("timezone", undefined)
    expect(noLegendChartOptions.time).toHaveProperty("timezone", undefined)
  })

  it("labels axis hours the same as Date's local hours", () => {
    const time = new Highcharts.Time(baseChartOptions.time)
    const ts = Date.UTC(2026, 11, 7, 18)

    expect(Number(time.dateFormat("%H", ts))).toBe(new Date(ts).getHours())
  })
})
