"use client"

import * as React from "react"
import {
  usePathname,
  useRouter,
  useParams,
  useSearchParams
} from "next/navigation"
import { useTranslations } from "next-intl"
import { ChevronDown, Globe2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

const LOCALES = ["en", "ar"] as const
type Locale = (typeof LOCALES)[number]

export default function LangToggle() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const params = useParams<{ locale: Locale }>()
  const locale = (params?.locale ?? "en") as Locale

  const t = useTranslations("common")
  const [open, setOpen] = React.useState(false)

  const goLocale = (next: Locale) => {
    if (next === locale) return

    const parts = pathname.split("/")
    if (parts.length > 1 && LOCALES.includes(parts[1] as Locale)) {
      parts[1] = next
    } else {
      parts.splice(1, 0, next)
    }

    const qs = searchParams?.toString()
    router.push(qs ? `${parts.join("/")}?${qs}` : parts.join("/"))
    setOpen(false)
  }

  const currentLang = locale === "en" ? "EN" : "AR"

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger className="border-base-gray" asChild>
        <button
          type="button"
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm",
            "hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring",
            "pointer-events-auto"
          )}
        >
          <Globe2 className="h-4 w-4" />
          <span className="text-xs uppercase">{currentLang}</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="z-[9999]">
        <DropdownMenuLabel>{t("language")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => goLocale("en")}>
          <span className="text-xs uppercase">EN</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => goLocale("ar")}>
          <span className="text-xs uppercase">AR</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
