/**
 * The folder the site is served from, such as `/caratui` on GitHub Pages.
 * `Link` adds it on its own. A frame or a fetch has to add it by hand.
 */
export const basePath = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).pathname.replace(/\/$/, "")
