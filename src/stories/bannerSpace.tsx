/**
 * Decorator for stories that render a `SecondaryBanner` (`.secondary-alert`).
 * The banner uses negative margins (-16px top, -42px sides, see src/index.scss) to stretch across the app's
 * container padding and tuck under the navbar. Without matching room the banner is pulled outside the story
 * canvas and clipped in screenshots.
 */
export const withBannerSpace = (Story: React.ComponentType) => (
  <div style={{ padding: "16px 42px 0" }}>
    <Story />
  </div>
)
