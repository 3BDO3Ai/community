"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slide } from "../task-preview-context"
import { AlertCircle, Loader2 } from "lucide-react"

type Props = {
  slide: Slide
}

function getAbsoluteVideoUrl(url: string): string {
  if (!url) return ""
  
  // If URL is already absolute, return as is
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url
  }
  
  // If URL is relative, prepend the base domain
  const baseUrl = "https://admin.delveng.com"
  return `${baseUrl}${url.startsWith("/") ? url : `/${url}`}`
}

export default function VideoSlide({ slide }: Props) {
  const [isLoading, setIsLoading] = React.useState(true)
  const [hasError, setHasError] = React.useState(false)

  const handleLoadStart = () => {
    setIsLoading(true)
    setHasError(false)
  }

  const handleLoadedData = () => {
    setIsLoading(false)
    setHasError(false)
  }

  const handleError = () => {
    setIsLoading(false)
    setHasError(true)
  }

  const videoUrl = getAbsoluteVideoUrl(slide.video_url ?? "")

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-[36px] font-semibold leading-[140%] text-secondary font-montserrat">
          {slide.title}
        </h2>
      </div>

      <div
        className={cn(
          "relative w-full max-w-7xl mx-auto rounded-2xl overflow-hidden",
          "bg-slate-900 shadow-lg",
          "aspect-video"
        )}
      >
        {/* Loading State */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 text-white animate-spin" />
              <span className="text-white/80 text-sm">Loading video...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
            <div className="flex flex-col items-center gap-4 px-4 text-center">
              <AlertCircle className="h-12 w-12 text-red-400" />
              <div className="space-y-2">
                <p className="text-white font-medium">Failed to load video</p>
                <p className="text-white/60 text-sm">
                  Please check the video URL or try again later
                </p>
                {videoUrl && (
                  <p className="text-white/40 text-xs break-all mt-2">
                    {videoUrl}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Video Player */}
        {videoUrl ? (
          <video
            controls
            controlsList="nodownload"
            className="absolute inset-0 w-full h-full rounded-2xl object-contain bg-black"
            onLoadStart={handleLoadStart}
            onLoadedData={handleLoadedData}
            onError={handleError}
            preload="metadata"
          >
            <source src={videoUrl} type="video/mp4" />
            <source src={videoUrl} type="video/webm" />
            <source src={videoUrl} type="video/mov" />
            Your browser does not support the video tag.
          </video>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
              <p className="text-white/80">No video URL provided</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
