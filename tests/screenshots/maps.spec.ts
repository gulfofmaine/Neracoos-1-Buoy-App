import { expect, test } from "./fixtures"
import { expectScreenshot, waitForLoaded } from "./helpers"
import { mapPoint, waitForMap } from "./map"

/**
 * The maps, with their markers and the popups when hovering over one. Desktop browsers only: a phone or tablet
 * has no hover, and the pages are covered by pages.spec.ts.
 *
 * The map tiles are blank (see fixtures.ts), so these are the platform markers over a flat background.
 */
test.skip(({ isMobile }) => isMobile, "Desktop only")

/** E01, a buoy in the middle of the map, so that its popup has room (M01 is too near the right edge) */
const E01 = { lon: -69.3578, lat: 43.7148 }
/**
 * The Port Clyde tide gauge: on its own (hovering a cluster opens every popup in it), and far enough left on the
 * map for its popup, which opens to the right, to fit. (Gloucester is further south than the map shows.)
 */
const PORT_CLYDE = { lon: -69.2598, lat: 43.9284 }

test("Platform map", async ({ page }) => {
  await page.goto("/")
  await waitForMap(page, 20)
  await waitForLoaded(page)

  await expectScreenshot(page.locator(".map").first(), "platform-map")
})

test("Platform map popup", async ({ page }) => {
  await page.goto("/")
  await waitForMap(page, 20)
  await waitForLoaded(page)

  const { x, y } = await mapPoint(page, E01.lon, E01.lat)
  await page.mouse.move(x - 150, y - 150)
  await page.mouse.move(x, y)
  const popup = page.locator(".map").first().getByText("Last updated:")
  await expect(popup).toBeVisible()
  await expect(page.locator(".map").first().getByText("Station: E01")).toBeVisible()

  await expectScreenshot(page.locator(".map").first(), "platform-map-popup")
})

test("Water level map", async ({ page }) => {
  await page.goto("/water-level")
  await waitForMap(page, 5)
  await expect(page.locator(".card").getByText("CASM1: Portland").first()).toBeVisible()
  await waitForLoaded(page)
  await page.waitForLoadState("networkidle")
  await waitForMap(page, 5)

  await expectScreenshot(page.locator(".map").first(), "water-level-map")
})

test("Water level map popup", async ({ page }) => {
  await page.goto("/water-level")
  await waitForMap(page, 5)
  await waitForLoaded(page)
  await page.waitForLoadState("networkidle")
  await waitForMap(page, 5)

  const { x, y } = await mapPoint(page, PORT_CLYDE.lon, PORT_CLYDE.lat)
  await page.mouse.move(x - 150, y - 150)
  await page.mouse.move(x, y)
  const popup = page.locator(".map-popup-custom:visible")
  await expect(popup).toHaveCount(1)
  await expect(popup).toContainText("Port Clyde")
  // The whole popup is on the map (it opens to the right of the marker, and is cut off at the map's edge)
  const map = await page.locator(".map").first().boundingBox()
  const box = await popup.boundingBox()
  expect(box!.x + box!.width, "popup fits on the map").toBeLessThanOrEqual(map!.x + map!.width)
  await expect(popup).toContainText("Flood level:")

  await expectScreenshot(page.locator(".map").first(), "water-level-map-popup")
})
