"use client"

import * as React from "react"
import { X, Trash2, Clapperboard } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import Spinner from "@/components/ui/Spinner-1"
import { toast } from "sonner"
import type { ApiSlide } from "./text-slide-editor-modal"
import { useLocale, useTranslations } from "next-intl"
import RichTextEditor from "@/components/ui/rich-text-editor"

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
  console.log({ subtitle, title })

  React.useEffect(() => {
    if (!open) return

    setTitle(String(initial?.title ?? ""))
    setVideoUrl(String((initial as any)?.video_url ?? ""))

    setSubtitle(
      String((initial as any)?.subtitle ?? (initial as any)?.description ?? "")
    )

    setTranscription(
      String(
        (initial as any)?.transcription ??
          (initial as any)?.video_transcription ??
          ""
      )
    )
  }, [open, initial])

  // const canSave =
  //   title.trim().length > 0 &&
  //   isValidUrl(videoUrl.trim()) &&
  //   subtitle.trim().length > 0

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error(t("title-required"))
      return
    }
    if (!isValidUrl(videoUrl.trim())) {
      toast.error(t("youtube-url-required"))
      return
    }
    if (!subtitle.trim()) {
      toast.error(t("subtitle-required"))
      return
    }
    // if (!transcription.trim()) {
    //   toast.error(t("transcription-required"))
    //   return
    // }

    try {
      setSaving(true)

      const slide: ApiSlide = {
        id: initial?.id,
        title: title.trim(),
        slide_type: "video_1",
        video_url: videoUrl.trim(),
        ...(subtitle.trim() ? { description: subtitle.trim() } : {}),
        ...(transcription.trim()
          ? { video_transcription: transcription.trim() }
          : {})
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
          "task-details-modal",
          "p-0 overflow-hidden bg-white",
          "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw]",
          "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[1100px]",
          "h-[95vh] sm:h-[90vh] flex flex-col gap-0"
        )}
      >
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
                <Clapperboard className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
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
          className="flex-1 pt-4 overflow-y-auto px-4 sm:px-6 md:px-10 pb-6 sm:pb-8 md:pb-10 bg-[radial-gradient(900px_circle_at_20%_10%,color-mix(in_srgb,var(--primary)_10%,transparent),transparent_60%),radial-gradient(900px_circle_at_85%_90%,color-mix(in_srgb,var(--secondary)_12%,transparent),transparent_55%)]
        "
        >
          <div className="space-y-4 sm:space-y-6">
            {/* Title */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">
                {t("title")} *
              </div>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("title-placeholder")}
                className="h-10 sm:h-12 md:h-14 text-sm sm:text-base md:text-lg"
              />
            </div>

            {/* YouTube URL */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">
                {t("youtube-url")} *
              </div>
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
              <div className="text-base sm:text-lg md:text-xl font-medium">
                {t("description")} *
              </div>
              {/* <textarea
                className={cn(
                  "w-full rounded-lg sm:rounded-xl border border-base-gray bg-white px-3 sm:px-4 md:px-5 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={3}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder={t("subtitle-placeholder")}
              /> */}
              <RichTextEditor
                initialHtml={subtitle}
                onHtmlChange={(html) => setSubtitle(html)}
                placeholder={t("description-placeholder")}
                dir={dir}
              />
            </div>

            {/* Transcription */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="text-base sm:text-lg md:text-xl font-medium">
                {t("transcription")}
              </div>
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
              {/* <div className="text-xs sm:text-sm text-muted-foreground">
                {t("transcription-hint")}
              </div> */}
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
            // disabled={!canSave || saving}
          >
            {saving && <Spinner className="h-4 w-4 sm:h-5 sm:w-5 me-2" />}
            {t("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
