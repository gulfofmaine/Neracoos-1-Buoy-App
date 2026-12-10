import { defineConfig, devices, type ReporterDescription } from "@playwright/test"

const reporters: ReporterDescription[] = [
  ["list"],
  ["html", { open: "never" }],
  ["./tests/screenshots/diffReporter.ts"],
]

if (process.env.CI) {
  reporters.push(["github"])
  reporters.push(["@estruyf/github-actions-reporter"])
}

/** Only the visual regression specs run on the extra (screenshot-only) projects */
const screenshotsOnly = /screenshots\/.*\.spec\.ts/

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: "./tests",
  /* The screenshot tests run five projects at once in a container, and some pages are heavy */
  timeout: 60_000,
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: reporters,

  /*
   * Screenshot baselines live beside the specs, laid out like the Storybook (vitest) ones:
   * tests/screenshots/__screenshots__/<spec file>/<name>-<project>-<platform>.png
   * so the CI report and `/accept-screenshots` workflows handle both the same way.
   */
  snapshotPathTemplate: "{testDir}/{testFileDir}/__screenshots__/{testFileName}/{arg}{-projectName}{-platform}{ext}",

  expect: {
    timeout: 10_000,
    toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css" },
  },
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000",

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",

    /* Pin these so host settings can't change what is rendered */
    locale: "en-US",
    timezoneId: "UTC",
    reducedMotion: "reduce",
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },

    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },

    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testMatch: screenshotsOnly,
    },

    {
      name: "pixel7",
      use: { ...devices["Pixel 7"] },
      testMatch: screenshotsOnly,
    },

    {
      name: "ipad-mini",
      use: { ...devices["iPad Mini"] },
      testMatch: screenshotsOnly,
    },
  ],
})
