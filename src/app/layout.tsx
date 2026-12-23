import type { Metadata } from "next"
import { Nunito_Sans, Vazirmatn } from "next/font/google"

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
  subsets: ["arabic"],
})

export const metadata: Metadata = {
  title: "Carat",
  description: "Soft, precise components for wallets, mini apps and beyond.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${nunitoSans.variable} ${vazirmatn.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  )
}
