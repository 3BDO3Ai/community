"use client"

import {
  usePathname,
  useRouter,
  useParams,
  useSearchParams
} from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"

const LOCALES = ["en", "ar"] as const
type Locale = (typeof LOCALES)[number]

export default function LangToggle() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const params = useParams<{ locale: Locale }>()
  const locale = (params?.locale ?? "en") as Locale

  const nextLocale: Locale = locale === "en" ? "ar" : "en"

  const onToggle = () => {
    const parts = pathname.split("/")
    if (parts.length > 1 && LOCALES.includes(parts[1] as Locale)) {
      parts[1] = nextLocale
    } else {
      parts.splice(1, 0, nextLocale)
    }

    const qs = searchParams?.toString()
    router.push(qs ? `${parts.join("/")}?${qs}` : parts.join("/"))
  }

  return (
    <Button variant="outline" onClick={onToggle}>
      {locale === "en" ? "ع" : "EN"}
    </Button>
  )
}
