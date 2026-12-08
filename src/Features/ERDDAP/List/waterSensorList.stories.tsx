import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import { regions } from "Shared/regions"
import { otherWaterLevelSensors, waterLevelPlatform } from "stories/waterLevelPlatform"

import { ErddapWaterLevelSensorListBase } from "./waterSensorList"

const meta = preview.meta({
  component: ErddapWaterLevelSensorListBase,
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
})

export const SouthernMaine = meta.story({
  // Copies, as the component sorts its prop in place
  args: { platforms: [waterLevelPlatform, ...otherWaterLevelSensors], boundingBox: regions.SouthernMaine.bbox },
  play: async ({ canvas }) => {
    await expect(await canvas.findAllByRole("link")).toHaveLength(3)
    await expect(canvas.getByRole("link", { name: /CASM1/ })).toBeVisible()
  },
})

export const NoSensors = meta.story({
  args: { platforms: [waterLevelPlatform, ...otherWaterLevelSensors], boundingBox: regions.DowneastMaine.bbox },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("No sensors available in this region")).toBeVisible()
  },
})
