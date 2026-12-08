import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { PlatformAlert, PlatformFeature } from "../../types"
import { waterLevelPlatform } from "stories/waterLevelPlatform"

import { PlatformAlerts } from "./index"

const alerts: PlatformAlert[] = [
  {
    start_time: "2026-12-01",
    end_time: "2026-12-20",
    level: "WARNING",
    message: "This platform has slipped its anchor and may not be at the listed position.",
  },
  {
    start_time: "2026-12-05",
    level: "INFO",
    message: 'Some testing is being done. See the <a href="https://neracoos.org">NERACOOS site</a> for details.',
  },
]

const withAlerts = (platformAlerts: PlatformAlert[]): PlatformFeature =>
  ({
    ...waterLevelPlatform,
    properties: { ...waterLevelPlatform.properties, alerts: platformAlerts },
  }) as PlatformFeature

const meta = preview.meta({
  component: PlatformAlerts,
  decorators: [
    (Story) => (
      <div style={{ width: 480 }} className="p-2">
        <Story />
      </div>
    ),
  ],
})

export const WarningAndInfo = meta.story({
  args: { platform: withAlerts(alerts) },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("alert")).toHaveLength(2)
    await expect(canvas.getByText(/slipped its anchor/)).toBeVisible()
    // The HTML in the message is rendered
    await expect(canvas.getByRole("link", { name: "NERACOOS site" })).toBeVisible()
  },
})

export const NoAlerts = meta.story({
  args: { platform: withAlerts([]) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument()
  },
})
