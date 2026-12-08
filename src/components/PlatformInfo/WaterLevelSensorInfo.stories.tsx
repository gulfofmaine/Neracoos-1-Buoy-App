import preview from "#.storybook/preview"
import { useParams } from "@storybook/nextjs-vite/navigation.mock"
import { expect, mocked } from "storybook/test"

import { PlatformFeature } from "Features/ERDDAP/types"
import { UnitSystem } from "Features/Units/types"
import { freezeTime } from "stories/chartFixtures"
import { withProgressProvider } from "stories/progressProvider"
import { withUnitSystem } from "stories/unitStore"
import { otherWaterLevelSensors, waterLevelPlatform, WL_SNAPSHOT_NOW } from "stories/waterLevelPlatform"

import { WaterLevelSensorInfo } from "./WaterLevelSensorInfo"

const meta = preview.meta({
  component: WaterLevelSensorInfo,
  args: {
    platform: waterLevelPlatform,
    sensors: [waterLevelPlatform, ...otherWaterLevelSensors],
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/water-level/sensor/CASM1", query: { start: "2026-12-05", end: "2026-12-08" } },
    },
  },
  beforeEach: () => {
    mocked(useParams).mockReturnValue({ sensorId: "CASM1" })
    return freezeTime(WL_SNAPSHOT_NOW)
  },
  decorators: [
    (Story) => (
      // Room for the open sensor menu
      <div style={{ width: 520, minHeight: 700 }} className="p-2">
        <Story />
      </div>
    ),
    // useRouter from @bprogress/next needs its provider (the last decorator is the outermost)
    withProgressProvider,
  ],
})

/** Tall, so the screenshot may be clipped at 900px. */
export const English = meta.story({
  decorators: [withUnitSystem(UnitSystem.english)],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Last updated at:")).toBeVisible()
  },
})

export const Metric = meta.story({
  decorators: [withUnitSystem(UnitSystem.metric)],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Last updated at:")).toBeVisible()
  },
})

export const WithAlert = meta.story({
  args: {
    platform: {
      ...waterLevelPlatform,
      properties: {
        ...waterLevelPlatform.properties,
        alerts: [
          {
            start_time: "2026-12-05",
            level: "WARNING",
            message: "The tide gauge is being serviced, so readings may be missing.",
          },
        ],
      },
    } as PlatformFeature,
  },
  decorators: [withUnitSystem(UnitSystem.english)],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("being serviced")
  },
})
