import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import ContentBlock from "components/ContentBlock"
import { withBannerSpace } from "stories/bannerSpace"
import { contentSample } from "stories/contentSample"

import AboutLayout from "./layout"

const meta = preview.meta({
  component: AboutLayout,
  decorators: [withBannerSpace],
  parameters: { layout: "fullscreen" },
})

/** The sitewide banner above page content. Tall, so the screenshot may be clipped. */
export const WithContent = meta.story({
  args: { children: <ContentBlock content={contentSample} /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Tell us what you think!" })).toBeVisible()
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible()
  },
})
