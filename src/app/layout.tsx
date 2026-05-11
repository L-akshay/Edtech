import type React from "react"
import type { Metadata } from "next"
import { Playfair_Display, Inter } from "next/font/google"
import { getGlobalSettings } from "@/lib/global"
import { GlobalSettingsProvider } from "@/providers/GlobalSettingsProvider"
import LenisProvider from "@/providers/LenisProvider"
import { LanguageProvider } from "@/providers/LanguageProvider"
import { SessionProvider } from "@/providers/SessionProvider"
import { AppBackground } from "@/components/ui/AppBackground"
import "./globals.css"

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "Learn Quran Online - Learn Quran from Expert Tutors",
  description:
    "Learn Quran online with certified tutors. Tajweed, Quran reading, and memorization courses for all ages. Start your free trial today.",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/favicon.png", type: "image/png" }],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const globalSettings = getGlobalSettings()
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body
        className={`${playfair.variable} ${inter.variable} antialiased`}
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <SessionProvider>
          <GlobalSettingsProvider settings={globalSettings}>
            <LanguageProvider>
              <LenisProvider>
                <AppBackground>
                  {children}
                </AppBackground>
              </LenisProvider>
            </LanguageProvider>
          </GlobalSettingsProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
