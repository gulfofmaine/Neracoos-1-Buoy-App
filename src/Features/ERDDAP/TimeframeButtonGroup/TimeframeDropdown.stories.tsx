import preview from "#.storybook/preview"
import { expect, fn, waitFor } from "storybook/test"

import { freezeTime } from "stories/chartFixtures"

import { TimeframeDropdown } from "./index"

const meta = preview.meta({
  component: TimeframeDropdown,
  args: {
    id: "timeframe-dropdown",
    value: "24h",
    handleChange: fn(),
  },
  beforeEach: () => freezeTime(),
  decorators: [
    (Story) => (
      // Room for the open menu so the screenshot isn't clipped
      <div style={{ minHeight: 220, width: 300 }} className="p-2">
        <Story />
      </div>
    ),
  ],
})

export const Closed = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Last 24 hours" })).toBeVisible()
  },
})

export const NoPreset = meta.story({
  args: { value: "custom" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Timeframes" })).toBeVisible()
  },
})

export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Last 24 hours" }))
    await waitFor(() => expect(canvas.getByText("Last 7 days")).toBeVisible())
    await expect(canvas.getByText("Last 30 days")).toBeVisible()
    // The selected preset shows in both the toggle and the menu
    await expect(canvas.getAllByText("Last 24 hours")).toHaveLength(2)
  },
})

export const SelectSevenDays = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Last 24 hours" }))
    await userEvent.click(await canvas.findByText("Last 7 days"))
    await expect(args.handleChange).toHaveBeenCalledWith("7d")
  },
})
