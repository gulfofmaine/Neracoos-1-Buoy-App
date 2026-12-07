import preview from "#.storybook/preview"
import { expect } from "storybook/test"
import Row from "react-bootstrap/Row"

import { PlatformFeature } from "Features/ERDDAP/types"
import { currentConditionsTimeseries } from "Features/ERDDAP/utils/currentConditionsTimeseries"
import { UnitSystem } from "Features/Units/types"

import { freezeTime } from "stories/chartFixtures"
import { platform } from "stories/platform"

import { LatestObsCard } from "./LatestObsCard"

const typedPlatform = platform as PlatformFeature
const { waveTimeSeries, windTimeSeries, nonGroupTimeSeries } = currentConditionsTimeseries(
  typedPlatform,
  new Date("2020-02-03T12:00:00Z"),
)

const meta = preview.meta({
  component: LatestObsCard,
  args: {
    platform: typedPlatform,
    unitSystem: UnitSystem.english,
  },
  parameters: {
    nextjs: { appDirectory: true },
  },
  beforeEach: () => freezeTime(),
  decorators: [
    (Story) => (
      <div className="p-3 bg-light" style={{ width: 600, minHeight: 220 }}>
        <Row xs={3} className="w-100 g-1">
          <Story />
        </Row>
      </div>
    ),
  ],
})

export const Waves = meta.story({
  args: { timeSeries: waveTimeSeries },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Waves")).toBeVisible()
  },
})

export const Wind = meta.story({
  args: { timeSeries: windTimeSeries },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Gust:/)).toBeVisible()
  },
})

export const SingleValue = meta.story({
  args: {
    timeSeries: nonGroupTimeSeries.find((ts) => ts.data_type.standard_name === "air_temperature")!,
  },
})
