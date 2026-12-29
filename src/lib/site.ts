import type { Metadata } from "next"

/** Where the site is, without a slash at the end. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "")
export const siteName = "CaratUI"
export const siteDescription =
  "Soft, precise components for wallets, mini apps and websites. A shadcn registry."
export const repositoryUrl = "https://github.com/sadeqi-ah/caratui"

/** The whole address of a page, which starts with a slash. */
export const urlOf = (path: string) => siteUrl + path

/**
 * What browsers, search engines and chats need to know about a page. Next.js
 * replaces the openGraph of a layout as a whole, so every page gets all of it.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string
  description: string
  path: string
  /** The name of its picture in /og. */
  image: string
}): Metadata {
  const picture = {
    url: urlOf(`/og/${image}.png`),
    width: 1200,
    height: 630,
    type: "image/png",
    alt: `${title}. ${description}`,
  }
  return {
    title,
    description,
    alternates: { canonical: urlOf(path) },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName,
      title,
      description,
      url: urlOf(path),
      images: [picture],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [picture],
    },
  }
}
