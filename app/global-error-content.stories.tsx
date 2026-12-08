import preview from "#.storybook/preview"
import { expect, fn } from "storybook/test"

import { GlobalErrorContent } from "./global-error-content"

const meta = preview.meta({
  component: GlobalErrorContent,
  args: { onReport: fn(), onRetry: fn() },
})

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /show me the form/ }))
    await expect(args.onReport).toHaveBeenCalledTimes(1)
    const retry = canvas.getByRole("button", { name: "Try again" })
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledTimes(1)
    // Keep the focus ring out of the screenshot
    retry.blur()
  },
})
