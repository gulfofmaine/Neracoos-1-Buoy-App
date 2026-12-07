import Highcharts from "highcharts"
import { describe, it, expect } from "vitest"
import { baseChartOptions, noLegendChartOptions } from "./chartOptions"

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
