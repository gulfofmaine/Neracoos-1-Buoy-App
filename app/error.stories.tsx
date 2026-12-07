import React from "react"

import ErrorPage from "./error"

export default {
  component: ErrorPage,
  title: "App/Error Page",
  parameters: {
    // Baseline added in A1 (#4625)
    skipScreenshot: true,
  },
}

export const fiveHundredPage = () => <ErrorPage />
