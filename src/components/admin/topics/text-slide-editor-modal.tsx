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
        throw new Error("Please upload all required images before saving.")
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
      toast.success("Slide saved")
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to save slide")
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
        className={cn(
          "p-0 overflow-hidden bg-white",
          "w-[95vw] !max-w-[95vw] sm:!max-w-[95vw] lg:!max-w-[1100px]",
          "h-[90vh] flex flex-col gap-0"
        )}
      >
        {/* Top bar */}
        <div className="px-8 py-6 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            className="h-14 w-20 rounded-xl border-base-gray"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-6 w-6" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-10 pb-10">
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="text-xl font-medium">Title</div>
              <Input
                value={draft.title}
                onChange={(e) =>
                  setDraft((p) => (p ? { ...p, title: e.target.value } : p))
                }
                placeholder="Write title here"
                className="h-14 text-lg"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xl font-medium">Subtitle</div>
              <textarea
                className={cn(
                  "w-full rounded-xl border border-base-gray bg-white px-5 py-4 text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={3}
                value={draft.subtitle}
                onChange={(e) =>
                  setDraft((p) => (p ? { ...p, subtitle: e.target.value } : p))
                }
                placeholder="Write subtitle title here"
              />
            </div>

            {/* Upload slots */}
            <div
              className={cn(
                "grid gap-8",
                draft.slots.length === 1
                  ? "grid-cols-1"
                  : "grid-cols-1 md:grid-cols-2",
                draft.slots.length === 3 ? "lg:grid-cols-3" : ""
              )}
            >
              {draft.slots.map((s, idx) => (
                <div key={idx} className="space-y-4">
                  <label
                    className={cn(
                      "block rounded-2xl border-2 border-dashed",
                      idx === 0
                        ? "border-blue-600 bg-blue-50/40"
                        : "border-base-gray bg-white",
                      "h-[260px] cursor-pointer",
                      "flex flex-col items-center justify-center gap-2 text-center"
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
                        className="max-h-[200px] max-w-[90%] object-contain"
                      />
                    ) : (
                      <>
                        <div className="text-4xl">📤</div>
                        <div className="text-lg text-muted-foreground">
                          Click to upload or drag and drop Image
                        </div>
                        <div className="text-sm text-muted-foreground">
                          PNG, JPG, PDF up to 10MB
                        </div>
                      </>
                    )}
                  </label>

                  <Input
                    value={s.subtitle}
                    onChange={(e) =>
                      updateSlot(idx, { subtitle: e.target.value })
                    }
                    placeholder={`Sub title ${idx + 1}`}
                    className="h-14 text-lg"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-base-gray px-10 py-6 flex items-center justify-between">
          <Button
            type="button"
            className="h-14 px-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xl"
            onClick={onDelete}
            disabled={!onDelete}
          >
            <Trash2 className="h-5 w-5 mr-2" />
            Delete
          </Button>

          <Button
            type="button"
            className="h-14 px-16 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-2xl"
            onClick={handleSave}
            disabled={saving}
          >
            <span className="inline-flex w-6 justify-center">
              {saving ? <Spinner className="h-5 w-5" /> : null}
            </span>
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
