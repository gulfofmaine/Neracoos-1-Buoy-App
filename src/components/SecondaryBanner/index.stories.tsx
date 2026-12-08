import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { withBannerSpace } from "stories/bannerSpace"

import { SecondaryBanner } from "./index"

const meta = preview.meta({
  component: SecondaryBanner,
  decorators: [withBannerSpace],
  args: { children: "A short announcement for everyone using the dashboard." },
})

export const Secondary = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("A short announcement")
  },
})

export const Warning = meta.story({ args: { variant: "warning" } })

export const Info = meta.story({ args: { variant: "info" } })
