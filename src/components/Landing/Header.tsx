"use client"

import { Menu, ShoppingCart } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"

import Image from "next/image"
import MobileMenu from "./MobileMenu"
import DesktopNav from "./DesktopNav"
import Link from "next/link"
import { LoginDialog } from "./dialogs/LoginDialog"
import { useAuth } from "@/hooks/auth/useAuth"
import UserMenu from "@/components/shared/UserMenu"
import { useStudentWishlist } from "@/hooks/student/useStudentDashboard"
import { useParams } from "next/navigation"

export const navItems = [
  { key: "home", to: "/" },
  { key: "courses", to: "/courses" },
  { key: "instructor", to: "/instructor" },
  { key: "about", to: "/about" },
  { key: "careers", to: "/careers" }
]
export default function Header() {
  const router = useRouter()
  const params = useParams<{ locale: string }>()
  const locale = params?.locale ?? "en"
  const [open, setOpen] = useState(false)
  const [openDialog, setOpenDialog] = useState(false)
  const { isAuthenticated } = useAuth()
  const { data: wishlistData } = useStudentWishlist(1)
  const cartCount = wishlistData?.pagination?.total ?? wishlistData?.courses?.length ?? 0

  const t = useTranslations("auth")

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

        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                href={`/${locale}/student/dashboard/cart`}
                className="relative flex items-center justify-center size-10 rounded-xl hover:bg-[#f5f5f5] transition-colors"
                aria-label="Shopping Cart"
              >
                <ShoppingCart className="size-5 text-[#0d0d0d]" />
                {cartCount > 0 && (
                  <span
                    className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center
                      bg-[#ff7f24] text-white font-montserrat font-bold text-[10px] rounded-full leading-none"
                  >
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
              <UserMenu />
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setOpenDialog(true)}>
                {t("titleLogin")}
              </Button>
              <Button onClick={() => router.push("/signup")}>
                {t("titleRegister")}
              </Button>
            </>
          )}
        </div>

        <button className="lg:hidden p-2" onClick={() => setOpen(true)}>
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <MobileMenu
        open={open}
        onOpenChange={setOpen}
        onLogin={() => setOpenDialog(true)}
      />
      <LoginDialog open={openDialog} onOpenChange={setOpenDialog} />
    </header>
  )
}
