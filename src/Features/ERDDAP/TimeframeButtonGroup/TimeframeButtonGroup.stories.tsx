import preview from "#.storybook/preview"
import { expect, fn } from "storybook/test"

import { freezeTime } from "stories/chartFixtures"

import { TimeframeButtonGroup } from "./index"

const meta = preview.meta({
  component: TimeframeButtonGroup,
  args: {
    name: "time-frame-group",
    type: "radio",
    value: "7d",
    onChange: fn(),
  },
  beforeEach: () => freezeTime(),
})

export const SevenDays = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Last 7 days" })).toBeChecked()
    await expect(canvas.getByRole("radio", { name: "Last 24 hours" })).not.toBeChecked()
  },
})

export const Custom = meta.story({
  args: { value: "custom" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Custom..." })).toBeChecked()
  },
})

export const SelectThirtyDays = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByText("Last 30 days"))
    await expect(args.onChange).toHaveBeenCalledWith("30d", expect.anything())
  },
})
