import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import NotFound from "./not-found"

const meta = preview.meta({
  component: NotFound,
})

export const NotFoundPage = meta.story({
  name: "Not Found",
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "This page has drifted away" })).toBeVisible()
    await expect(canvas.getByRole("link", { name: "map of platforms" })).toHaveAttribute("href", "/")
  },
})
