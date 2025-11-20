import type React from "react"
import { Geist, Geist_Mono, Outfit } from "next/font/google"
import "./globals.css"

const geistSans = Geist({ subsets: ["latin"], variable: "--font-sans" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

const outfit = Outfit({ 
  subsets: ["latin"], 
  variable: "--font-outfit",
  weight: ["400", "500", "700"]
})

export const metadata = {
  title: "Gestamp Spend Tail Management",
  description: "Advanced analytics and procurement platform",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen overflow-x-hidden`}>{children}</body>
    </html>
  )
}
