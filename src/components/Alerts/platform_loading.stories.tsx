import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { PlatformLoadingAlert } from "./platform_loading"

const meta: Meta<typeof PlatformLoadingAlert> = {
  component: PlatformLoadingAlert,
  title: "Components/Alerts/PlatformLoading",
  parameters: {
    // Baseline added in A1 (#4625)
    skipScreenshot: true,
  },
}

export default meta

type Story = StoryObj<typeof PlatformLoadingAlert>

export const PlatformLoading: Story = {
  args: {
    time_series: {
      name: "test",
      data_type: {
        long_name: "test",
      },
      units: "test",
      variable: "test",
      server: "test",
    },
  },
}
