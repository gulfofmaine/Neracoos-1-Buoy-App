import preview from "#.storybook/preview"
import { expect, waitFor } from "storybook/test"

import { Datums } from "Features/ERDDAP/types"
import { UnitSystem } from "Features/Units/types"
import { freezeTime, sineSeries } from "stories/chartFixtures"
import { withProgressProvider } from "stories/progressProvider"
import { withUnitSystem } from "stories/unitStore"
import { waterLevelPlatform, WL_SNAPSHOT_NOW } from "stories/waterLevelPlatform"

import { WaterLevelChartDisplay } from "./chartDisplay"

const HOUR = 60 * 60 * 1000
const timeSeries = waterLevelPlatform.properties.readings.find((r) => r.flood_levels.length > 0)!
const datumOffset = timeSeries.datum_offsets.datum_mllw_meters

// The chart subtracts the datum offset from every reading, so the series are in meters
// relative to the sensor's native datum (NAVD88), like the flood levels (Action 1.6 m ... Major 2.7 m).
const observed = sineSeries("Observed", {
  start: new Date(WL_SNAPSHOT_NOW.valueOf() - 48 * HOUR),
  hours: 48,
  mean: 0.1,
  amplitude: 1.9,
})
const predicted = sineSeries("Predicted", {
  start: new Date(WL_SNAPSHOT_NOW.valueOf() - 48 * HOUR),
  hours: 96,
  mean: 0,
  amplitude: 1.5,
  phase: 0.2,
})
const forecast = sineSeries("Forecast", {
  start: WL_SNAPSHOT_NOW,
  hours: 48,
  mean: 0.1,
  amplitude: 1.7,
  phase: 0.4,
})

const startTime = new Date(WL_SNAPSHOT_NOW.valueOf() - 48 * HOUR)
const endTime = new Date(WL_SNAPSHOT_NOW.valueOf() + 48 * HOUR)

/** Wait for the chart to draw, and check that at least `minSeries` series were drawn */
async function expectDrawnSeries(canvasElement: HTMLElement, minSeries: number) {
  await waitFor(() =>
    expect(canvasElement.querySelectorAll(".highcharts-series").length).toBeGreaterThanOrEqual(minSeries),
  )
}

const meta = preview.meta({
  component: WaterLevelChartDisplay,
  args: {
    dataset: observed,
    predictedTidesDataset: predicted,
    forecastedTidesDatasets: [forecast],
    timeSeries,
    standardName: timeSeries.data_type.standard_name,
    datumOffset,
    datum: Datums.MLLW,
    platform: waterLevelPlatform,
    unitSystem: UnitSystem.english,
    startTime,
    endTime,
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/water-level/sensor/CASM1",
        query: { start: "2026-12-05", end: "2026-12-09", datum: Datums.MLLW },
      },
    },
  },
  beforeEach: () => freezeTime(WL_SNAPSHOT_NOW),
  decorators: [
    (Story) => (
      <div style={{ width: 960 }} className="p-2">
        <Story />
      </div>
    ),
    withUnitSystem(UnitSystem.english),
    // useRouter from @bprogress/next needs its provider (the last decorator is the outermost)
    withProgressProvider,
  ],
})

export const WithPredictionsAndForecast = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/for Station: CASM1/)).toBeVisible()
    await expectDrawnSeries(canvasElement, 3)
    await expect(canvas.getByText("Upcoming Tides")).toBeVisible()
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument()
  },
})

export const ObservedOnly = meta.story({
  args: { predictedTidesDataset: null, forecastedTidesDatasets: null },
  play: async ({ canvasElement }) => {
    await expectDrawnSeries(canvasElement, 1)
  },
})

export const Metric = meta.story({
  args: { unitSystem: UnitSystem.metric },
  decorators: [withUnitSystem(UnitSystem.metric)],
  play: async ({ canvasElement }) => {
    await expectDrawnSeries(canvasElement, 3)
  },
})
