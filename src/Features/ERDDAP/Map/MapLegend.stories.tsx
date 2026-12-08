import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { MapLegend } from "./index"

const meta = preview.meta({
  component: MapLegend,
  decorators: [
    (Story) => (
      // The legend is absolutely positioned over the map, so give it a map-like box
      <div style={{ position: "relative", height: 120, background: "#bfd9ea" }}>
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Recent Data")).toBeVisible()
    await expect(canvas.getByText("Out of Date")).toBeVisible()
  },
})
