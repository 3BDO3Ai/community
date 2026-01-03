"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import NProgress from "nprogress"

import { Button } from "@/components/ui/button"

import { Plus, ChevronDown, Save } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu"

export default function CreateCoursesHeaderActions() {
  const router = useRouter()
  const locale = useLocale()
  const t = useTranslations("adminInstructorShell.courses-page")

  const exportPdf = () => console.log("Export PDF")
  const exportCsv = () => console.log("Export CSV")

  const onSubmit = (e: React.FormEvent) => {}

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between gap-2 sm:w-auto sm:justify-center border-base-gray bg-white"
          >
            <span className="truncate">{t("select-articulation-maps")}</span>
            <ChevronDown className="h-4 w-4 shrink-0" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="min-w-[12rem]">
          <DropdownMenuItem onClick={exportPdf}>
            {t("export-pdf")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={exportCsv}>
            {t("export-csv")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        className="w-full gap-2 bg-secondary hover:bg-secondary-alt sm:w-auto"
        onClick={() => {}}
        type="submit"
      >
        <Save className="h-4 w-4" /> {t("save-map")}
      </Button>
    </div>
  )
}
