import * as React from "react"

import { UnitSystem } from "Features/Units/types"

import { ErddapObservationTable } from "./table"

import { platform } from "stories/platform"

export default {
  component: ErddapObservationTable,
  title: "ERDDAP/ObservationTable/Current",
  parameters: {
    // Baseline added in A1 (#4625)
    skipScreenshot: true,
    storyshots: {
      disable: true,
    },
  },
  argTypes: {
    unitSelector: { control: { disable: true } },
  },
}

export const english = (args) => <ErddapObservationTable {...args} unitSelector={<i>Unit selector goes here</i>} />
english.args = {
  unitSystem: UnitSystem.english,
  platform,
}

export const metric = (args) => <ErddapObservationTable {...args} unitSelector={<i>Unit selector goes here</i>} />
metric.args = {
  unitSystem: UnitSystem.metric,
  platform,
}
