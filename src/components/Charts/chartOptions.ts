import { getHighcharts } from "@highcharts/react"
import type { Options } from "highcharts"

/**
 * Highcharts does not follow the reader's reduced motion setting by itself, so switch its animations off when they
 * ask for less motion. On the Highcharts instance `@highcharts/react` renders with, as every chart imports this.
 *
 * (Screenshot tests rely on this too: they freeze the clock, which Highcharts' animations read, so an animated
 * redraw, like the one WebKit's full page screenshots cause, would never finish.)
 */
if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
  getHighcharts().setOptions({ chart: { animation: false }, plotOptions: { series: { animation: false } } })
}

/**
 * Options shared by every chart.
 *
 * `@highcharts/react` leaves Highcharts' defaults on (a "Chart title" and the Highcharts.com credits),
 * which the charts here never displayed, so switch them off.
 *
 * Dates are displayed in the browser's local timezone, so axis labels match the `toLocaleString()` tooltips.
 * Highcharts 12+ defaults to UTC, so `timezone` must be explicitly `undefined` rather than omitted.
 */
export const baseChartOptions: Options = {
  time: {
    timezone: undefined,
  },
  title: {
    text: "",
  },
  credits: {
    enabled: false,
  },
}

/** Base options for charts that have no legend. Charts with a legend should render a `<Legend />` instead. */
export const noLegendChartOptions: Options = {
  ...baseChartOptions,
  legend: {
    enabled: false,
  },
}
