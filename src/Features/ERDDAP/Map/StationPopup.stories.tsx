import preview from "#.storybook/preview"
import Button from "react-bootstrap/Button"
import { expect } from "storybook/test"

import { PlatformFeature } from "Features/ERDDAP/types"
import { UnitSystem } from "Features/Units/types"

import { freezeTime } from "stories/chartFixtures"
import { platform } from "stories/platform"
import { withUnitSystem } from "stories/unitStore"

import { StationPopupContent } from "./StationPopup"

const typedPlatform = platform as PlatformFeature

// Shortly after M01's latest readings (2020-02-04T13:00Z), so they all count as within the last day
const AFTER_READINGS = new Date("2020-02-04T13:30:00Z")
// Weeks later, so nothing is recent
const WEEKS_LATER = new Date("2020-03-15T13:30:00Z")

// Only the groups: drop the wave readings so that just wind and the non-group metrics remain
const noWaves: PlatformFeature = {
  ...typedPlatform,
  properties: {
    ...typedPlatform.properties,
    readings: typedPlatform.properties.readings.filter(
      (ts) => !/wave/i.test(ts.data_type.standard_name) && !/wave/i.test(ts.data_type.long_name),
    ),
  },
}

const meta = preview.meta({
  component: StationPopupContent,
  args: { platform: typedPlatform },
  beforeEach: () => freezeTime(AFTER_READINGS),
  decorators: [
    // PlatformLayer renders the popup inside a dark button
    (Story) => (
      <Button variant="dark" size="sm">
        <Story />
      </Button>
    ),
  ],
})

export const English = meta.story({
  decorators: [withUnitSystem(UnitSystem.english)],
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Station: M01")).toBeVisible()
    await expect(canvas.getByText("Last updated:")).toBeVisible()
    await expect(canvas.getByText("Wind:")).toBeVisible()
    await expect(canvas.getByText("Waves:")).toBeVisible()
  },
})

export const Metric = meta.story({
  decorators: [withUnitSystem(UnitSystem.metric)],
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Station: M01")).toBeVisible()
    await expect(canvas.getByText("Wind:")).toBeVisible()
    await expect(canvas.getByText("Waves:")).toBeVisible()
  },
})

/**
 * Without readings in the last day the wind, wave and standard metrics drop out.
 * Series highlighted "Before"/"After" are not time filtered, so they (and "Last updated") remain.
 */
export const NoRecentData = meta.story({
  beforeEach: () => freezeTime(WEEKS_LATER),
  decorators: [withUnitSystem(UnitSystem.english)],
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Station: M01")).toBeVisible()
    await expect(canvas.queryByText("Wind:")).not.toBeInTheDocument()
    await expect(canvas.queryByText("Waves:")).not.toBeInTheDocument()
  },
})

/** With only one group, up to three other metrics fit in the popup. */
export const SingleGroup = meta.story({
  args: { platform: noWaves },
  decorators: [withUnitSystem(UnitSystem.english)],
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Wind:")).toBeVisible()
    await expect(canvas.queryByText("Waves:")).not.toBeInTheDocument()
  },
})
