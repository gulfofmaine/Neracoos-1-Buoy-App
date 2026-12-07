/**
 * Decorator for components that use `useRouter` from `@bprogress/next`, which needs its provider.
 * Put it last in `decorators` (the last decorator is the outermost).
 * `disableStyle` hides the progress bar and spinner that `router.push` starts, which would otherwise be caught
 * mid-animation in screenshots.
 */
import { AppProgressProvider } from "@bprogress/next"

export const withProgressProvider = (Story: React.ComponentType) => (
  <AppProgressProvider disableStyle>
    <Story />
  </AppProgressProvider>
)
