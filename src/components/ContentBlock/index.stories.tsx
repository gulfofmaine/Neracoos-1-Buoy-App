import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { contentSample } from "stories/contentSample"

import ContentBlock from "./index"

const meta = preview.meta({
  component: ContentBlock,
  args: { content: contentSample },
})

/** Headings, paragraphs, links, bold text and a list, to show the global typography styles */
export const Typography = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(canvas.getByRole("heading", { level: 2 })).toBeVisible()
    await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible()
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
  },
})
