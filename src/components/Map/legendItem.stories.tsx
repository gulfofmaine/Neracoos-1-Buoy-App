import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { LegendItem } from "./legendItem"

const meta = preview.meta({
  component: LegendItem,
  decorators: [
    (Story) => (
      <div className="bg-white p-3" style={{ width: 160 }}>
        <Story />
      </div>
    ),
  ],
})

export const Observed = meta.story({
  args: { color: "#ff9000", text: "Minor", observed: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Minor")).toBeVisible()
  },
})

/** Predicted items are a color dot alone, with no label. */
export const Predicted = meta.story({
  args: { color: "#ff9000", text: "Minor", observed: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("Minor")).not.toBeInTheDocument()
  },
})
