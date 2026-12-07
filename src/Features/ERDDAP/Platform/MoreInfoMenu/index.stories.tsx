import preview from "#.storybook/preview"
import { expect } from "storybook/test"
import Nav from "react-bootstrap/Nav"

import { platform } from "stories/platform"

import { ErddapMoreInfoDropdown } from "./index"

const meta = preview.meta({
  component: ErddapMoreInfoDropdown,
  args: { platform },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/platform/M01" },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: 250 }}>
        <div className="d-flex flex-row mb-4 bg-black bg-opacity-5 mid-page-nav-container">
          <Nav className="w-100 mid-page-nav">
            <Story />
          </Nav>
        </div>
      </div>
    ),
  ],
})

export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("More info"))
    await expect(await canvas.findByRole("menuitem", { name: /Marine Forecast/ })).toBeVisible()
    await expect(canvas.getByRole("menuitem", { name: /Tides/ })).toBeVisible()
  },
})

export const OpenWithPlatformLinks = meta.story({
  args: {
    platform: {
      ...platform,
      properties: {
        ...platform.properties,
        links: [
          { title: "Mooring Details", url: "https://example.com/mooring" },
          { title: "Station Webcam", url: "https://example.com/webcam" },
        ],
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("More info"))
    await expect(await canvas.findByRole("menuitem", { name: /Mooring Details/ })).toBeVisible()
    await expect(canvas.getByRole("menuitem", { name: /Station Webcam/ })).toBeVisible()
    await expect(canvas.getByRole("menuitem", { name: /Marine Forecast/ })).toBeVisible()
    await expect(canvas.getByRole("menuitem", { name: /Tides/ })).toBeVisible()
  },
})
