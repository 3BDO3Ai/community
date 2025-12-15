"use client"

import Link from "next/link"
import { useLocale } from "next-intl"
import { localizedPath } from "@/lib/navigation"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { navItems } from "./Header"

export default function DesktopNav() {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations("nav")

  return (
    <nav className="hidden lg:flex items-center">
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
            className={`px-4 py-4 text-md font-semibold transition-colors ${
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
  )
}
