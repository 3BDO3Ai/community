"use client"

import * as React from "react"
import { X, Trash2, Images, Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import type { TextSlideTemplate } from "./text-slide-type-modal"
import { toast } from "sonner"
import { uploadImage, uploadImages } from "@/services/instructor/upload.api"
import { Spinner } from "@/components/ui/Spinner"
import { useLocale, useTranslations } from "next-intl"
import { RichTextEditor } from "@/components/ui/rich-text-editor"

type ImageSlot = {
  file?: File
  preview?: string
  url?: string
  subtitle: string
}
export type TextSlideDraft = {
  title: string
  description: string
  template: TextSlideTemplate
  slots: ImageSlot[]
  slide_type?: string
}

export type ApiSlide = {
  id?: number
  title?: string
  slide_type: string
  description?: string
  image_1?: string | null
  image_1_description?: string | null
  image_2?: string | null
  image_2_description?: string | null
  image_3?: string | null
  image_3_description?: string | null
  video_url?: string | null
  question_title?: string | null
  choices?: Array<{ text: string; image?: string | null }> | null
  correct_choice?: number | null
  explanation?: string | null
  order?: number
  media_url?: string | null
  media_type?: "image" | "video" | null
}

function slotsCount(t: TextSlideTemplate) {
  return t === "image_3" ? 3 : t === "image_2" ? 2 : 1
}

function makeEmptyDraft(template: TextSlideTemplate): TextSlideDraft {
  return {
    title: "",
    description: "",
    template,
    slots: Array.from({ length: slotsCount(template) }).map(() => ({
      subtitle: ""
    }))
  }
}

function hasTextContent(html: string): boolean {
  if (!html) return false
  const text = html.replace(/<[^>]*>/g, "").trim()
  return text.length > 0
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
  console.log(draft?.slots)

  const handleSave = async () => {
    if (!draft) return

    // Allow saving with partial content - no validation required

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

      const slide: ApiSlide = {
        title: draft.title,
        description: draft.description,
        slide_type: draft.template,
        image_1: finalUrls[0] ?? null,
        image_1_description: draft.slots[0]?.subtitle || null,
        image_2: finalUrls[1] ?? null,
        image_2_description: draft.slots[1]?.subtitle || null,
        image_3: finalUrls[2] ?? null,
        image_3_description: draft.slots[2]?.subtitle || null,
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
        if (typeof s.preview === 'string' && s.preview.startsWith("blob:")) {
          URL.revokeObjectURL(s.preview)
        }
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
          "task-details-modal",
          "p-0 overflow-hidden bg-white",
          "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw]",
          "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[1100px]",
          "h-[95vh] sm:h-[90vh] flex flex-col gap-0"
        )}
      >
        {/* Header */}
        <DialogHeader className="px-4 sm:px-6 md:px-10 py-4 sm:py-6 md:py-8 border-b border-black/[0.06]">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <DialogTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg md:text-xl font-semibold min-w-0">
              <div
                className={cn(
                  "shrink-0 grid place-items-center",
                  "h-9 w-9 sm:h-10 sm:w-10 rounded-xl",
                  "bg-gradient-to-br from-slate-100 to-slate-50",
                  "border border-black/[0.06]"
                )}
              >
                <Images className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
              </div>
              <span className="truncate">{t("upload")}</span>
            </DialogTitle>

            <Button
              type="button"
              variant="ghost"
              className={cn(
                "h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0",
                "bg-slate-100 hover:bg-slate-200",
                "transition-colors"
              )}
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
            </Button>
          </div>
        </DialogHeader>

        {/* Content */}
        <div
          className={cn(
            "flex-1 overflow-y-auto px-4 sm:px-6 md:px-10 py-6 sm:py-8 md:py-10",
            "bg-[radial-gradient(900px_circle_at_20%_10%,color-mix(in_srgb,var(--primary)_8%,transparent),transparent_60%),radial-gradient(900px_circle_at_85%_90%,color-mix(in_srgb,var(--secondary)_10%,transparent),transparent_55%)]"
          )}
        >
          <div className="space-y-6 sm:space-y-8">
            {/* Title Field */}
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm sm:text-base font-semibold text-slate-700">
                  {t("title")} *
                </label>
                <span className={cn(
                  "text-xs sm:text-sm",
                  draft.title.length > 88 ? "text-red-500 font-semibold" : "text-slate-400"
                )}>
                  {draft.title.length}/88
                </span>
              </div>
              <Input
                value={draft.title}
                onChange={(e) =>
                  setDraft((p) => (p ? { ...p, title: e.target.value } : p))
                }
                placeholder={t("title-placeholder")}
                required
                maxLength={88}
                className={cn(
                  "h-11 sm:h-12 md:h-14 text-sm sm:text-base md:text-lg",
                  "rounded-xl border-black/[0.08] bg-white",
                  "shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
                  "focus-visible:border-[var(--primary)]/30 focus-visible:ring-2 focus-visible:ring-[var(--primary)]/20",
                  "transition-all",
                  draft.title.length > 88 && "border-red-300 focus-visible:border-red-400 focus-visible:ring-red-200"
                )}
              />
              {draft.title.length > 88 && (
                <p className="text-xs text-red-500 mt-1">
                  Character limit exceeded. Maximum 88 characters allowed.
                </p>
              )}
            </div>

            {/* Description Field */}
            <div className="space-y-2 sm:space-y-3">
              <label className="text-sm sm:text-base font-semibold text-slate-700">
                {t("description")} *
              </label>
              <RichTextEditor
                initialHtml={draft.description}
                onHtmlChange={(html) =>
                  setDraft((p) => (p ? { ...p, description: html } : p))
                }
                placeholder={t("description-placeholder")}
                dir={dir}
              />
            </div>

            {/* Upload slots */}
            <div className="space-y-3 sm:space-y-4">
              <label className="text-sm sm:text-base font-semibold text-slate-700">
                {t("images")}
              </label>
              <div
                className={cn(
                  "grid gap-4 sm:gap-5 md:gap-6",
                  draft.slots.length === 1
                    ? "grid-cols-1 max-w-md"
                    : "grid-cols-1 md:grid-cols-2",
                  draft.slots.length === 3 ? "lg:grid-cols-3" : ""
                )}
              >
                {draft.slots.map((s, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "group/card rounded-2xl overflow-hidden",
                      "bg-white border border-black/[0.08]",
                      "shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.03)]",
                      "transition-all duration-300",
                      "hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]",
                      "hover:border-[var(--primary)]/20"
                    )}
                  >
                    {/* Upload Area */}
                    <label
                      className={cn(
                        "relative block cursor-pointer",
                        "h-[160px] sm:h-[180px] md:h-[200px]",
                        "bg-gradient-to-br from-slate-50 to-slate-100/80",
                        "flex flex-col items-center justify-center gap-2 sm:gap-3",
                        "transition-all duration-300",
                        "group-hover/card:from-[var(--primary)]/[0.03] group-hover/card:to-[var(--secondary)]/[0.05]"
                      )}
                    >
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={(e) => onPickFile(idx, e.target.files?.[0])}
                      />

                      {s.preview ? (
                        <div className="relative w-full h-full flex items-center justify-center p-4">
                          <img
                            src={s.preview}
                            alt="preview"
                            className="max-h-full max-w-full object-contain rounded-lg shadow-sm"
                          />
                          {/* Hover overlay */}
                          <div
                            className={cn(
                              "absolute inset-0 bg-black/40 backdrop-blur-[2px]",
                              "flex items-center justify-center",
                              "opacity-0 group-hover/card:opacity-100",
                              "transition-opacity duration-300"
                            )}
                          >
                            <div
                              className={cn(
                                "px-4 py-2 rounded-full",
                                "bg-white/90 backdrop-blur",
                                "text-sm font-medium text-slate-700",
                                "flex items-center gap-2"
                              )}
                            >
                              <Upload className="w-4 h-4" />
                              {t("change-image")}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div
                            className={cn(
                              "w-12 h-12 sm:w-14 sm:h-14 rounded-2xl",
                              "bg-white border border-black/[0.06]",
                              "shadow-sm",
                              "flex items-center justify-center",
                              "transition-transform duration-300",
                              "group-hover/card:scale-105"
                            )}
                          >
                            <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover/card:text-[var(--primary)] transition-colors" />
                          </div>
                          <div className="text-center px-4">
                            <div className="text-sm sm:text-base font-medium text-slate-600">
                              {t("upload-hint")}
                            </div>
                            <div className="mt-1 text-xs sm:text-sm text-slate-400">
                              {t("upload-formats")}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Image number badge */}
                      <div
                        className={cn(
                          "absolute top-3 left-3",
                          "px-2.5 py-1 rounded-full",
                          "bg-white/90 backdrop-blur border border-black/[0.06]",
                          "text-xs font-semibold text-slate-500",
                          "shadow-sm"
                        )}
                      >
                        {t("image")} {idx + 1}
                      </div>
                    </label>

                    {/* Caption Input */}
                    <div className="p-3 sm:p-4 border-t border-black/[0.04] space-y-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500">{t("image-subtitle-placeholder")} {idx + 1}</span>
                        <span className={cn(
                          "text-xs",
                          s.subtitle.length > 88 ? "text-red-500 font-semibold" : "text-slate-400"
                        )}>
                          {s.subtitle.length}/88
                        </span>
                      </div>
                      <Input
                        value={s.subtitle}
                        onChange={(e) =>
                          updateSlot(idx, { subtitle: e.target.value })
                        }
                        placeholder={`${t("image-subtitle-placeholder")} ${idx + 1} *`}
                        maxLength={88}
                        className={cn(
                          "h-10 sm:h-11 text-sm sm:text-base",
                          "rounded-lg border-black/[0.06] bg-slate-50/50",
                          "focus-visible:bg-white focus-visible:border-[var(--primary)]/30",
                          "focus-visible:ring-2 focus-visible:ring-[var(--primary)]/20",
                          "transition-all",
                          s.subtitle.length > 88 && "border-red-300 focus-visible:border-red-400 focus-visible:ring-red-200"
                        )}
                      />
                      {s.subtitle.length > 88 && (
                        <p className="text-xs text-red-500">
                          Character limit exceeded. Maximum 88 characters allowed.
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={cn(
            "border-t border-black/[0.06] bg-white",
            "px-4 sm:px-6 md:px-10 py-4 sm:py-5",
            "flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4"
          )}
        >
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              className={cn(
                "h-10 sm:h-11 md:h-12 px-4 sm:px-6 rounded-xl",
                "text-red-600 hover:text-red-700 hover:bg-red-50",
                "text-sm sm:text-base font-medium",
                "transition-colors"
              )}
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4 sm:h-5 sm:w-5 me-2" />
              {t("delete")}
            </Button>
          )}

          <Button
            type="button"
            className={cn(
              "h-10 sm:h-11 md:h-12 px-8 sm:px-12 rounded-xl",
              "bg-[var(--primary)] hover:bg-[var(--primary)]/90",
              "text-white text-sm sm:text-base md:text-lg font-semibold",
              "shadow-[0_1px_2px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.1)]",
              "hover:shadow-[0_4px_16px_rgba(0,0,0,0.15)]",
              "transition-all duration-300",
              "disabled:opacity-50",
              !onDelete && "w-full sm:w-auto sm:ms-auto"
            )}
            onClick={handleSave}
            // disabled={saving}
          >
            {saving && <Spinner className="h-4 w-4 sm:h-5 sm:w-5 me-2" />}
            {t("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
