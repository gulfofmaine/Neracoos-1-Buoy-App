import preview from "#.storybook/preview"
import { expect, waitFor } from "storybook/test"

import { UnitSystem } from "Features/Units/types"
import { freezeTime } from "stories/chartFixtures"
import { withUnitSystem } from "stories/unitStore"
import { waterLevelPlatform, WL_SNAPSHOT_NOW } from "stories/waterLevelPlatform"

import { TidesTable } from "./TidesTable"

const observed = waterLevelPlatform.properties.readings.find((r) => r.flood_levels.length > 0)!

const meta = preview.meta({
  component: TidesTable,
  args: {
    platform: waterLevelPlatform,
    standardName: observed.data_type.standard_name,
    datumOffset: observed.datum_offsets.datum_mllw_meters,
    // Unused by the render
    predictedTidesDataset: null,
    forecastedTidesDatasets: null,
  },
  beforeEach: () => freezeTime(WL_SNAPSHOT_NOW),
  decorators: [
    (Story) => (
      <div style={{ width: 640 }} className="p-2">
        <Story />
      </div>
    ),
    withUnitSystem(UnitSystem.english),
  ],
})

export const English = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Upcoming Tides")).toBeVisible()
    await expect(canvas.getByRole("tab", { name: "NOAA Predicted Water Level" })).toHaveAttribute(
      "aria-selected",
      "true",
    )
    await expect(canvas.getAllByRole("row")).toHaveLength(5)
    // The 03:18Z high of 1.032 m is 1.032 - (-1.601) = 2.633 m above MLLW, or 8.64 ft
    await expect(canvas.getByText("8.64 ft")).toBeVisible()
  },
})

export const Metric = meta.story({
  decorators: [withUnitSystem(UnitSystem.metric)],
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/ m$/).length).toBeGreaterThan(0)
    await expect(canvas.queryByText(/ ft$/)).not.toBeInTheDocument()
  },
})

export const ForecastTab = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "NWS HydroMet Forecast" }))
    await expect(canvas.getByRole("tab", { name: "NWS HydroMet Forecast" })).toHaveAttribute("aria-selected", "true")
    // The forecast table has a header row and the next 4 tides, in the active tab pane
    const rows = canvas.getAllByRole("row").filter((row) => row.closest(".tab-pane.active"))
    await expect(rows).toHaveLength(5)
    // The pane fades in
    await waitFor(() => expect(rows[1]).toBeVisible())
  },
})

export const NoUpcomingTides = meta.story({
  // After the last tide in the snapshot
  beforeEach: () => freezeTime(new Date("2026-12-11T00:00:00Z")),
  play: async ({ canvas }) => {
    // The tabs still render, but with only a header row in each table
    await expect(canvas.getByText("Upcoming Tides")).toBeVisible()
    await expect(canvas.getAllByRole("row").length).toBeGreaterThan(0)
    await expect(canvas.queryAllByRole("cell")).toHaveLength(0)
  },
})
