"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import NProgress from "nprogress"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { Plus, ChevronDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export default function CoursesHeaderActions() {
  const router = useRouter()
  const locale = useLocale()
  const t = useTranslations("adminInstructorShell.courses-page")

  const [open, setOpen] = React.useState(false)
  const [courseName, setCourseName] = React.useState("")
  const [courseValue, setCourseValue] = React.useState<string>("")

  const exportPdf = () => console.log("Export PDF")
  const exportCsv = () => console.log("Export CSV")

  const onOpen = () => setOpen(true)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    NProgress.start()
    router.push(
      `/${locale}/admin/instructor/courses/create?name=${encodeURIComponent(
        courseName
      )}&value=${encodeURIComponent(courseValue)}`
    )
    setOpen(false)
  }

  const isValid =
    courseName.trim().length > 0 &&
    Number.isFinite(Number(courseValue)) &&
    Number(courseValue) >= 1 &&
    Number(courseValue) <= 10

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
        className="w-full gap-2 bg-secondary hover:bg-secondary-alt sm:w-auto"
        onClick={onOpen}
      >
        <Plus className="h-4 w-4" /> {t("create-new-course")}
      </Button>

      {/* Modal */}
      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v)
          if (!v) {
            // optional: reset on close
            setCourseName("")
            setCourseValue("")
          }
        }}
      >
        <DialogContent className="sm:max-w-[720px] bg-white">
          <DialogHeader>
            {/* you can translate this later if you add a key */}
            <DialogTitle>{t("create-new-course")}</DialogTitle>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-12">
              <div className="space-y-2 sm:col-span-8">
                <Label htmlFor="courseName">{t("course-name")}</Label>
                <Input
                  id="courseName"
                  placeholder={t("course-name-placeholder")}
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className={cn(
                    "text-md placeholder:text-secondary-foreground",
                    // default
                    "border-secondary-foreground",
                    // focus/active
                    "focus:border-secondary focus:ring-2 focus:ring-secondary focus:ring-offset-0",
                    "focus-visible:border-secondary focus-visible:ring-1 focus-visible:ring-secondary focus-visible:ring-offset-0"
                  )}
                />
              </div>

              <div className="space-y-2 sm:col-span-4">
                <Label htmlFor="courseValue">{t("course-value")}</Label>
                <Input
                  className={cn(
                    "text-md placeholder:text-secondary-foreground",
                    // default
                    "border-secondary-foreground",
                    // focus/active
                    "focus:border-secondary focus:ring-2 focus:ring-secondary focus:ring-offset-0",
                    "focus-visible:border-secondary focus-visible:ring-1 focus-visible:ring-secondary focus-visible:ring-offset-0"
                  )}
                  id="courseValue"
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  inputMode="numeric"
                  placeholder={t("course-value-placeholder")}
                  value={courseValue}
                  onKeyDown={(e) => {
                    // block non-integer characters for number inputs
                    const blocked = ["e", "E", "+", "-", ".", ","]
                    if (blocked.includes(e.key)) e.preventDefault()
                  }}
                  onChange={(e) => {
                    const raw = e.target.value

                    // allow empty (so user can delete), otherwise digits only
                    if (raw === "") {
                      setCourseValue("")
                      return
                    }

                    // remove non-digits
                    const digitsOnly = raw.replace(/[^\d]/g, "")

                    // parse int
                    const n = parseInt(digitsOnly, 10)

                    if (Number.isNaN(n)) {
                      setCourseValue("")
                      return
                    }

                    // clamp 1..10
                    const clamped = Math.min(10, Math.max(1, n))

                    // store as string (since your state is string)
                    setCourseValue(String(clamped))
                  }}
                  onBlur={() => {
                    // if left empty, keep empty; otherwise ensure it's clamped int
                    if (courseValue === "") return
                    const n = parseInt(courseValue, 10)
                    const clamped = Math.min(
                      10,
                      Math.max(1, Number.isNaN(n) ? 1 : n)
                    )
                    setCourseValue(String(clamped))
                  }}
                />
              </div>
            </div>

            <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              {/* <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => setOpen(false)}
              >
                {t("cancel")}
              </Button> */}

              <Button
                type="submit"
                className="w-full sm:w-auto bg-white border border-secondary hover:bg-secondary text-secondary hover:text-white"
                disabled={!isValid}
              >
                {t("open-pre-articulation-map")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
