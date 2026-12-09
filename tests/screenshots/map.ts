import { expect, type Page } from "@playwright/test"

/**
 * Helpers for the OpenLayers maps (rlayers), which draw to canvas asynchronously.
 *
 * The app does not expose its map, so it is found through React's internals: the RMap class component
 * keeps the OpenLayers map in its `ol` property.
 */

/** In page code: find the OpenLayers map that is rendered in the page */
const FIND_MAP = `
  (() => {
    const viewport = document.querySelector(".ol-viewport")
    const host = viewport && viewport.parentElement
    if (!host) return null
    const key = Object.keys(host).find((k) => k.startsWith("__reactFiber$"))
    let fiber = key ? host[key] : null
    while (fiber) {
      const ol = fiber.stateNode && fiber.stateNode.ol
      if (ol && typeof ol.getPixelFromCoordinate === "function") return ol
      fiber = fiber.return
    }
    return null
  })()
`

/**
 * Wait until the map has drawn its markers and tiles, and has stopped changing.
 *
 * `markers` is the number of platform features that must be on the map.
 */
export async function waitForMap(page: Page, markers = 1) {
  await expect(page.locator(".ol-viewport canvas").first()).toBeVisible()

  await expect
    .poll(
      () =>
        page.evaluate(`(() => {
          const map = ${FIND_MAP}
          if (!map || !map.getSize() || !map.isRendered()) return 0
          let count = 0
          map.getLayers().forEach((layer) => {
            if (layer.getSource && layer.getSource().getFeatures) count += layer.getSource().getFeatures().length
          })
          return count
        })()`),
      { message: "map markers are drawn", timeout: 20_000 },
    )
    .toBeGreaterThanOrEqual(markers)

  // Let the map finish everything it has queued, then make sure it renders one more frame with nothing left to do
  await page.evaluate(
    `new Promise((resolve) => {
      const map = ${FIND_MAP}
      const done = () => requestAnimationFrame(() => requestAnimationFrame(resolve))
      if (map.isRendered()) {
        done()
      } else {
        map.once("rendercomplete", done)
      }
    })`,
  )
}

/**
 * Where, in page (viewport) coordinates, a longitude and latitude are on the map.
 * Fails if the point is not in the part of the map that is drawn, as hovering there would not show its popup.
 */
export async function mapPoint(page: Page, lon: number, lat: number) {
  const point = (await page.evaluate(`(() => {
    const map = ${FIND_MAP}
    const lon = ${lon}
    const lat = ${lat}
    const x = (lon * 20037508.34) / 180
    const y = ((Math.log(Math.tan(((90 + lat) * Math.PI) / 360)) / (Math.PI / 180)) * 20037508.34) / 180
    const [px, py] = map.getPixelFromCoordinate([x, y])
    const [width, height] = map.getSize()
    const rect = map.getTargetElement().getBoundingClientRect()
    return { x: rect.left + px, y: rect.top + py, inside: px >= 0 && py >= 0 && px <= width && py <= height }
  })()`)) as { x: number; y: number; inside: boolean }
  expect(point.inside, `${lon}, ${lat} is on the drawn map`).toBe(true)
  return point
}
