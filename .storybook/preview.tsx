import type { Preview } from "@storybook/react"
import * as React from "react"

import "../src/index.scss"

// Preview["afterEach"] can also be an array of hooks, so keep only the single-function form
export type VitestAfterEach = Extract<NonNullable<Preview["afterEach"]>, (...args: never[]) => unknown>

declare global {
  // Registered by .storybook/vitest.setup.ts, so only set when stories run under Vitest
  var __STORYBOOK_VITEST_AFTER_EACH__: VitestAfterEach | undefined
}

const preview: Preview = {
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
}

export default preview
