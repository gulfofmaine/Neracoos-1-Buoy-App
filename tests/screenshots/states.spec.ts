import { expect, test } from "./fixtures"
import { clipAround, copyrightMask, expectScreenshot, pinContent, waitForCharts, waitForLoaded } from "./helpers"
import { waitForMap } from "./map"

/**
 * Menus, pickers and other things that are open or active. Desktop browsers only: the phone and tablet
 * layouts collapse the menus into a different (and separately tested by Storybook) component.
 */
test.skip(({ isMobile }) => isMobile, "Desktop only")

test("Stations menu open", async ({ page }) => {
  await page.goto("/")
  const content = await pinContent(page)
  await waitForMap(page, 20)
  await waitForLoaded(page)

  await page.getByRole("button", { name: "Stations" }).click()
  await expect(page.getByRole("link", { name: "Offshore Gulf of Maine" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Downeast Maine" })).toBeVisible()

  await expectScreenshot(page, "stations-menu", {
    clip: { x: 0, y: 0, width: 1280, height: 520 },
    mask: [content],
  })
})

test("Station tab active", async ({ page }) => {
  await page.goto("/platform/M01/observations/wind")
  const nav = page.locator(".mid-page-nav-container")
  await waitForCharts(page, 2)
  await waitForLoaded(page)

  // The observations tab holds the page we are on
  await expect(nav.locator(".mid-page-nav-active")).toHaveText("All Data")
  await expectScreenshot(page, "station-tab-active", {
    fullPage: true,
    clip: await clipAround(nav),
  })
})

// The menus open over the charts, so these are on a page without the wind chart: its mask would be drawn over them
test("Observations menu open", async ({ page }) => {
  await page.goto("/platform/M01/observations/sea_water_temperature")
  const nav = page.locator(".mid-page-nav-container")
  await waitForCharts(page, 1)
  await waitForLoaded(page)

  await nav.getByText("All Data").click()
  await expect(nav.locator(".dropdown-menu.show")).toBeVisible()
  await expect(nav.getByRole("menuitem", { name: "All Observations" })).toBeVisible()
  await expect(nav.getByRole("menuitem", { name: "Air Temperature" }).first()).toBeVisible()
  // WebKit draws the chart again (animated) when the menu opens
  await waitForCharts(page, 1)

  await expectScreenshot(page, "observations-menu", {
    fullPage: true,
    clip: await clipAround(nav, { below: 330 }),
  })
})

test("More info menu open", async ({ page }) => {
  await page.goto("/platform/M01/observations/sea_water_temperature")
  const nav = page.locator(".mid-page-nav-container")
  await waitForCharts(page, 1)
  await waitForLoaded(page)

  await nav.getByText("More info").click()
  await expect(nav.locator(".dropdown-menu.show")).toBeVisible()
  // WebKit draws the chart again (animated) when the menu opens
  await waitForCharts(page, 1)

  await expectScreenshot(page, "more-info-menu", {
    fullPage: true,
    clip: await clipAround(nav, { below: 250 }),
  })
})

test("Legend open", async ({ page }) => {
  await page.goto("/water-level")
  await waitForMap(page, 5)
  await waitForLoaded(page)

  await page.getByRole("button", { name: "Legend" }).click()
  await expect(page.getByText("No Flooding").first()).toBeVisible()

  await expectScreenshot(page, "legend", { clip: { x: 0, y: 0, width: 640, height: 520 }, mask: [copyrightMask(page)] })
})

test("Custom timeframe", async ({ page }) => {
  await page.goto("/platform/M01/observations/sea_water_temperature")
  await waitForCharts(page, 1)
  await waitForLoaded(page)

  await page.getByText("Custom...").click()
  await expect(page.getByLabel("Start:")).toBeVisible()
  await expect(page.getByLabel("End:")).toBeVisible()
  await waitForCharts(page, 1)
  await waitForLoaded(page)

  const picker = page.locator(".card", { has: page.getByLabel("Start:") })
  await expectScreenshot(page, "custom-timeframe", {
    fullPage: true,
    clip: await clipAround(picker, { above: 70, below: 400 }),
  })
})
