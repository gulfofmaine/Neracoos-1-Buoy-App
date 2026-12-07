import preview from "#.storybook/preview"
import { useParams } from "@storybook/nextjs-vite/navigation.mock"
import { expect, fn, mocked } from "storybook/test"

import { WaterLevelSensorSelector } from "Features/ERDDAP/waterLevel/sensorSelector"
import { UnitSelectorBase } from "Features/Units/UnitSelector"
import { UnitSystem } from "Features/Units/types"
import { freezeTime } from "stories/chartFixtures"
import { withProgressProvider } from "stories/progressProvider"
import { otherWaterLevelSensors, waterLevelPlatform, WL_SNAPSHOT_NOW } from "stories/waterLevelPlatform"

import { WLErddapObservationTable } from "./WLErddapObservationTable"

const oneDayBefore = (date: Date) => new Date(date.valueOf() - 24 * 60 * 60 * 1000)

const meta = preview.meta({
  component: WLErddapObservationTable,
  args: {
    platform: waterLevelPlatform,
    unitSystem: UnitSystem.english,
    laterThan: oneDayBefore(WL_SNAPSHOT_NOW),
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/water-level/sensor/CASM1", query: { start: "2026-12-05", end: "2026-12-08" } },
    },
  },
  beforeEach: () => freezeTime(WL_SNAPSHOT_NOW),
  decorators: [
    (Story) => (
      // Room for the open sensor menu
      <div style={{ width: 480, minHeight: 520 }} className="p-2">
        <Story />
      </div>
    ),
    // useRouter from @bprogress/next needs its provider (the last decorator is the outermost)
    withProgressProvider,
  ],
})

export const English = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Last updated at:")).toBeVisible()
    await expect(canvas.getByText(/Sea Surface Height/i)).toBeVisible()
  },
})

export const Metric = meta.story({
  args: { unitSystem: UnitSystem.metric },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Last updated at:")).toBeVisible()
  },
})

export const WithUnitSelector = meta.story({
  args: {
    unitSelector: <UnitSelectorBase system={UnitSystem.english} switchUnits={fn()} />,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Unit system:")).toBeVisible()
  },
})

export const WithSensorSelector = meta.story({
  args: {
    children: <WaterLevelSensorSelector sensors={[waterLevelPlatform, ...otherWaterLevelSensors]} />,
  },
  beforeEach: () => {
    mocked(useParams).mockReturnValue({ sensorId: "CASM1" })
    return freezeTime(WL_SNAPSHOT_NOW)
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /CASM1/ })).toBeVisible()
    // The datum selector appears once the datum offsets are picked up in an effect
    await expect(await canvas.findByText("Datum:")).toBeVisible()
  },
})

export const NoRecentData = meta.story({
  // Later than the last reading
  args: { laterThan: new Date("2026-12-07T15:30:00Z") },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/There is no recent data from/)).toBeVisible()
    await expect(canvas.queryByText("Last updated at:")).not.toBeInTheDocument()
  },
})
