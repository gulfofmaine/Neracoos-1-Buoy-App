import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { regions } from "Shared/regions"
import { platforms } from "stories/platforms"

import { ErddapPlatformListBase } from "./index"

const meta = preview.meta({
  component: ErddapPlatformListBase,
  args: { platforms },
  decorators: [
    (Story) => (
      // minHeight keeps the empty state screenshottable (a zero-height canvas can't be captured)
      <div style={{ width: 320, minHeight: 40 }}>
        <Story />
      </div>
    ),
  ],
})

/** Three of the fixture buoys are inside the offshore region */
export const OffshoreGulfOfMaine = meta.story({
  args: { boundingBox: regions.OffshoreGOM.bbox },
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole("link")
    await expect(links).toHaveLength(3)
    // Sorted by id, numerically
    await expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/platform/44005",
      "/platform/44098",
      "/platform/E01 - 44032",
    ])
  },
})

export const NoPlatformsInRegion = meta.story({
  args: { boundingBox: regions.DowneastMaine.bbox },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).not.toBeInTheDocument()
  },
})
