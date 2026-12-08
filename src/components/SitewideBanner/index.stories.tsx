import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { withBannerSpace } from "stories/bannerSpace"

import { SitewideBanner } from "./index"

const meta = preview.meta({
  component: SitewideBanner,
  decorators: [withBannerSpace],
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Tell us what you think!" })).toBeVisible()
  },
})
