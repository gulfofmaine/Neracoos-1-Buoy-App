import * as React from "react"

import { freezeTime } from "stories/chartFixtures"

import { Footer } from "./index"

export default {
  component: Footer,
  title: "Components/Footer",
  beforeEach: () => freezeTime(),
}

export const footer = () => <Footer />
