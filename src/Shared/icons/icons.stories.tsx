import preview from "#.storybook/preview"
import { expect } from "storybook/test"

import * as icons from "Shared/icons/iconsMap"
import { Revert } from "Shared/icons/Revert"

const entries: [string, React.ComponentType<any>][] = [
  ...Object.entries(icons),
  ["Revert", (props: object) => <Revert fill="currentColor" {...props} />],
]

const IconGrid = () => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, 180px)", gap: "1rem" }}>
    {entries.map(([name, Icon]) => (
      <div key={name} className="d-flex align-items-center gap-2">
        <span data-testid="icon" style={{ width: 24, display: "inline-flex", justifyContent: "center" }}>
          <Icon />
        </span>
        <code>{name}</code>
      </div>
    ))}
  </div>
)

const meta = preview.meta({
  component: IconGrid,
})

/** Every icon in `iconsMap`, plus `Revert`. New icons are picked up automatically. */
export const AllIcons = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByTestId("icon")).toHaveLength(entries.length)
    await expect(canvas.getByText("Revert")).toBeVisible()
  },
})
