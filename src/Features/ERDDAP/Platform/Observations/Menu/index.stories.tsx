import preview from "#.storybook/preview"
import { expect } from "storybook/test"
import Nav from "react-bootstrap/Nav"

import { platform } from "stories/platform"

import { ErddapObservedDropdown } from "./index"

const meta = preview.meta({
  component: ErddapObservedDropdown,
  args: { platform },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/platform/M01" },
    },
  },
  decorators: [
    (Story) => (
      // Tall enough for the open menu of the M01 fixture (16 items) so the screenshot isn't clipped
      <div style={{ minHeight: 620 }}>
        <div className="d-flex flex-row mb-4 bg-black bg-opacity-5 mid-page-nav-container">
          <Nav className="w-100 mid-page-nav">
            <Story />
          </Nav>
        </div>
      </div>
    ),
  ],
})

export const Closed = meta.story({})

export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("All Data"))
    await expect(await canvas.findByRole("menuitem", { name: "All Observations" })).toBeVisible()
    await expect(canvas.getByRole("menuitem", { name: "Wind" })).toBeVisible()
  },
})

export const Active = meta.story({
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/platform/M01/observations/all" },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("All Data").closest("a")).toHaveClass("mid-page-nav-active")
  },
})

export const NoObservations = meta.story({
  args: {
    platform: { ...platform, properties: { ...platform.properties, readings: [] } },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No Observations available")).toHaveClass("disabled")
  },
})
