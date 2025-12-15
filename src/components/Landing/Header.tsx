"use client"

import { Menu } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useTranslations } from 'next-intl'

import Image from "next/image"
import MobileMenu from "./MobileMenu"
import DesktopNav from "./DesktopNav"
import Link from "next/link"
export const navItems = [
  { key: "home", to: "/" },
  { key: "courses", to: "/courses" },
  { key: "instructor", to: "/instructor" },
  { key: "about", to: "/about" },
  { key: "careers", to: "/careers" }
]
export default function Header() {
  const [open, setOpen] = useState(false)
  const t = useTranslations('auth')

  return (
    <header className="w-full bg-white/90 backdrop-blur-sm shadow-lg sticky top-0 z-50 h-22  flex items-center">
      <div className="flex  px-4 md:px-10 xl:px-20   justify-between items-center  w-full">
        <div className="flex items-center gap-4 md:gap-10">
          <Link href="/">
            <div className="relative w-25 md:w-42 h-10 md:h-12.5">
              <Image src="/images/logo.png" alt="logo" fill />
            </div>
          </Link>
        </div>

        <DesktopNav />

        <div className="hidden lg:flex items-center gap-2">
          <Button
            variant="outline"
          >
            {t('titleLogin')}
          </Button>

          <Button >
            {t('titleRegister')}
          </Button>
        </div>

        <button className="lg:hidden p-2" onClick={() => setOpen(true)}>
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <MobileMenu open={open} onOpenChange={setOpen} />
    </header>
  )
}
