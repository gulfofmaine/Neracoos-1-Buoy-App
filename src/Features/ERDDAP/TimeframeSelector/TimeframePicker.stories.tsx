import preview from "#.storybook/preview"
import { expect, fn } from "storybook/test"

import { daysAgoRounded, daysInFuture } from "Shared/time"
import { freezeTime } from "stories/chartFixtures"

import { TimeframePicker } from "./TimeframePicker"

const start = new Date("2020-09-24T00:00:00Z")
const end = new Date("2020-10-01T00:00:00Z")

const meta = preview.meta({
  component: TimeframePicker,
  args: {
    start,
    end,
    graphFuture: false,
    handleStart: fn(),
    handleEnd: fn(),
  },
  beforeEach: () => freezeTime(),
  decorators: [
    (Story) => (
      // Room for the warning alert and tooltips
      <div style={{ minHeight: 220, width: 640 }} className="p-2">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Start:")).toHaveValue("2020-09-24")
    await expect(canvas.getByLabelText("End:")).toHaveValue("2020-10-01")
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument()
  },
})

export const GraphFuture = meta.story({
  args: { graphFuture: true, end: new Date("2020-10-04T00:00:00Z") },
  play: async ({ canvas }) => {
    // With graphing into the future the end date is not capped at today
    await expect(canvas.getByLabelText("End:")).not.toHaveAttribute("max")
    await expect(canvas.getByLabelText("End:")).toHaveValue("2020-10-04")
  },
})

export const InvalidOrder = meta.story({
  args: { start: new Date("2020-10-01T00:00:00Z"), end: new Date("2020-09-24T00:00:00Z") },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Please choose a date where the start is before the end")).toBeVisible()
  },
})

export const TooLong = meta.story({
  args: { start: new Date("2018-01-01T00:00:00Z"), end },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/less than one year/)).toBeVisible()
  },
})

export const Plot = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Plot" }))
    await expect(args.handleStart).toHaveBeenCalledWith(start)
    await expect(args.handleEnd).toHaveBeenCalledWith(end)
  },
})

export const Revert = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    // The revert button only has an icon, so it is the first button before "Plot"
    const [revert] = canvas.getAllByRole("button")
    await userEvent.click(revert)

    await expect(args.handleStart).toHaveBeenCalledWith(daysAgoRounded(7))
    await expect(args.handleEnd).toHaveBeenCalledWith(daysInFuture(0))
    await expect(canvas.getByLabelText("Start:")).toHaveValue("2020-09-24")
  },
})
