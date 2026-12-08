import { expect, test } from "@playwright/test"

import { expectScreenshot } from "./helpers"

test("Not found page", async ({ page }) => {
  await page.goto("/this-page-does-not-exist")
  await expect(page.getByRole("heading", { name: "This page has drifted away" })).toBeVisible()
  await expect(page.getByRole("img", { name: "Track of a lost buoy" })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)

  await expectScreenshot(page, "not-found", {
    fullPage: true,
    mask: [page.locator("footer").getByText(/^Copyright ©/)], // it has the current year
  })
})
