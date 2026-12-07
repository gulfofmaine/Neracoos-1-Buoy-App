import preview from "#.storybook/preview"
import { expect, waitFor } from "storybook/test"
import Row from "react-bootstrap/Row"

import { PlatformFeature } from "Features/ERDDAP/types"
import { pickWindTimeSeries } from "Features/ERDDAP/utils/wind"
import { UnitSystem } from "Features/Units/types"

import { freezeTime } from "stories/chartFixtures"
import { platform } from "stories/platform"
import { windDatasets } from "stories/windDatasets"

import { DisplayWindCard } from "./wind"

const typedPlatform = platform as PlatformFeature

// Like ErddapCurrentPlatformConditions: load the last 12 hours of data, and show exactly the range of that data.
// The chart also only draws readings from the last `days` (1) before "now", so freeze "now" at the
// fixture's last wind reading (2020-02-04T13:00Z).
const now = new Date("2020-02-04T13:00:00Z")
const datasets = windDatasets(typedPlatform, new Date(now.valueOf() - 12 * 60 * 60 * 1000))
const times = datasets.flatMap((ds) => ds.timeSeries.map((r) => r.time.valueOf()))
const startTime = new Date(Math.min(...times))
const endTime = new Date(Math.max(...times))

/** Fail on an empty chart: speed and gust lines and the direction barbs must all be drawn */
async function expectDrawnSeries(canvasElement: HTMLElement) {
  await waitFor(() => {
    expect(canvasElement.querySelectorAll(".highcharts-spline-series path.highcharts-graph")).toHaveLength(2)
    // About one barb per hour over the 12 hours of data
    expect(
      canvasElement.querySelectorAll(".highcharts-windbarb-series .highcharts-point").length,
    ).toBeGreaterThanOrEqual(10)
  })
}

const meta = preview.meta({
  component: DisplayWindCard,
  args: {
    platform: typedPlatform,
    datasets,
    unitSystem: UnitSystem.english,
    timeSeries: pickWindTimeSeries(typedPlatform).timeSeries,
    startTime,
    endTime,
  },
  parameters: {
    nextjs: { appDirectory: true },
  },
  beforeEach: () => freezeTime(now),
  decorators: [
    (Story) => (
      <div className="p-3 bg-light" style={{ width: 600, minHeight: 320 }}>
        <Row xs={1}>
          <Story />
        </Row>
      </div>
    ),
  ],
})

export const English = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/Winds/)).toBeVisible()
    await expectDrawnSeries(canvasElement)
  },
})

export const Metric = meta.story({
  args: { unitSystem: UnitSystem.metric },
  play: async ({ canvasElement }) => {
    await expectDrawnSeries(canvasElement)
  },
})

export const NoWindData = meta.story({
  args: { datasets: [] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".chart-card")).toBeNull()
  },
})
