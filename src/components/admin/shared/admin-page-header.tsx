"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useLocale, useTranslations } from "next-intl"
import { usePathname, useRouter } from "next/navigation"
import { MoveLeft, MoveRight } from "lucide-react"

export function AdminPageHeader({
  title,
  subTitle,
  actions,
  className,
  backHref,
  onBack
}: {
  title?: string
  subTitle?: string
  actions?: React.ReactNode
  className?: string
  backHref?: string
  onBack?: () => void
}) {
  const t = useTranslations("adminInstructorShell")
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  const fallback = backHref ?? `/${locale}/admin/instructor/courses`

  const goBack = React.useCallback(() => {
    if (typeof window !== "undefined" && window.history.length <= 1) {
      router.replace(fallback)
      return
    }

    router.back()

    requestAnimationFrame(() => {
      if (window.location.pathname === pathname) {
        router.replace(fallback)
      }
    })
  }, [router, fallback, pathname])

  const handleBack = onBack || goBack
  const dir = locale === "ar" ? "rtl" : "ltr"
  return (
    <div
      className={cn(
        "mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          {backHref && (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="group cursor-pointer inline-flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
            >
              {dir === "rtl" ? (
                <MoveRight className="group-hover:text-secondary h-6 w-6 text-secondary-foreground" />
              ) : (
                <MoveLeft className="group-hover:text-secondary h-6 w-6 text-secondary-foreground" />
              )}
            </button>
          )}

          {title && (
            <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
              {t(title)}
            </h1>
          )}
        </div>

        {subTitle && (
          <div className="flex items-center gap-2">
            {backHref && <MoveLeft className="h-6 w-6 text-transparent" />}
            <h2 className="text-sm text-secondary-foreground">{subTitle}</h2>
          </div>
        )}
      </div>

      {actions ? (
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          {actions}
        </div>
      ) : null}
    </div>
  )
}
