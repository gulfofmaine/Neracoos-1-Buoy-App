import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { WarningAlert } from "./warning"

const meta: Meta<typeof WarningAlert> = {
  component: WarningAlert,
  title: "Components/Alerts/Warning",
  parameters: {
    // Baseline added in A1 (#4625)
    skipScreenshot: true,
  },
}

export default meta

type Story = StoryObj<typeof WarningAlert>

export const Warning: Story = {
  args: {
    children: "This is a warning",
  },
}
