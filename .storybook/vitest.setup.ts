import { getHighcharts } from "@highcharts/react"
import { expect } from "vitest"
import { page } from "vitest/browser"

import { type VitestAfterEach } from "./preview"

/**
 * Vitest-only setup for story tests.
 *
 * @storybook/addon-vitest applies .storybook/preview and the registered addons' annotations itself, so this
 * file must not call setProjectAnnotations(). Hooks that need Vitest APIs are registered on
 * `globalThis.__STORYBOOK_VITEST_AFTER_EACH__` instead, and the `afterEach` in .storybook/preview runs them.
 *
 * Screenshot regression testing:
 * Stories that set `parameters.screenshot = true` have their rendered canvas compared against a committed
 * baseline in `__screenshots__/` next to the story file once their play function has finished.
 * Only runs in Vitest (not the Storybook UI). Baselines are Linux specific, so regenerate them with
 * `make update-screenshots` (see Makefile).
 */
// Stories freeze the global Date (see freezeTime), but Highcharts' animation clock (Fx) reads Date, so entry
// animations and animated resizes (e.g. a chart's `height`) never progress and screenshots capture half-drawn
// charts. Disable animation so the first frame is the final frame. Set it on the Highcharts instance
// @highcharts/react renders with (the ES-module build), not the UMD `highcharts` import.
getHighcharts().setOptions({ chart: { animation: false }, plotOptions: { series: { animation: false } } })

const screenshotAfterEach: VitestAfterEach = async ({ canvasElement, parameters, id }) => {
  if (!parameters.screenshot) {
    return
  }

  // Wait for Highcharts to have drawn something before capturing
  await expect.poll(() => canvasElement.querySelector(".highcharts-container svg .highcharts-series")).toBeTruthy()

  // toMatchScreenshot retries until the image is stable. Animations are disabled above, so the first
  // frame is the final one.
  await expect.element(page.elementLocator(canvasElement)).toMatchScreenshot(id, {
    comparatorName: "pixelmatch",
    comparatorOptions: {
      threshold: 0.1,
      allowedMismatchedPixelRatio: 0.001,
    },
  })
}

globalThis.__STORYBOOK_VITEST_AFTER_EACH__ = screenshotAfterEach
