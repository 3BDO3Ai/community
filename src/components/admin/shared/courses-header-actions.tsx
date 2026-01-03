"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Plus, ChevronDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu"
import { useTranslations } from "next-intl"

export default function CoursesHeaderActions() {
  const exportPdf = () => console.log("Export PDF")
  const exportCsv = () => console.log("Export CSV")
  const createCourse = () => console.log("Create Course")

  const t = useTranslations("adminInstructorShell.courses-page")

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between gap-2 sm:w-auto sm:justify-center border-base-gray bg-white"
          >
            <span className="truncate">{t("export-course-report")}</span>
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
        className="w-full gap-2 bg-secondary sm:w-auto"
        onClick={createCourse}
      >
        <Plus className="h-4 w-4" /> {t("create-new-course")}
      </Button>
    </div>
  )
}
