"use client"

import * as React from "react"
import { X, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import Spinner from "@/components/ui/Spinner-1"
import type { ApiSlide } from "./text-slide-editor-modal"
import { useLocale, useTranslations } from "next-intl"

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void

  initial?: Partial<ApiSlide> | null

  onSave: (slide: ApiSlide) => void
  onDelete?: () => void
}

function isValidUrl(u: string) {
  try {
    const url = new URL(u)
    return ["http:", "https:"].includes(url.protocol)
  } catch {
    return false
  }
}

export default function VideoSlideEditorModal({
  open,
  onOpenChange,
  initial,
  onSave,
  onDelete
}: Props) {
  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.video-slide-editor-modal")

  const [saving, setSaving] = React.useState(false)

  const [title, setTitle] = React.useState("")
  const [videoUrl, setVideoUrl] = React.useState("")
  const [subtitle, setSubtitle] = React.useState("")
  const [transcription, setTranscription] = React.useState("")

  React.useEffect(() => {
    if (!open) return
    setTitle(String(initial?.title ?? ""))
    setVideoUrl(String(initial?.video_url ?? ""))
    setSubtitle(String((initial as any)?.subtitle ?? ""))
    setTranscription(String((initial as any)?.transcription ?? ""))
  }, [open, initial])

  const canSave = title.trim().length > 0 && isValidUrl(videoUrl.trim())

  const handleSave = async () => {
    if (!canSave) return
    try {
      setSaving(true)

      const slide: ApiSlide = {
        id: initial?.id,
        title: title.trim(),
        slide_type: "video_1",
        video_url: videoUrl.trim(),
        ...(subtitle.trim() ? { subtitle: subtitle.trim() } : {}),
        ...(transcription.trim() ? { transcription: transcription.trim() } : {})
      } as any

      onSave(slide)
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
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
            {/* Title */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">{t("title")}</div>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("title-placeholder")}
                className="h-10 sm:h-12 md:h-14 text-sm sm:text-base md:text-lg"
              />
            </div>

            {/* YouTube URL */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">{t("youtube-url")} *</div>
              <Input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder={t("youtube-url-placeholder")}
                className="h-10 sm:h-12 md:h-14 text-sm sm:text-base md:text-lg"
                dir="ltr"
              />
              <div className="text-xs sm:text-sm text-muted-foreground">
                {t("youtube-url-hint")}
              </div>
            </div>

            {/* Subtitle */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">{t("subtitle")}</div>
              <textarea
                className={cn(
                  "w-full rounded-lg sm:rounded-xl border border-base-gray bg-white px-3 sm:px-4 md:px-5 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={3}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder={t("subtitle-placeholder")}
              />
            </div>

            {/* Transcription */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">{t("transcription")}</div>
              <textarea
                className={cn(
                  "w-full rounded-lg sm:rounded-xl border border-base-gray bg-white px-3 sm:px-4 md:px-5 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={6}
                value={transcription}
                onChange={(e) => setTranscription(e.target.value)}
                placeholder={t("transcription-placeholder")}
              />
              <div className="text-xs sm:text-sm text-muted-foreground">
                {t("transcription-hint")}
              </div>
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
            disabled={!canSave || saving}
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
