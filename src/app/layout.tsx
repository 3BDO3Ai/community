"use client"
import RouteProgress from "@/components/shared/route-progress"
import "./globals.css"
import { Montserrat } from "next/font/google"
import { Toaster } from "sonner"

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat"
})

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="font-sans">
        <RouteProgress />

        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  )
}
