import * as React from "react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

export function AdminPageHeader({
  title,
  actions,
  className
}: {
  title: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  const t = useTranslations("adminInstructorShell")
  return (
    <div
      className={cn("flex items-center justify-between gap-4 mb-2", className)}
    >
      <h1 className="text-lg font-semibold tracking-tight">{t(title)}</h1>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  )
}
