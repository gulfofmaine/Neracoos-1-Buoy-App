import { expect, test } from "@playwright/test"

import { expectScreenshot } from "./helpers"

test("About page", async ({ page }) => {
  await page.goto("/about/")
  await expect(page.getByRole("navigation").first()).toBeVisible()
  const content = page.locator("[data-content-block]")
  await expect(content).toBeAttached()
  await page.evaluate(() => document.fonts.ready)

  // The content is fetched from GitHub main, so pin its height (the page length would otherwise change with it)
  // and mask it. This has to be a real stylesheet: the screenshot `style` option is applied after the masks.
  await page.addStyleTag({ content: "[data-content-block]{height:600px;overflow:hidden}" })

  await expectScreenshot(page, "about", {
    fullPage: true,
    mask: [content, page.locator("footer").getByText(/^Copyright ©/)], // it has the current year
  })
})
