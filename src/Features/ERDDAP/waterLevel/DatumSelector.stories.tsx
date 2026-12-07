import preview from "#.storybook/preview"
import { AppProgressProvider as ProgressProvider } from "@bprogress/next"
import { getRouter } from "@storybook/nextjs-vite/navigation.mock"
import { expect } from "storybook/test"

import { DatumOffsets, Datums } from "Features/ERDDAP/types"
import { freezeTime } from "stories/chartFixtures"

import { DatumSelector } from "./DatumSelector"

// Offsets (meters, relative to MLLW) like a real tide station
const datumOffsets: DatumOffsets = {
  [Datums.MLLW]: 0,
  [Datums.MLW]: 0.18,
  [Datums.MSL]: 1.52,
  [Datums.MHW]: 2.87,
  [Datums.MHHW]: 3.04,
}

const meta = preview.meta({
  component: DatumSelector,
  args: { datumOffsets },
  beforeEach: () => freezeTime(),
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/water-level/sensor/8418150" },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 720 }} className="p-2">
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

export const Mllw = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Mean Low Low Water" })).toBeChecked()
    await expect(canvas.getByRole("radio", { name: "Mean High Water" })).not.toBeChecked()
  },
})

export const Navd88Selected = meta.story({
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/water-level/sensor/8418150", query: { datum: Datums.NAVD88 } },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "NAVD88" })).toBeChecked()
    await expect(canvas.getByRole("radio", { name: "Mean Low Low Water" })).not.toBeChecked()
  },
})

export const NoOffsets = meta.story({
  args: { datumOffsets: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Datum selection is not available for this site")).toBeVisible()
  },
})

export const SelectDatum = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Mean High Water" }))
    await expect(getRouter().push).toHaveBeenCalledWith(
      expect.stringContaining(`datum=${Datums.MHW}`),
      expect.anything(),
    )
  },
})
