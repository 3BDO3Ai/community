"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slide } from "../task-preview-context"
import { Play } from "lucide-react"

type Props = {
  slide: Slide
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
    /youtube\.com\/v\/([^&\s?]+)/
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}`
    }
  }

  if (url.includes("youtube.com/embed/")) {
    return url
  }

  return null
}

export default function VideoSlide({ slide }: Props) {
  const [isPlaying, setIsPlaying] = React.useState(false)
  const embedUrl = getYouTubeEmbedUrl(slide.video_url ?? "")

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-[36px] font-semibold leading-[140%] text-secondary font-montserrat">
          {slide.title}
        </h2>
      </div>

      <div
        className={cn(
          "relative flex-1 min-h-[300px] md:min-h-[500px] rounded-2xl overflow-hidden",
          "bg-slate-900 shadow-lg"
        )}
      >
        {embedUrl && isPlaying ? (
          <iframe
            src={`${embedUrl}?autoplay=1`}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            className="absolute inset-0 w-full h-full flex items-center justify-center group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />

            <div
              className={cn(
                "relative z-10",
                "h-24 w-24 rounded-full",
                "bg-white/95 backdrop-blur-sm",
                "shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)]",
                "flex items-center justify-center",
                "ring-4 ring-white/20",
                "transition-transform duration-300",
                "group-hover:scale-110"
              )}
            >
              <Play className="h-10 w-10 text-primary ml-1" />
            </div>

            <div className="absolute z-10 h-24 w-24 rounded-full bg-white/20 animate-ping" />

            {!embedUrl && (
              <div className="absolute bottom-4 left-4 right-4 text-center">
                <span className="px-4 py-2 rounded-lg bg-black/50 text-white text-sm">
                  {slide.video_url || "No video URL provided"}
                </span>
              </div>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
