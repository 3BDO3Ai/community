"use client"
import RouteProgress from "@/components/shared/route-progress"
import "./globals.css"
import { Montserrat, Cairo } from "next/font/google"
import { Toaster } from "sonner"

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat"
})

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cairo"
})

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${montserrat.variable} ${cairo.variable}`}>
      <body className="font-sans">
        <RouteProgress />

        {children}
        <Toaster
          position="top-center"
          richColors
          closeButton
          expand
          visibleToasts={5}
          offset={16}
        />
      </body>
    </html>
  )
}
