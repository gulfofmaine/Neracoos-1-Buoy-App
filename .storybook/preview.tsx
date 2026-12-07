import addonA11y from "@storybook/addon-a11y"
import addonDocs from "@storybook/addon-docs"
import addonLinks from "@storybook/addon-links"
import { definePreview } from "@storybook/nextjs-vite"
import type { StoryContext } from "@storybook/react"
import { getHighcharts } from "@highcharts/react"
import * as React from "react"

import "../src/index.scss"

// Stories freeze the global Date (see freezeTime), but Highcharts' animation clock (Fx) reads Date, so entry
// animations and animated resizes (e.g. a chart's `height`) never progress: wind barbs stay invisible in the
// Storybook UI and screenshots capture half-drawn charts. Disable animation so the first frame is the final frame,
// both in the UI and in Vitest. Set it on the Highcharts instance @highcharts/react renders with (the ES-module
// build), not the UMD `highcharts` import.
getHighcharts().setOptions({ chart: { animation: false }, plotOptions: { series: { animation: false } } })

// A single afterEach hook (the annotation itself may also be an array of hooks)
export type VitestAfterEach = (context: StoryContext) => Promise<void> | void

declare global {
  // Registered by .storybook/vitest.setup.ts, so only set when stories run under Vitest
  var __STORYBOOK_VITEST_AFTER_EACH__: VitestAfterEach | undefined
}

export default definePreview({
  // @storybook/addon-vitest is deliberately not listed: its preview annotations import Vitest, which breaks the
  // Storybook UI. Its Vitest plugin applies them itself when stories run as tests.
  addons: [addonA11y(), addonLinks(), addonDocs()],

  // Runs Vitest-only checks (screenshot comparison) without importing Vitest into the Storybook UI
  afterEach: async (context) => {
    await globalThis.__STORYBOOK_VITEST_AFTER_EACH__?.(context)
  },

  parameters: {
    // actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },

    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/",
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },

  tags: ["autodocs"],

  decorators: [(Story) => <Story />],
})
