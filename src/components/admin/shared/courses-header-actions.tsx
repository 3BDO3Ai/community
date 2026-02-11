"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import NProgress from "nprogress"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel
} from "@/components/ui/select"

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
import {
  getCategories,
  type CategoryDto
} from "@/services/instructor/categories.api"
import { useProfile } from "@/hooks/auth/useProfile"

export default function CoursesHeaderActions() {
  const router = useRouter()
  const locale = useLocale()
  const t = useTranslations("adminInstructorShell.courses-page")

  const { data: profileData, isLoading: isProfileLoading } = useProfile()
  const isSupervisor = profileData?.data?.role_name === "superVisor"

  const [open, setOpen] = React.useState(false)
  const [courseName, setCourseName] = React.useState("")
  const [categoryId, setCategoryId] = React.useState<string>("")

  const [categories, setCategories] = React.useState<CategoryDto[]>([])
  const [catsLoading, setCatsLoading] = React.useState(false)

  const exportPdf = () => console.log("Export PDF")
  const exportCsv = () => console.log("Export CSV")

  const loadCategories = React.useCallback(async () => {
    setCatsLoading(true)
    try {
      const items = await getCategories()
      setCategories(items)
    } catch (e) {
      console.error("Failed to load categories", e)
      setCategories([])
    } finally {
      setCatsLoading(false)
    }
  }, [])

  const onOpen = () => setOpen(true)

  React.useEffect(() => {
    if (!open) return
    if (categories.length) return
    loadCategories()
  }, [open, categories.length, loadCategories])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    NProgress.start()

    router.push(
      `/${locale}/admin/instructor/courses/create?name=${encodeURIComponent(
        courseName
      )}&category_id=${encodeURIComponent(categoryId)}`
    )

    setOpen(false)
  }

  const isValid = courseName.trim().length > 0 && categoryId.trim().length > 0

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
      {/* <DropdownMenu>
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
      </DropdownMenu> */}

      {/* {!isSupervisor && !isProfileLoading && (
        <Button
          className="w-full gap-2 bg-secondary hover:bg-secondary-alt sm:w-auto"
          onClick={onOpen}
        >
          <Plus className="h-4 w-4" /> {t("create-new-course")}
        </Button>
      )} */}


      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v)
          if (!v) {
            setCourseName("")
            setCategoryId("")
          }
        }}
      >
        <DialogContent className="sm:max-w-[720px] bg-white">
          <DialogHeader>
            <DialogTitle>{t("create-new-course")} map</DialogTitle>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-12">
              {/* Name */}
              <div className="space-y-2 sm:col-span-6">
                <Label htmlFor="courseName">{t("course-name")}</Label>
                <Input
                  id="courseName"
                  placeholder={t("course-name-placeholder")}
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className={cn(
                    "text-md placeholder:text-secondary-foreground",
                    "border-secondary-foreground",
                    "focus:border-secondary focus:ring-2 focus:ring-secondary focus:ring-offset-0",
                    "focus-visible:border-secondary focus-visible:ring-1 focus-visible:ring-secondary focus-visible:ring-offset-0"
                  )}
                />
              </div>

              {/* Value */}
              {/* <div className="space-y-2 sm:col-span-4">
                <Label htmlFor="courseValue">{t("course-value")}</Label>
                <Input
                  id="courseValue"
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  inputMode="numeric"
                  placeholder={t("course-value-placeholder")}
                  value={courseValue}
                  onKeyDown={(e) => {
                    const blocked = ["e", "E", "+", "-", ".", ","]
                    if (blocked.includes(e.key)) e.preventDefault()
                  }}
                  onChange={(e) => {
                    const raw = e.target.value
                    if (raw === "") return setCourseValue("")

                    const digitsOnly = raw.replace(/[^\d]/g, "")
                    const n = parseInt(digitsOnly, 10)
                    if (Number.isNaN(n)) return setCourseValue("")

                    const clamped = Math.min(10, Math.max(1, n))
                    setCourseValue(String(clamped))
                  }}
                  onBlur={() => {
                    if (courseValue === "") return
                    const n = parseInt(courseValue, 10)
                    const clamped = Math.min(
                      10,
                      Math.max(1, Number.isNaN(n) ? 1 : n)
                    )
                    setCourseValue(String(clamped))
                  }}
                  className={cn(
                    "text-md placeholder:text-secondary-foreground",
                    "border-secondary-foreground",
                    "focus:border-secondary focus:ring-2 focus:ring-secondary focus:ring-offset-0",
                    "focus-visible:border-secondary focus-visible:ring-1 focus-visible:ring-secondary focus-visible:ring-offset-0"
                  )}
                />
              </div> */}

              {/* Price */}
              {/* <div className="space-y-2 sm:col-span-4">
                <Label htmlFor="coursePrice">{t("price")}</Label>
                <Input
                  id="coursePrice"
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  value={price}
                  onKeyDown={(e) => {
                    const blocked = ["e", "E", "+", "-"]
                    if (blocked.includes(e.key)) e.preventDefault()
                  }}
                  onChange={(e) => {
                    const raw = e.target.value
                    if (raw === "") return setPrice("")

                    const cleaned = raw
                      .replace(/[^\d.]/g, "")
                      .replace(/(\..*)\./g, "$1")

                    setPrice(cleaned)
                  }}
                  onBlur={() => {
                    if (price === "") return
                    const n = Number(price)
                    if (Number.isNaN(n) || n < 0) return setPrice("")
                    setPrice(n.toFixed(2))
                  }}
                  className={cn(
                    "text-md placeholder:text-secondary-foreground",
                    "border-secondary-foreground",
                    "focus:border-secondary focus:ring-2 focus:ring-secondary focus:ring-offset-0",
                    "focus-visible:border-secondary focus-visible:ring-1 focus-visible:ring-secondary focus-visible:ring-offset-0"
                  )}
                />
              </div> */}

              {/* Category */}
              <div className="space-y-2 sm:col-span-6">
                <Label htmlFor="courseCategory">{t("category")}</Label>

                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger
                    id="courseCategory"
                    disabled={catsLoading}
                    className={cn(
                      "h-10 text-md",
                      "bg-white",
                      "text-md placeholder:text-secondary-foreground",
                      "border-secondary-foreground",
                      "focus:border-secondary focus:ring-2 focus:ring-secondary focus:ring-offset-0",
                      "focus-visible:border-secondary focus-visible:ring-1 focus-visible:ring-secondary focus-visible:ring-offset-0"
                    )}
                  >
                    <SelectValue className={cn()} />
                  </SelectTrigger>

                  <SelectContent
                    side="bottom"
                    align="start"
                    sideOffset={6}
                    avoidCollisions
                    className={cn(
                      "z-50",
                      "bg-white text-foreground",
                      "border border-border shadow-lg",
                      "rounded-xl p-1",
                      "min-w-[var(--radix-select-trigger-width)]"
                    )}
                  >
                    {catsLoading ? (
                      <div className="px-3 py-2 text-sm text-muted-foreground">
                        Loading...
                      </div>
                    ) : categories.length ? (
                      categories.map((category) => (
                        <SelectGroup key={category.id}>
                          <SelectLabel className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            {category.title}
                          </SelectLabel>
                          {category.subcategories.map((subcategory) => (
                            <SelectItem
                              key={subcategory.id}
                              value={String(subcategory.id)}
                              className={cn(
                                "cursor-pointer rounded-lg px-3 py-2 text-sm pl-6",
                                "focus:bg-secondary focus:text-white",
                                "data-[highlighted]:bg-secondary data-[highlighted]:text-white",
                                "data-[state=checked]:bg-secondary/10 data-[state=checked]:text-secondary"
                              )}
                            >
                              {subcategory.title}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-sm text-muted-foreground">
                        No categories
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button
                type="submit"
                className="w-full sm:w-auto bg-white border border-secondary hover:bg-secondary text-secondary hover:text-white"
                disabled={!isValid}
              >
                {t("continue")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
