import * as React from "react"

import { ErddapPlatformInfoPanel } from "./index"

import { platform } from "stories/platform"

export default {
  component: ErddapPlatformInfoPanel,
  title: "ERDDAP/Info/Panel",
  parameters: {
    // Baseline added in A1 (#4625)
    skipScreenshot: true,
  },
}

export const platformInfo = () => <ErddapPlatformInfoPanel platform={platform} />
