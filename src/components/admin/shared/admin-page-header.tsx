"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

export function AdminPageHeader({
  title,
  actions,
  className
}: {
  title: string
  actions?: React.ReactNode
  className?: string
}) {
  const t = useTranslations("adminInstructorShell")

  return (
    <div
      className={cn(
        // mobile: stacked, desktop: row
        "mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
        {t(title)}
      </h1>

      {actions ? (
        <div
          className={cn(
            // mobile: full width, stacked actions
            "flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center"
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  )
}
