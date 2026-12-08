import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { regionMenuList } from "Shared/regions"

import RegionIndexSidebar from "./page"

const meta = preview.meta({
  component: RegionIndexSidebar,
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Regions" })).toBeVisible()
    await expect(canvas.getAllByRole("link")).toHaveLength(regionMenuList.length)
  },
})
