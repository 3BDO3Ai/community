"use client"

import * as React from "react"
import { X, FileUp, Upload, Trash2, Image, Video } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/Spinner"
import { toast } from "sonner"
import { uploadImage } from "@/services/instructor/upload.api"
import type { ApiSlide } from "./text-slide-editor-modal"
import { useLocale, useTranslations } from "next-intl"

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  initial?: Partial<ApiSlide> | null
  onSave: (slide: ApiSlide) => void
  onDelete?: () => void
}

const MAX_FILE_SIZE = 50 * 1024 * 1024

export default function PracticeCaseEditorModal({
  open,
  onOpenChange,
  initial,
  onSave,
  onDelete
}: Props) {
  const [saving, setSaving] = React.useState(false)
  const [title, setTitle] = React.useState("")
  const [mediaFile, setMediaFile] = React.useState<File | null>(null)
  const [mediaPreview, setMediaPreview] = React.useState<string | null>(null)
  const [mediaType, setMediaType] = React.useState<"image" | "video" | null>(
    null
  )
  const [existingMediaUrl, setExistingMediaUrl] = React.useState<string | null>(
    null
  )

  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.practice-case-editor-modal")

  React.useEffect(() => {
    if (!open) return

    setTitle(String(initial?.title ?? ""))
    setMediaFile(null)

    const existingImage = initial?.image_1 || initial?.media_url
    const existingVideo = initial?.video_url

    if (existingVideo) {
      setExistingMediaUrl(existingVideo)
      setMediaPreview(existingVideo)
      setMediaType("video")
    } else if (existingImage) {
      setExistingMediaUrl(existingImage)
      setMediaPreview(existingImage)
      setMediaType("image")
    } else {
      setExistingMediaUrl(null)
      setMediaPreview(null)
      setMediaType(null)
    }
  }, [open, initial])

  React.useEffect(() => {
    return () => {
      if (mediaPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(mediaPreview)
      }
    }
  }, [open])

  const onPickFile = (file?: File | null) => {
    if (!file) return

    if (file.size > MAX_FILE_SIZE) {
      toast.error(t("file-too-large"))
      return
    }

    const isVideo = file.type.startsWith("video/")
    const isImage = file.type.startsWith("image/")

    if (!isVideo && !isImage) {
      toast.error(t("invalid-file-type"))
      return
    }

    if (mediaPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(mediaPreview)
    }

    const preview = URL.createObjectURL(file)
    setMediaFile(file)
    setMediaPreview(preview)
    setMediaType(isVideo ? "video" : "image")
    setExistingMediaUrl(null)
  }

  const clearMedia = () => {
    if (mediaPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(mediaPreview)
    }
    setMediaFile(null)
    setMediaPreview(null)
    setMediaType(null)
    setExistingMediaUrl(null)
  }

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error(t("title-required"))
      return
    }

    if (!mediaFile && !existingMediaUrl) {
      toast.error(t("media-required"))
      return
    }

    try {
      setSaving(true)

      let mediaUrl = existingMediaUrl

      if (mediaFile) {
        mediaUrl = await uploadImage(mediaFile, "slides")
      }

      const slide: ApiSlide = {
        id: initial?.id,
        title: title.trim(),
        slide_type: "practice_case",
        media_url: mediaUrl,
        media_type: mediaType,
        ...(mediaType === "image"
          ? { image_1: mediaUrl }
          : { video_url: mediaUrl }),
        order: initial?.order
      } as any

      onSave(slide)
      onOpenChange(false)
      toast.success(t("saved"))
    } catch (e: any) {
      toast.error(e?.message ?? t("failed"))
    } finally {
      setSaving(false)
    }
  }

  const hasMedia = !!(mediaPreview || existingMediaUrl)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir={dir}
        className={cn(
          "task-details-modal",
          "p-0 overflow-hidden bg-white",
          "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw]",
          "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[800px]",
          "h-auto max-h-[95vh] flex flex-col gap-0"
        )}
      >
        {/* Header */}
        <DialogHeader className="px-4 sm:px-6 md:px-10 py-4 sm:py-6 border-b border-black/[0.06]">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <DialogTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg md:text-xl font-semibold min-w-0">
              <div
                className={cn(
                  "shrink-0 grid place-items-center",
                  "h-9 w-9 sm:h-10 sm:w-10 rounded-xl",
                  "bg-gradient-to-br from-blue-100 to-blue-50",
                  "border border-blue-200/50"
                )}
              >
                <FileUp className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              </div>
              <span className="truncate">{t("modal-title")}</span>
            </DialogTitle>

            <Button
              type="button"
              variant="ghost"
              className={cn(
                "h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0",
                "bg-slate-100 hover:bg-slate-200"
              )}
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
            </Button>
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-10 py-6 sm:py-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm sm:text-base font-semibold text-slate-700">
                {t("title")} *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("title-placeholder")}
                className={cn(
                  "h-11 sm:h-12 text-sm sm:text-base",
                  "rounded-xl border-black/[0.08] bg-white"
                )}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm sm:text-base font-semibold text-slate-700">
                {t("media")} *
              </label>

              {hasMedia ? (
                <div className="relative rounded-xl border-2 border-slate-200 bg-slate-50 overflow-hidden">
                  <div className="relative aspect-video flex items-center justify-center bg-black/5">
                    {mediaType === "video" ? (
                      <video
                        src={mediaPreview || existingMediaUrl || ""}
                        controls
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <img
                        src={mediaPreview || existingMediaUrl || ""}
                        alt="Preview"
                        className="max-h-full max-w-full object-contain"
                      />
                    )}
                  </div>

                  <div className="p-4 flex items-center justify-between gap-4 border-t border-slate-200">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      {mediaType === "video" ? (
                        <Video className="h-4 w-4" />
                      ) : (
                        <Image className="h-4 w-4" />
                      )}
                      <span>
                        {mediaType === "video" ? t("video") : t("image")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,video/*"
                          onChange={(e) => onPickFile(e.target.files?.[0])}
                        />
                        <span
                          className={cn(
                            "inline-flex items-center gap-2 px-4 py-2 rounded-lg",
                            "bg-slate-100 hover:bg-slate-200 text-slate-700",
                            "text-sm font-medium transition-colors"
                          )}
                        >
                          <Upload className="h-4 w-4" />
                          {t("change")}
                        </span>
                      </label>

                      <Button
                        type="button"
                        variant="ghost"
                        onClick={clearMedia}
                        className="h-9 px-3 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <label
                  className={cn(
                    "relative block cursor-pointer",
                    "h-[200px] sm:h-[250px] rounded-xl",
                    "border-2 border-dashed border-slate-200",
                    "bg-gradient-to-br from-slate-50 to-slate-100/80",
                    "hover:border-[var(--primary)]/40 hover:bg-[var(--primary)]/[0.02]",
                    "flex flex-col items-center justify-center gap-4",
                    "transition-all duration-300"
                  )}
                >
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,video/*"
                    onChange={(e) => onPickFile(e.target.files?.[0])}
                  />

                  <div
                    className={cn(
                      "w-14 h-14 rounded-2xl",
                      "bg-white border border-black/[0.06]",
                      "shadow-sm flex items-center justify-center"
                    )}
                  >
                    <FileUp className="w-6 h-6 text-slate-400" />
                  </div>

                  <div className="text-center px-4">
                    <div className="text-sm sm:text-base font-medium text-slate-600">
                      {t("upload-title")}
                    </div>
                    <div className="mt-1 text-xs sm:text-sm text-slate-400">
                      {t("upload-hint")}
                    </div>
                  </div>
                </label>
              )}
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
                "h-10 sm:h-11 px-4 sm:px-6 rounded-xl",
                "text-red-600 hover:text-red-700 hover:bg-red-50",
                "text-sm sm:text-base font-medium"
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
              "h-10 sm:h-11 px-8 sm:px-12 rounded-xl",
              "bg-[var(--primary)] hover:bg-[var(--primary)]/90",
              "text-white text-sm sm:text-base font-semibold",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              !onDelete && "w-full sm:w-auto sm:ms-auto"
            )}
            onClick={handleSave}
            disabled={saving}
          >
            {saving && <Spinner className="h-4 w-4 sm:h-5 sm:w-5 me-2" />}
            {saving ? t("saving") : t("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
