import path from "node:path"

import { expect, test as base, type APIResponse } from "@playwright/test"

import { refreshPlatforms } from "./helpers"

/**
 * The instant every screenshot test pretends it is.
 *
 * The app builds its data requests (and its relative times, "last updated", tide tables...) from the browser clock,
 * so a fixed instant makes the request URLs identical between recording and replay, and in every browser.
 * It was picked so that M01 and CASM1 (Portland Tide Station) both have fresh observations, forecasts and
 * predictions around it. When re-recording the HARs, this should be moved to a recent time.
 */
export const FROZEN_NOW = new Date("2026-12-08T21:20:00Z")

/** Where recorded network traffic lives, one HAR (zipped, so each stays small) per test */
const HAR_DIRECTORY = path.join(__dirname, "hars")

/**
 * Requests that are answered from a HAR: Buoy Barn, and every ERDDAP server its platforms point at.
 * (ERDDAP is normally reached through Buoy Barn's proxy, but a platform may use its own server.)
 */
const RECORDED = /^https:\/\/(buoybarn\.neracoos\.org|data\.neracoos\.org|erddap\.[^/]+|[^/]*erddap[^/]*)\//

const BLANK_TILE = path.join(__dirname, "blank-tile.png")

function slug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export const test = base.extend({
  page: async ({ page, baseURL }, provide, testInfo) => {
    const appOrigin = new URL(baseURL ?? "http://127.0.0.1:3000").origin
    const record = !!process.env.RECORD_HAR

    await page.clock.setFixedTime(FROZEN_NOW)

    // Routes registered later take precedence, so the HAR is the fallback for everything it covers...
    // (the name has no project in it: they are recorded in chromium and replayed by every project)
    const harPath = path.join(
      HAR_DIRECTORY,
      path.basename(testInfo.file, ".spec.ts"),
      `${slug(testInfo.titlePath.slice(1).join(" "))}.har.zip`,
    )
    await page.routeFromHAR(harPath, {
      url: RECORDED,
      notFound: "abort",
      update: record,
      updateContent: "attach",
      updateMode: "minimal",
    })

    if (record) {
      // Buoy Barn only allows the origin that asked (cross-origin requests from the browser), so a recording made
      // against localhost would be refused when replayed against another host (like Docker's). Record it as
      // open to every origin.
      //
      // The app asks for some data more than once, and the live data moves on between the requests. The HAR
      // would hold each version, and which one a replayed request gets depends on small differences in its headers.
      // So the first answer is kept, and given to every repeat.
      const answers = new Map<string, Promise<APIResponse>>()
      await page.route(RECORDED, async (route) => {
        const key = `${route.request().method()} ${route.request().url()}`
        if (!answers.has(key)) {
          answers.set(key, route.fetch())
        }
        const response = await answers.get(key)!
        await route.fulfill({ response, headers: { ...response.headers(), "access-control-allow-origin": "*" } })
      })
    }

    // ...anything else that is not the app and is not recorded is blocked (Sentry, analytics, fonts, ...)
    await page.route(
      (url) => url.origin !== appOrigin && !RECORDED.test(url.href) && !url.href.startsWith("data:"),
      (route) => route.abort(),
    )

    // ...and the map tiles are blank, so the screenshots do not depend on Esri
    await page.route("**/services.arcgisonline.com/**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "image/png",
        headers: { "access-control-allow-origin": "*" }, // the map asks for tiles with CORS
        path: BLANK_TILE,
      }),
    )

    // The server renders the pages with live platforms, which the HAR can not replace: after every navigation
    // have the browser load them again (see refreshPlatforms)
    const goto = page.goto.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      await refreshPlatforms(page)
      return response
    }

    // A recorded host's request that the HAR could not answer would make the page differ from the baseline
    // (the app shows it as no data), so fail with the URL: the HARs need to be recorded again
    const missing: string[] = []
    page.on("requestfailed", (request) => {
      if (!record && RECORDED.test(request.url())) missing.push(request.url())
    })

    await provide(page)

    // Do not leave a request unfinished, it would be recorded as failed
    if (record) await page.waitForLoadState("networkidle")

    expect(missing, "Requests that are not in the HAR (run `npm run record:har`)").toEqual([])
  },
})

export { expect } from "@playwright/test"
