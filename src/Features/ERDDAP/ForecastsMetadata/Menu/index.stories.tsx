import preview from "#.storybook/preview"
import { expect } from "storybook/test"
import Nav from "react-bootstrap/Nav"

import type { ForecastSource } from "../../types"

import { ForecastDropdownBase } from "./index"

const source = (slug: string, forecast_type: string, name: string, units: string): ForecastSource => ({
  slug,
  forecast_type,
  name,
  description: `${forecast_type} from ${name}`,
  source_url: "https://example.com/forecast",
  point_forecast: "https://example.com/point",
  units,
})

const forecasts: ForecastSource[] = [
  source("nws_wave_height", "Wave Height", "NWS", "m"),
  source("wind_speed", "Wind Speed", "NWS", "m/s"),
  source("air_temperature", "Air Temperature", "NWS", "C"),
  source("wave_period", "Wave Period", "NWS", "s"),
  source("nerace_wave_height", "Wave Height", "NERACOOS", "m"),
]

const meta = preview.meta({
  component: ForecastDropdownBase,
  args: { platformId: "M01", forecasts },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/platform/M01" },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: 300 }}>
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
    await userEvent.click(canvas.getByText("Forecasts"))
    await expect(await canvas.findByText("Air Temperature")).toBeVisible()

    const items = canvas.getAllByRole("link").map((link) => link.textContent)
    await expect(items).toEqual(["Air Temperature", "Wave Height", "Wave Period", "Wind Speed"])
  },
})

export const Active = meta.story({
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/platform/M01/forecast/wave_height" },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Forecasts").closest("a")).toHaveClass("mid-page-nav-active")
  },
})
