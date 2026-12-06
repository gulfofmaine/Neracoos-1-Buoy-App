/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    PUBLIC_URL: "",
  },
  sassOptions: {
    quietDeps: true,
    // Ignore several SASS warnings
    // https://sass-lang.com/documentation/breaking-changes/legacy-js-api/ https://github.com/vercel/next.js/issues/71638
    // https://sass-lang.com/documentation/breaking-changes/import/ https://github.com/twbs/bootstrap/issues/29853
    silenceDeprecations: ["color-functions", "global-builtin", "import", "if-function"],
  },
  serverExternalPackages: ["web-worker"],
  // Devcontainer/Docker forward ports through 127.0.0.1 and localhost rather than
  // the container's own hostname, which Next.js's dev server otherwise blocks as cross-origin.
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  experimental: {
    craCompat: false,
    agentUpgrade: "latest",
  },
  // Remove this to leverage Next.js' static image handling
  // read more here: https://nextjs.org/docs/api-reference/next/image
  // images: {
  //   disableStaticImages: true
  // }
  output: "standalone",
  // Bundle the fallback HTML content (src/Features/Content) into the standalone build
  outputFileTracingIncludes: {
    "/**": ["./content/**/*.html"],
  },
  redirects: async () => {
    return [
      // Redirects for tide gauge signs https://github.com/gulfofmaine/Neracoos-1-Buoy-App/issues/3011
      {
        source: "/s/fore-river-tide-gauge",
        destination: "/platform/Fore%20River%20Tide%20Gauge",
        permanent: false,
      },
      {
        source: "/s/machias-tide-gauge",
        destination: "/platform/Machias%20tide%20gauge",
        permanent: false,
      },
      {
        source: "/s/boothbay-harbor-tide-gauge",
        destination: "/platform/Boothbay%20Harbor%20Tide%20Gauge",
        permanent: false,
      },
      {
        source: "/s/port-clyde-tide-gauge",
        destination: "/platform/Port%20Clyde%20Tide%20Gauge",
        permanent: false,
      },
    ]
  },
}

// Injected content via Sentry wizard below

const { withSentryConfig } = require("@sentry/nextjs/config")

module.exports = withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://github.com/getsentry/sentry-webpack-plugin#options

  org: "gulf-of-maine-research-institu",
  project: "neracoos-mariners-dashboard",
  // Source maps are uploaded during the Docker build (SENTRY_AUTH_TOKEN comes in as a BuildKit secret),
  // then deleted so they are not served publicly. The CI getsentry/action-release step owns the release itself.
  release: { create: false, finalize: false },
  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Routes browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers (increases server load)
  tunnelRoute: "/monitoring",
})
