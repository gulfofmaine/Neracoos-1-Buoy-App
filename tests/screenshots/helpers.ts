import { expect, test, type Locator, type Page } from "@playwright/test"

type ScreenshotOptions = Parameters<ReturnType<typeof expect<Page>>["toHaveScreenshot"]>[1]

let warned = false

/**
 * Compare the page to its baseline screenshot.
 *
 * Baselines are only generated on Linux (the Playwright Docker image CI uses), because fonts and rendering
 * differ per OS. Elsewhere this warns and skips instead of failing or writing a platform specific baseline.
 */
export async function expectScreenshot(page: Page | Locator, name: string, options?: ScreenshotOptions) {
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

  await expect(page as Page).toHaveScreenshot(`${name}.png`, options)
}

/**
 * The part of the (full) page around an element, for screenshots of menus and popups that open outside of it.
 * Use with `fullPage: true`, as the clip is in page coordinates.
 */
export async function clipAround(
  locator: Locator,
  { above = 10, below = 10, width = 1280 }: { above?: number; below?: number; width?: number } = {},
) {
  await locator.scrollIntoViewIfNeeded()
  const box = await locator.boundingBox()
  if (!box) throw new Error("Element has no bounding box")
  const scroll = await locator.page().evaluate(() => window.scrollY)
  const y = Math.max(0, Math.round(box.y + scroll - above))
  return { x: 0, y, width, height: Math.round(box.height + above + below) }
}

/** The footer's copyright line has the current year (the server renders the real one, the browser the frozen one) */
export function copyrightMask(page: Page): Locator {
  return page.locator("footer").getByText(/^Copyright ©/)
}

/**
 * The wind chart (the first chart on the pages that have it), to be masked.
 *
 * From the same recorded data, with animations off, it is not drawn the same every time: in about one load in five,
 * in every browser, its time axis starts elsewhere and its lines are spread differently. The other charts on the
 * page, which do not use the wind barb series, are drawn the same every time.
 */
export function windChartMask(page: Page): Locator {
  return page.locator(".highcharts-container").first()
}

/**
 * Pin the height of the CMS content (the sidebar of the home page, the about page), and return it to be masked.
 *
 * It is fetched from GitHub main, so its length would otherwise change the page's. This has to be a real
 * stylesheet: the screenshot `style` option is applied after the masks are measured.
 */
export async function pinContent(page: Page): Promise<Locator> {
  const content = page.locator("[data-content-block]")
  await expect(content).toBeAttached()
  await page.addStyleTag({ content: "[data-content-block]{height:600px;overflow:hidden}" })
  return content
}

/**
 * Replace the platforms that the server rendered the page with.
 *
 * The server (the app's container) fetches the platforms from Buoy Barn itself, and hands them to the browser to
 * start with. Playwright can not see or replay that request, so it would be the live data. Refetching them in
 * the browser, which the recorded network traffic answers, makes the page the same every time.
 */
export async function refreshPlatforms(page: Page) {
  // The query client is in the props of the provider that is above everything React rendered.
  // Platforms are fetched again when they are stale, and with the clock frozen this is when they are
  // updated at exactly that time.
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const nav = document.querySelector("nav") as unknown as Record<string, any> | null
          const key = nav && Object.keys(nav).find((k) => k.startsWith("__reactFiber$"))
          let fiber = key ? nav[key] : null
          while (fiber && !fiber.memoizedProps?.client?.getQueryCache) {
            fiber = fiber.return
          }
          if (!fiber) return false

          const client = fiber.memoizedProps.client
          const queryKey = ["buoybarn-platforms"]
          await client.refetchQueries({ queryKey }, { cancelRefetch: false })

          // Parts of the page that mount later (the station pages' bottom half waits for the client) bring
          // the server's platforms with them, and those replace what is there when they are newer: which they
          // are, as the frozen time is in the past. So make these newer than anything the server can send.
          const state = client.getQueryState(queryKey)
          if (state?.dataUpdatedAt !== Date.now()) return false
          client.setQueryData(queryKey, state.data, { updatedAt: Date.now() + 10 * 365 * 24 * 60 * 60 * 1000 })
          return true
        }),
      { message: "platforms were loaded in the browser", timeout: 20_000 },
    )
    .toBe(true)
}

/** Wait for everything the page loads on the client to be drawn: no loading text, web fonts ready */
export async function waitForLoaded(page: Page, { alerts = false } = {}) {
  await expect(page.getByText(/Loading/)).toHaveCount(0)
  if (!alerts) {
    // errors and warnings (the sitewide banner and Next's empty route announcer are alerts too)
    await expect(
      page.getByRole("alert").filter({ hasText: /\S/ }).filter({ hasNotText: "Welcome to the Updated Mariners" }),
    ).toHaveCount(0)
  }
  await page.evaluate(() => document.fonts.ready)
}

/**
 * Wait for Highcharts to have drawn at least `count` lines with data in them.
 *
 * The series (and so the chart) exist before their data is drawn, so a chart in the middle of loading would
 * otherwise be taken for a finished one (and be stable enough to compare, empty).
 */
export async function waitForCharts(page: Page, count: number) {
  // A chart is drawn again, from nothing, when more data arrives (some of it is fetched twice)
  await page.waitForLoadState("networkidle")
  await expect(page.getByText(/Loading/)).toHaveCount(0)
  await expect(async () => {
    const lines = await page
      .locator(".highcharts-series path.highcharts-graph")
      .evaluateAll(
        (paths) => paths.filter((path) => ((path.getAttribute("d") ?? "").match(/[LC]/g)?.length ?? 0) > 5).length,
      )
    expect(lines).toBeGreaterThanOrEqual(count)
  }, "charts have lines with data").toPass()

  // Highcharts reveals each series by growing its clip from nothing to the plot's width (this is its own
  // animation, `reducedMotion` and the screenshot's `animations` do not stop it). Wait for that to be done.
  await expect(async () => {
    const unfinished = await page.locator(".highcharts-root").evaluateAll((roots) => {
      let count = 0
      for (const root of roots) {
        const plot = root.querySelector(".highcharts-plot-background")
        const plotWidth = parseFloat(plot?.getAttribute("width") ?? "0")
        for (const series of Array.from(root.querySelectorAll(".highcharts-series"))) {
          const id = (series.getAttribute("clip-path") ?? "").replace(/url\(#|\)/g, "")
          const clip = id ? root.querySelector(`[id="${id}"] rect`) : null
          if (clip && parseFloat(clip.getAttribute("width") ?? "0") < plotWidth) count++
        }
      }
      return count
    })
    expect(unfinished).toBe(0)
  }, "chart animations have finished").toPass()

  // Charts also redraw themselves later (axis labels once fonts are measured, a resize...): wait until
  // what they draw has not changed for a while
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const snapshot = () =>
          Array.from(document.querySelectorAll(".highcharts-root"))
            .map((root) => root.innerHTML)
            .join("")
        let last = snapshot()
        let unchangedSince = performance.now()
        const timer = setInterval(() => {
          const current = snapshot()
          if (current !== last) {
            last = current
            unchangedSince = performance.now()
          } else if (performance.now() - unchangedSince > 1000) {
            clearInterval(timer)
            resolve()
          }
        }, 100)
      }),
  )
}
