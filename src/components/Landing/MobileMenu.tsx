"use client"

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { usePathname } from "next/navigation"
import { useLocale } from "next-intl"
import { localizedPath } from "@/lib/navigation"
import { useTranslations } from "next-intl"
import { navItems } from "./Header"

interface MobileMenuProps {
  open: boolean
  onLogin: () => void
  onOpenChange: (open: boolean) => void
}

export default function MobileMenu({ open, onOpenChange,onLogin }: MobileMenuProps) {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations("nav")

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-70 p-6 flex flex-col gap-4 bg-white">
        <VisuallyHidden>
          <SheetTitle>Mobile Navigation Menu</SheetTitle>
        </VisuallyHidden>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const href = localizedPath(locale, item.to)

            const isActive =
              item.to === "/"
                ? pathname === `/${locale}`
                : pathname === href || pathname.startsWith(`${href}/`)

            return (
              <Link
                key={item.key}
                href={href}
                className={`py-3 text-md font-semibold transition-colors ${
                  isActive
                    ? "text-primary border-b-2 border-primary"
                    : "text-secondary-foreground hover:text-primary"
                }`}
              >
                {t(item.key)}
              </Link>
            )
          })}
        </nav>

        <div className="flex flex-col gap-2 mt-4">
          <Button variant="outline" className="rounded-full h-11">
            Register
          </Button>
          <Button  onClick={onLogin} className="rounded-full h-11 bg-brand text-white">
            Login
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
