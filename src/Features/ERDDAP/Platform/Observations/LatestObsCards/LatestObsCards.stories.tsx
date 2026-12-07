import preview from "#.storybook/preview"
import { expect, fn } from "storybook/test"

import { PlatformFeature } from "Features/ERDDAP/types"
import { UnitSelectorBase } from "Features/Units/UnitSelector"
import { UnitSystem } from "Features/Units/types"

import { freezeTime } from "stories/chartFixtures"
import { platform } from "stories/platform"

import { ErddapObservationCards } from "./LatestObsCards"

const meta = preview.meta({
  component: ErddapObservationCards,
  args: {
    platform: platform as PlatformFeature,
    unitSystem: UnitSystem.english,
    laterThan: new Date("2020-02-03T12:00:00Z"),
  },
  parameters: {
    nextjs: { appDirectory: true },
  },
  beforeEach: () => freezeTime(),
  decorators: [
    (Story) => (
      <div className="p-3 bg-light" style={{ minHeight: 600, width: 900 }}>
        <Story />
      </div>
    ),
  ],
})

export const English = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Latest Conditions")).toBeVisible()
    await expect(canvas.getByText("Last updated")).toBeVisible()
    await expect(canvas.getByText("Waves")).toBeVisible()
    await expect(canvas.getByText("Wind")).toBeVisible()
  },
})

export const Metric = meta.story({
  args: { unitSystem: UnitSystem.metric },
})

export const WithUnitSelector = meta.story({
  args: {
    unitSelector: <UnitSelectorBase system={UnitSystem.english} switchUnits={fn()} />,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Unit system")).toBeVisible()
  },
})

export const NoRecentData = meta.story({
  args: {
    laterThan: new Date("2020-03-01T00:00:00Z"),
    // Highlighted time series are shown regardless of age, so un-highlight them
    platform: {
      ...(platform as PlatformFeature),
      properties: {
        ...platform.properties,
        readings: platform.properties.readings.map((ts) => ({ ...ts, highlighted: "No" as const })),
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/There is no recent data from/)).toBeVisible()
  },
})
