import { getHighcharts } from "@highcharts/react"
import { expect } from "vitest"
import { page, server } from "vitest/browser"

import { type VitestAfterEach } from "./preview"

/**
 * Vitest-only setup for story tests.
 *
 * @storybook/addon-vitest applies .storybook/preview and the registered addons' annotations itself, so this
 * file must not call setProjectAnnotations(). Hooks that need Vitest APIs are registered on
 * `globalThis.__STORYBOOK_VITEST_AFTER_EACH__` instead, and the `afterEach` in .storybook/preview runs them.
 *
 * Screenshot regression testing:
 * Every story has its rendered canvas compared against a committed baseline in `__screenshots__/` next to the
 * story file once its play function has finished. Opt out with `parameters.skipScreenshot = true` at the story
 * or meta level, with a comment explaining why.
 * Only runs in Vitest (not the Storybook UI). Baselines are Linux specific, so on other platforms the
 * comparison is skipped with a warning report. Regenerate baselines with `make update-screenshots` and compare
 * with `make test-screenshots` (see Makefile).
 */
// Stories freeze the global Date (see freezeTime), but Highcharts' animation clock (Fx) reads Date, so entry
// animations and animated resizes (e.g. a chart's `height`) never progress and screenshots capture half-drawn
// charts. Disable animation so the first frame is the final frame. Set it on the Highcharts instance
// @highcharts/react renders with (the ES-module build), not the UMD `highcharts` import.
getHighcharts().setOptions({ chart: { animation: false }, plotOptions: { series: { animation: false } } })

const SKIP_REASON =
  "Screenshot baselines are Linux-only, so this story was not compared. Run `make test-screenshots` to compare it in Docker."

const screenshotAfterEach: VitestAfterEach = async ({ canvasElement, parameters, id, reporting }) => {
  if (parameters.skipScreenshot) {
    return
  }

  if (server.platform !== "linux") {
    await reporting.addReport({ type: "screenshot", status: "warning", result: { reason: SKIP_REASON } })
    console.warn(`[screenshot] ${id}: ${SKIP_REASON}`)
    return
  }

  if (canvasElement.querySelector(".highcharts-container")) {
    // Wait for Highcharts to have drawn something before capturing
    await expect.poll(() => canvasElement.querySelector(".highcharts-container svg .highcharts-series")).toBeTruthy()
  } else {
    await document.fonts.ready
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  }

  // toMatchScreenshot retries until the image is stable. Highcharts animations are disabled above, so the
  // first frame is the final one.
  await expect.element(page.elementLocator(canvasElement)).toMatchScreenshot(id, {
    comparatorName: "pixelmatch",
    comparatorOptions: {
      threshold: 0.1,
      allowedMismatchedPixelRatio: 0.001,
    },
    screenshotOptions: { animations: "disabled" },
  })
}

globalThis.__STORYBOOK_VITEST_AFTER_EACH__ = screenshotAfterEach
