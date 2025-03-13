import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import "./custom-overrides.css"
import { initDebugMode } from "./debug-init"
import { ExternalStyles } from "./external-styles"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { Geist as Geist_Sans } from "next/font/google"
import { GeometricBackground } from "@/components/geometric-background"

// Initialize Geist Sans font
const geistSans = Geist_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
})

export const metadata: Metadata = {
  title: "Prompt Tag Board & Generator",
  description: "A tag board for saving and organizing prompt keywords",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Initialize debug mode
  if (typeof window !== "undefined") {
    initDebugMode()
  }

  return (
    <html lang="en" className={`dark ${geistSans.variable}`}>
      <body className="bg-background text-foreground font-sans">
        <ThemeProvider forcedTheme="dark">
          <ExternalStyles />
          <GeometricBackground />
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}



import './globals.css'