import preview from "#.storybook/preview"
import { AppProgressProvider as ProgressProvider } from "@bprogress/next"
import { expect, screen, waitFor } from "storybook/test"

import { freezeTime } from "stories/chartFixtures"

import { TimeframeSelector } from "./index"

const WATER_LEVEL_NOW = new Date("2024-06-15T12:00:00Z")

const pathname = "/platform/M01/observations/wind"

const meta = preview.meta({
  component: TimeframeSelector,
  args: { graphFuture: false },
  beforeEach: () => freezeTime(),
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname },
    },
  },
  decorators: [
    (Story) => (
      // Room above for the tooltip and the warning alert
      <div style={{ minHeight: 240, width: 640 }} className="d-flex flex-column justify-content-end p-2">
        <Story />
      </div>
    ),
    // useRouter from @bprogress/next needs its provider (the last decorator is the outermost).
    // disableStyle hides the progress bar and spinner that router.push starts, which would otherwise be
    // caught mid-animation in screenshots
    (Story) => (
      <ProgressProvider disableStyle>
        <Story />
      </ProgressProvider>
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

const waterLevelParameters = {
  nextjs: {
    appDirectory: true,
    navigation: { pathname, query: { start: "2024-06-13", end: "2024-06-18" } },
  },
}

export const WaterLevel = meta.story({
  args: { isWaterLevel: true, graphFuture: true },
  beforeEach: () => freezeTime(WATER_LEVEL_NOW),
  parameters: waterLevelParameters,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector(".timeframe-card-wl")).toBeInTheDocument()
    await expect(canvas.getByLabelText("Start:")).toHaveValue("2024-06-13")
    await expect(canvas.getByLabelText("End:")).toHaveValue("2024-06-18")
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument()
  },
})

export const WaterLevelTooLong = meta.story({
  args: { isWaterLevel: true, graphFuture: true },
  beforeEach: () => freezeTime(WATER_LEVEL_NOW),
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname, query: { start: "2024-05-20", end: "2024-06-18" } },
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Please choose a timeframe that spans less than two weeks")).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Plot Dates" })).toBeDisabled()
  },
})

export const WaterLevelTooOld = meta.story({
  args: { isWaterLevel: true, graphFuture: true },
  beforeEach: () => freezeTime(WATER_LEVEL_NOW),
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname, query: { start: "2022-06-13", end: "2022-06-18" } },
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Please choose a more recent date")).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Plot Dates" })).toBeDisabled()
  },
})

export const RevertTooltip = meta.story({
  decorators: [
    (Story) => (
      <div style={{ minHeight: 160, width: 640 }} className="d-flex flex-column justify-content-end p-2">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    // Never click "Plot Dates": its onClick reloads the window
    const revert = canvas.getByRole("link", { name: "" }).closest("button") as HTMLElement
    await userEvent.hover(revert)
    await waitFor(() => expect(screen.getByText("Revert to default date")).toBeVisible())
  },
})
