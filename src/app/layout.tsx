import type { Metadata } from "next"
import { Inter, JetBrains_Mono, Nunito_Sans, Vazirmatn } from "next/font/google"

import { themeScript } from "@/lib/theme-script"

import "./globals.css"

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  // The generated fallback is Arial, which has Arabic letters and would be used
  // for Persian text before Vazirmatn.
  adjustFontFallback: false,
})

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  preload: false,
})

// Only for the Themes page, so nothing loads before someone picks it.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  adjustFontFallback: false,
  preload: false,
})

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: { default: "CaratUI", template: "%s · CaratUI" },
  description:
    "Soft, precise components for wallets, mini apps and websites. A shadcn registry.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${nunitoSans.variable} ${vazirmatn.variable} ${inter.variable} ${jetBrainsMono.variable} antialiased`}
      // The script below adds the dark class before React starts.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
