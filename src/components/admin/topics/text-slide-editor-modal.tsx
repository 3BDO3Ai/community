"use client"

import * as React from "react"
import { X, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import type { TextSlideTemplate } from "./text-slide-type-modal"
import { toast } from "sonner"
import { uploadImage, uploadImages } from "@/services/instructor/upload.api"
import { Spinner } from "@/components/ui/spinner"
import { useLocale, useTranslations } from "next-intl"

type ImageSlot = {
  file?: File
  preview?: string
  url?: string
  subtitle: string
}
export type TextSlideDraft = {
  title: string
  subtitle: string
  template: TextSlideTemplate
  slots: ImageSlot[]
}

export type ApiSlide = {
  id?: number
  title?: string
  slide_type: string
  subtitle?: string
  captions?: string[]
  image_1?: string | null
  image_2?: string | null
  image_3?: string | null
  video_url?: string | null
  question_title?: string | null
  choices?: Array<{ text: string; image?: string | null }> | null
  correct_choice?: number | null
  explanation?: string | null
  order?: number
}

function slotsCount(t: TextSlideTemplate) {
  return t === "image_3" ? 3 : t === "image_2" ? 2 : 1
}

function makeEmptyDraft(template: TextSlideTemplate): TextSlideDraft {
  return {
    title: "",
    subtitle: "",
    template,
    slots: Array.from({ length: slotsCount(template) }).map(() => ({
      subtitle: ""
    }))
  }
}

export default function TextSlideEditorModal({
  open,
  onOpenChange,
  template,
  initial,
  onSave,
  onDelete
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  template: TextSlideTemplate | null
  initial?: TextSlideDraft | null
  onSave: (slide: ApiSlide) => void
  onDelete?: () => void
}) {
  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.text-slide-editor-modal")

  const [draft, setDraft] = React.useState<TextSlideDraft | null>(null)
  const [saving, setSaving] = React.useState(false)

  const handleSave = async () => {
    if (!draft) return
    try {
      setSaving(true)

      const needed = draft.slots.length

      const filesToUpload: File[] = []
      const existingUrls: (string | null)[] = Array(needed).fill(null)

      draft.slots.forEach((s, idx) => {
        if (s.file) filesToUpload.push(s.file)
        else if (s.url) existingUrls[idx] = s.url
      })

      let uploadedUrls: string[] = []

      if (filesToUpload.length) {
        if (needed === 1) {
          const url = await uploadImage(filesToUpload[0], "slides")
          uploadedUrls = [url]
        } else {
          uploadedUrls = await uploadImages(filesToUpload, "slides")
        }
      }

      const finalUrls: string[] = []
      let u = 0
      for (let i = 0; i < needed; i++) {
        if (existingUrls[i]) finalUrls[i] = existingUrls[i]!
        else {
          finalUrls[i] = uploadedUrls[u] ?? ""
          u++
        }
      }

      if (finalUrls.some((x) => !x)) {
        throw new Error(t("upload-all-images"))
      }

      const slide: ApiSlide = {
        title: draft.title,
        subtitle: draft.subtitle,
        slide_type: draft.template,
        image_1: finalUrls[0] ?? null,
        image_2: finalUrls[1] ?? null,
        image_3: finalUrls[2] ?? null,
        captions: draft.slots.map((s) => s.subtitle),
        order: 0
      }

      onSave(slide)
      onOpenChange(false)
      toast.success(t("slide-saved"))
    } catch (e: any) {
      toast.error(e?.message ?? t("save-failed"))
    } finally {
      setSaving(false)
    }
  }

  React.useEffect(() => {
    if (!open) return
    if (!template) return
    const base = initial ?? makeEmptyDraft(template)
    setDraft(base)
  }, [open, template])

  React.useEffect(() => {
    return () => {
      draft?.slots?.forEach((s) => {
        if (s.preview?.startsWith("blob:")) URL.revokeObjectURL(s.preview)
      })
    }
  }, [draft])

  if (!draft) return null

  const updateSlot = (idx: number, patch: Partial<ImageSlot>) => {
    setDraft((p) => {
      if (!p) return p
      const next = [...p.slots]
      next[idx] = { ...next[idx], ...patch }
      return { ...p, slots: next }
    })
  }

  const onPickFile = (idx: number, file?: File | null) => {
    if (!file) return
    const preview = URL.createObjectURL(file)
    updateSlot(idx, { file, preview })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir={dir}
        className={cn(
          "p-0 overflow-hidden bg-white",
          "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw]",
          "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[1100px]",
          "h-[95vh] sm:h-[90vh] flex flex-col gap-0"
        )}
      >
        {/* Top bar */}
        <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-6 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            className="h-10 w-10 sm:h-12 sm:w-16 md:h-14 md:w-20 rounded-lg sm:rounded-xl border-base-gray"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-10 pb-6 sm:pb-8 md:pb-10">
          <div className="space-y-4 sm:space-y-6">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">{t("title")}</div>
              <Input
                value={draft.title}
                onChange={(e) =>
                  setDraft((p) => (p ? { ...p, title: e.target.value } : p))
                }
                placeholder={t("title-placeholder")}
                className="h-10 sm:h-12 md:h-14 text-sm sm:text-base md:text-lg"
              />
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">{t("subtitle")}</div>
              <textarea
                className={cn(
                  "w-full rounded-lg sm:rounded-xl border border-base-gray bg-white px-3 sm:px-4 md:px-5 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={3}
                value={draft.subtitle}
                onChange={(e) =>
                  setDraft((p) => (p ? { ...p, subtitle: e.target.value } : p))
                }
                placeholder={t("subtitle-placeholder")}
              />
            </div>

            {/* Upload slots */}
            <div
              className={cn(
                "grid gap-4 sm:gap-6 md:gap-8",
                draft.slots.length === 1
                  ? "grid-cols-1"
                  : "grid-cols-1 md:grid-cols-2",
                draft.slots.length === 3 ? "lg:grid-cols-3" : ""
              )}
            >
              {draft.slots.map((s, idx) => (
                <div key={idx} className="space-y-3 sm:space-y-4">
                  <label
                    className={cn(
                      "block rounded-xl sm:rounded-2xl border-2 border-dashed",
                      idx === 0
                        ? "border-blue-600 bg-blue-50/40"
                        : "border-base-gray bg-white",
                      "h-[180px] sm:h-[220px] md:h-[260px] cursor-pointer",
                      "flex flex-col items-center justify-center gap-1.5 sm:gap-2 text-center px-4"
                    )}
                  >
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={(e) => onPickFile(idx, e.target.files?.[0])}
                    />

                    {s.preview ? (
                      <img
                        src={s.preview}
                        alt="preview"
                        className="max-h-[140px] sm:max-h-[170px] md:max-h-[200px] max-w-[90%] object-contain"
                      />
                    ) : (
                      <>
                        <div className="text-2xl sm:text-3xl md:text-4xl">📤</div>
                        <div className="text-sm sm:text-base md:text-lg text-muted-foreground">
                          {t("upload-hint")}
                        </div>
                        <div className="text-xs sm:text-sm text-muted-foreground">
                          {t("upload-formats")}
                        </div>
                      </>
                    )}
                  </label>

                  <Input
                    value={s.subtitle}
                    onChange={(e) =>
                      updateSlot(idx, { subtitle: e.target.value })
                    }
                    placeholder={`${t("image-subtitle-placeholder")} ${idx + 1}`}
                    className="h-10 sm:h-12 md:h-14 text-sm sm:text-base md:text-lg"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-base-gray px-4 sm:px-6 md:px-10 py-4 sm:py-5 md:py-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <Button
            type="button"
            className="h-10 sm:h-12 md:h-14 px-4 sm:px-6 md:px-10 rounded-lg sm:rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm sm:text-base md:text-xl w-full sm:w-auto"
            onClick={onDelete}
            disabled={!onDelete}
          >
            <Trash2 className="h-4 w-4 sm:h-5 sm:w-5 me-1.5 sm:me-2" />
            {t("delete")}
          </Button>

          <Button
            type="button"
            className="h-10 sm:h-12 md:h-14 px-6 sm:px-10 md:px-16 rounded-lg sm:rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-base sm:text-lg md:text-2xl w-full sm:w-auto"
            onClick={handleSave}
            disabled={saving}
          >
            <span className="inline-flex w-5 sm:w-6 justify-center me-1">
              {saving ? <Spinner className="h-4 w-4 sm:h-5 sm:w-5" /> : null}
            </span>
            {t("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
