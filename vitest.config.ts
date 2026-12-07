import path from "node:path"
import { fileURLToPath } from "node:url"

import react from "@vitejs/plugin-react"
import tsconfigPaths from "vite-tsconfig-paths"
import { defineConfig } from "vitest/config"

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"

import { playwright } from "@vitest/browser-playwright"
import ts from "typescript"

const dirname = typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url))

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  define: {
    global: {},
  },
  css: {
    preprocessorOptions: {
      scss: {
        quietDeps: true,
      },
    },
  },
  test: {
    alias: {
      Features: path.resolve(dirname, "src/Features"),
      stories: path.resolve(dirname, "src/stories"),
      Shared: path.resolve(dirname, "src/Shared"),
      components: path.resolve(dirname, "src/components"),
    },
    projects: [
      {
        extends: true,
        plugins: [tsconfigPaths(), react()],
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["src/**/*.spec.ts", "src/**/*.spec.tsx", "app/**/*.spec.ts", "app/**/*.spec.tsx"],
          setupFiles: ["./src/setupTests.js"],
        },
      },
      {
        extends: true,
        plugins: [
          tsconfigPaths(),
          react(),
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, ".storybook") }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              // Pin locale/timezone so host settings can't leak into toLocaleString() output
              contextOptions: { locale: "en-US", timezoneId: "UTC" },
            }),
            // Fixed viewport so screenshot baselines are the same size everywhere
            viewport: { width: 1280, height: 900 },
            instances: [{ browser: "chromium" }],
          },
          setupFiles: [".storybook/vitest.setup.ts"],
          // @storybook/addon-vitest turns API writes off for browser projects unless set here. Screenshot
          // baselines (--update) and the actual/diff images of a failed comparison are written through it.
          // The browser API server only listens on localhost, so this matches Vitest's own default.
          api: { allowWrite: true },
        },
      },
    ],
  },
})
