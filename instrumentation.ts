import * as Sentry from "@sentry/nextjs"

// The server and edge runtimes get bundled separately; importing each config
// only from its matching branch keeps runtime-specific SDK code (like
// spotlightIntegration, which the edge build doesn't export) out of the
// wrong bundle. See src/sentry.server.config.ts / src/sentry.edge.config.ts.
//
// This file must sit next to the `app` directory (the project root), as
// `next build` only loads it from there.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./src/sentry.server.config")
  }
  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./src/sentry.edge.config")
  }
}

// https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/#errors-from-nested-react-server-components
export const onRequestError = Sentry.captureRequestError
