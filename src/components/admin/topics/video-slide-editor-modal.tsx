"use client"

import * as React from "react"
import { X, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import Spinner from "@/components/ui/Spinner-1"
import type { ApiSlide } from "./text-slide-editor-modal"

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
            {/* Title */}
            <div className="space-y-2">
              <div className="text-xl font-medium">Title</div>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Write title here"
                className="h-14 text-lg"
              />
            </div>

            {/* YouTube URL */}
            <div className="space-y-2">
              <div className="text-xl font-medium">YouTube Video URL *</div>
              <Input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="h-14 text-lg"
              />
              <div className="text-sm text-muted-foreground">
                Enter the full YouTube video URL
              </div>
            </div>

            {/* Subtitle */}
            <div className="space-y-2">
              <div className="text-xl font-medium">Subtitle</div>
              <textarea
                className={cn(
                  "w-full rounded-xl border border-base-gray bg-white px-5 py-4 text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={3}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Write subtitle here"
              />
            </div>

            {/* Transcription */}
            <div className="space-y-2">
              <div className="text-xl font-medium">Video Transcription</div>
              <textarea
                className={cn(
                  "w-full rounded-xl border border-base-gray bg-white px-5 py-4 text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={6}
                value={transcription}
                onChange={(e) => setTranscription(e.target.value)}
                placeholder="Enter video transcription here"
              />
              <div className="text-sm text-muted-foreground">
                Provide a text transcription of the video content
              </div>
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
            disabled={!canSave || saving}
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
