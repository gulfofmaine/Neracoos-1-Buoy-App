import { expect, test } from "./fixtures"
import { copyrightMask, expectScreenshot, pinContent, waitForCharts, waitForLoaded, windChartMask } from "./helpers"
import { waitForMap } from "./map"

/**
 * Every page that shows data, drawn from recorded network traffic at a fixed time (see fixtures.ts).
 *
 * M01 is a buoy in the Gulf of Maine, in the Offshore Gulf of Maine region.
 */

/** The map has the platforms on it (there are dozens, but at least this many have locations) */
const MARKERS = 20

test("Home", async ({ page }) => {
  await page.goto("/")
  const content = await pinContent(page)
  await waitForMap(page, MARKERS)
  await expect(page.getByText("Highest Winds")).toBeVisible()
  await waitForLoaded(page)

  await expectScreenshot(page, "home", { fullPage: true, mask: [content, copyrightMask(page)] })
})

test("Region", async ({ page }) => {
  await page.goto("/region/OFFSHOREGOM")
  await waitForMap(page, MARKERS)
  await expect(page.getByRole("link", { name: "M01" }).first()).toBeVisible()
  await waitForLoaded(page)

  await expectScreenshot(page, "region", { fullPage: true, mask: [copyrightMask(page)] })
})

test("Platform", async ({ page }) => {
  await page.goto("/platform/M01")
  await waitForMap(page, MARKERS)
  await waitForCharts(page, 7)
  await waitForLoaded(page)

  await expectScreenshot(page, "platform", { fullPage: true, mask: [windChartMask(page), copyrightMask(page)] })
})

test("Platform all observations", async ({ page }) => {
  await page.goto("/platform/M01/observations/all")
  await waitForMap(page, MARKERS)
  // This is a list of the latest values, not charts
  await expect(page.getByText(/^Air Temperature:/)).toBeVisible()
  await expect(page.getByText(/^Salinity @ 1m:/)).toBeVisible()
  await waitForLoaded(page)

  await expectScreenshot(page, "platform-all-observations", { fullPage: true, mask: [copyrightMask(page)] })
})

test("Platform wind", async ({ page }) => {
  await page.goto("/platform/M01/observations/wind")
  await waitForMap(page, MARKERS)
  await waitForCharts(page, 2)
  await waitForLoaded(page)

  await expectScreenshot(page, "platform-wind", { fullPage: true, mask: [windChartMask(page), copyrightMask(page)] })
})

test("Platform waves", async ({ page }) => {
  await page.goto("/platform/M01/observations/waves")
  await waitForMap(page, MARKERS)
  await waitForCharts(page, 1)
  await waitForLoaded(page)

  await expectScreenshot(page, "platform-waves", { fullPage: true, mask: [copyrightMask(page)] })
})

test("Platform sea water temperature", async ({ page }) => {
  await page.goto("/platform/M01/observations/sea_water_temperature")
  await waitForMap(page, MARKERS)
  await waitForCharts(page, 1)
  await waitForLoaded(page)

  await expectScreenshot(page, "platform-sea-water-temperature", { fullPage: true, mask: [copyrightMask(page)] })
})

test("Platform forecast", async ({ page }) => {
  await page.goto("/platform/M01/forecast/air_temperature")
  await waitForMap(page, MARKERS)
  // Forecasts are switched off in the app for now, and replaced by this notice
  await expect(page.getByRole("alert").getByText(/Forecasts are temporarily unavailable/)).toBeVisible()
  await waitForLoaded(page, { alerts: true })

  await expectScreenshot(page, "platform-forecast", { fullPage: true, mask: [copyrightMask(page)] })
})

test("Water level", async ({ page }) => {
  await page.goto("/water-level")
  await waitForMap(page, 5)
  await expect(page.locator(".card").getByText("CASM1: Portland").first()).toBeVisible()
  await waitForLoaded(page)

  // Not the full page: it is thousands of pixels of lists of sensors
  await expectScreenshot(page, "water-level", { mask: [copyrightMask(page)] })
})

test("Water level sensor", async ({ page }) => {
  await page.goto("/water-level/sensor/CASM1")
  await waitForCharts(page, 3) // observed, predicted and forecast
  await expect(page.getByRole("heading", { name: "Portland" })).toBeVisible()
  await expect(page.getByText("Upcoming Tides")).toBeVisible()
  // The NWS flood information notice is expected
  await waitForLoaded(page, { alerts: true })

  await expectScreenshot(page, "water-level-sensor", { fullPage: true, mask: [copyrightMask(page)] })
})
