import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect } from "storybook/test"

import NeracoosNavBar from "./index"

const meta: Meta<typeof NeracoosNavBar> = {
  component: NeracoosNavBar,
  title: "Components/NavBar",
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/",
      },
    },
    storyshots: {
      disable: true,
    },
  },
}

export default meta

type Story = StoryObj<typeof NeracoosNavBar>

export const NavBar: Story = {}

export const StationsOpen: Story = {
  decorators: [
    (Story) => (
      <div style={{ minHeight: 600 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("Stations"))
    await expect(await canvas.findByText("Downeast Maine")).toBeVisible()
    await expect(canvas.getByText("Penobscot Bay")).toBeVisible()
    await expect(canvas.getByText("Massachusetts Bay")).toBeVisible()
    await expect(canvas.getByText("New York Bight")).toBeVisible()
  },
}
