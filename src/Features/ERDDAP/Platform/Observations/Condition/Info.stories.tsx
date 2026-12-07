import preview from "#.storybook/preview"
import { expect, screen, waitFor } from "storybook/test"

import { PlatformFeature } from "Features/ERDDAP/types"
import { pickWaveTimeSeries } from "Features/ERDDAP/utils/waves"

import { freezeTime } from "stories/chartFixtures"
import { platform } from "stories/platform"

import { Info } from "./Info"

const waveTimeSeries = pickWaveTimeSeries(platform as PlatformFeature).timeSeries[0]

const meta = preview.meta({
  component: Info,
  args: {
    timeSeries: [waveTimeSeries],
    id: 1,
    startDate: new Date("2020-02-01T00:00:00Z"),
  },
  beforeEach: () => freezeTime(),
  decorators: [
    (Story) => (
      // The "Data access" popover opens above the icon and is drawn over the page, so keep the icon at the
      // bottom with room above it inside the screenshot area
      <div className="d-flex justify-content-center align-items-end p-4" style={{ minHeight: 360, width: 400 }}>
        <div>
          <Story />
        </div>
      </div>
    ),
  ],
})

export const Closed = meta.story({})

export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { hidden: true })) // the icon svg is aria-hidden
    // The popover fades in, so wait for it to be fully visible before asserting
    await waitFor(async () => expect(await screen.findByText("Data access")).toBeVisible())
    for (const name of ["Data table", "Download CSV", "ERDDAP dataset", "KML", "GeoJSON"]) {
      await expect(screen.getByRole("link", { name })).toBeVisible()
    }
  },
})
