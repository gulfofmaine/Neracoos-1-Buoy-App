import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { freezeTime } from "stories/chartFixtures"
import { WL_SNAPSHOT_NOW } from "stories/waterLevelPlatform"

import { WLLegend } from "./WLLegend"

const meta = preview.meta({
  component: WLLegend,
  beforeEach: () => freezeTime(WL_SNAPSHOT_NOW),
  decorators: [
    (Story) => (
      // The legend is absolutely positioned over the map, so give it a map-like box with room for the open menu
      <div style={{ position: "relative", width: 400, height: 260, background: "#dde3e8" }}>
        <Story />
      </div>
    ),
  ],
})

export const Closed = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Legend" })).toBeVisible()
    await expect(canvas.queryByText("No Flooding")).not.toBeInTheDocument()
  },
})

export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Legend" }))

    await expect(canvas.getByText("Pred")).toBeVisible()
    await expect(canvas.getByText("Obs")).toBeVisible()
    // Only the observed column is labelled; the predicted column is color dots alone
    for (const label of ["No Flooding", "Action", "Minor", "Moderate", "Major", "No Data"]) {
      const items = canvas.getAllByText(label)
      await expect(items).toHaveLength(1)
      await expect(items[0]).toBeVisible()
    }
  },
})
