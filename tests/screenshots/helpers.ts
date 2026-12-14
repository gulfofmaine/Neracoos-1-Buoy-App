import { expect, test, type Page } from "@playwright/test"

type ScreenshotOptions = Parameters<ReturnType<typeof expect<Page>>["toHaveScreenshot"]>[1]

let warned = false

/**
 * Compare the page to its baseline screenshot.
 *
 * Baselines are only generated on Linux (the Playwright Docker image CI uses), because fonts and rendering
 * differ per OS. Elsewhere this warns and skips instead of failing or writing a platform specific baseline.
 */
export async function expectScreenshot(page: Page, name: string, options?: ScreenshotOptions) {
  if (process.platform !== "linux") {
    test.info().annotations.push({
      type: "warning",
      description: "Screenshot baselines are Linux-only; run `make test-e2e-screenshots`",
    })
    if (!warned) {
      warned = true
      console.warn(
        `Skipping screenshot comparison on ${process.platform}: baselines are Linux-only. ` +
          "Run `make test-e2e-screenshots` to check them in Docker.",
      )
    }
    return
  }

  await expect(page).toHaveScreenshot(`${name}.png`, options)
}
