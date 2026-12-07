import preview from "#.storybook/preview"
import { AppProgressProvider as ProgressProvider } from "@bprogress/next"
import { useParams } from "@storybook/nextjs-vite/navigation.mock"
import { expect, mocked, waitFor } from "storybook/test"

import { freezeTime } from "stories/chartFixtures"
import { platforms } from "stories/platforms"

import { WaterLevelSensorSelector } from "./sensorSelector"

// The component sorts its prop in place, so hand it a copy, deliberately out of order
const sensors = platforms.slice(0, 5).reverse()

const meta = preview.meta({
  component: WaterLevelSensorSelector,
  args: { sensors: [...sensors] },
  beforeEach: () => {
    mocked(useParams).mockReturnValue({ sensorId: "44013" })
    return freezeTime()
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/water-level/sensor/44013",
        query: { start: "2020-09-24", end: "2020-10-01", datum: "datum_mhw_meters" },
      },
    },
  },
  decorators: [
    (Story) => (
      // Room for the open 215px menu
      <div style={{ minHeight: 340, width: 480 }} className="p-2">
        <Story />
      </div>
    ),
    // useRouter from @bprogress/next needs its provider (the last decorator is the outermost).
    // disableStyle hides the progress bar and spinner that router.push starts, which would otherwise be
    // caught mid-animation in screenshots
    (Story) => (
      <ProgressProvider disableStyle>
        <Story />
      </ProgressProvider>
    ),
  ],
})

export const Closed = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "44013" })).toBeVisible()
  },
})

export const Open = meta.story({
  args: { sensors: [...sensors] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "44013" }))
    await waitFor(() => expect(canvas.getAllByRole("link")).toHaveLength(sensors.length))

    // Sorted by id
    const links = canvas.getAllByRole("link")
    const expectedIds = sensors.map((s) => s.id as string).sort()
    await expect(links.map((l) => l.textContent)).toEqual(expectedIds)

    // Start, end, and datum carry through to each link
    const href = canvas.getByRole("link", { name: "44098" }).getAttribute("href") as string
    await expect(href).toContain("/water-level/sensor/44098")
    await expect(href).toContain("start=2020-09-24")
    await expect(href).toContain("end=2020-10-01")
    await expect(href).toContain("datum=datum_mhw_meters")
  },
})
