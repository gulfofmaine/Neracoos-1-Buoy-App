/**
 * Decorator that provides a fresh Redux store with a chosen unit system, for components that use `useUnitSystem`.
 */
import { configureStore } from "@reduxjs/toolkit"
import { useState } from "react"
import { Provider } from "react-redux"

import { unitReducer } from "Features/Units"
import { UnitSystem } from "Features/Units/types"

function UnitStoreProvider({ system, children }: { system: UnitSystem; children: React.ReactNode }) {
  // A new store per mount, so no state leaks between stories
  const [store] = useState(() =>
    configureStore({ reducer: { unit: unitReducer }, preloadedState: { unit: { system } } }),
  )
  return <Provider store={store}>{children}</Provider>
}

/** Storybook decorator: `decorators: [withUnitSystem(UnitSystem.metric)]` */
export const withUnitSystem = (system: UnitSystem) =>
  function UnitSystemDecorator(Story: React.ComponentType) {
    return (
      <UnitStoreProvider system={system}>
        <Story />
      </UnitStoreProvider>
    )
  }
