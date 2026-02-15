"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slide } from "../task-preview-context"
import Image from "next/image"
import { X, ZoomIn } from "lucide-react"

type Props = {
  slide: Slide
}

export default function ImageSlide({ slide }: Props) {
  const [lightboxImage, setLightboxImage] = React.useState<{
    url: string
    description: string
  } | null>(null)

  const images = React.useMemo(() => {
    const list: { url: string; description: string }[] = []

    if (slide.image_1) {
      list.push({
        url: slide.image_1,
        description: slide.image_1_description ?? ""
      })
    }
    if (slide.image_2) {
      list.push({
        url: slide.image_2,
        description: slide.image_2_description ?? ""
      })
    }
    if (slide.image_3) {
      list.push({
        url: slide.image_3,
        description: slide.image_3_description ?? ""
      })
    }

    return list
  }, [slide])

  const gridClass =
    images.length === 1
      ? "grid-cols-1"
      : images.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3"

  // Close lightbox on escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null)
    }
    if (lightboxImage) {
      document.addEventListener("keydown", handleEscape)
      document.body.style.overflow = "hidden"
    }
    return () => {
      document.removeEventListener("keydown", handleEscape)
      document.body.style.overflow = ""
    }
  }, [lightboxImage])

  return (
    <>
      <div className="flex flex-col h-full">
        <div className="mb-4">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-[36px] font-semibold leading-[140%] text-secondary font-montserrat">
            {slide.title}
          </h2>
        </div>

        <div className={cn("grid gap-4", gridClass)}>
          {images.map((img, idx) => {
            const single = images.length === 1

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxImage(img)}
                className={cn(
                  "group flex flex-col rounded-xl overflow-hidden",
                  "bg-white border border-slate-200 shadow-sm",
                  "hover:shadow-md hover:border-primary/30 transition-all duration-200",
                  "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                  single && "w-full max-w-[500px] mx-auto"
                )}
              >
                <div
                  className={cn(
                    "relative bg-slate-50 w-full",
                    single ? "h-[250px] sm:h-[300px]" : "h-[140px] sm:h-[160px]"
                  )}
                >
                  <Image
                    src={img.url}
                    alt={img.description || `Image ${idx + 1}`}
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                        <ZoomIn className="h-5 w-5 text-slate-700" />
                      </div>
                    </div>
                  </div>
                </div>

                {img.description && (
                  <div className="p-3 bg-slate-50 border-t border-slate-100">
                    <p className="text-base sm:text-lg md:text-xl font-semibold leading-[160%] text-black text-center font-montserrat line-clamp-2">
                      {img.description}
                    </p>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setLightboxImage(null)}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-3 right-3 sm:top-5 sm:right-5 z-20 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/25 transition-all duration-200 group"
            aria-label="Close"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6 text-white group-hover:scale-110 transition-transform" />
          </button>

          {/* Image container - full screen */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-3 sm:p-6 md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Main image */}
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="relative w-full h-full max-w-[95vw] sm:max-w-[90vw] max-h-[80vh] sm:max-h-[85vh]">
                <Image
                  src={lightboxImage.url}
                  alt={lightboxImage.description || "Image"}
                  fill
                  className="object-contain"
                  sizes="95vw"
                  unoptimized
                  priority
                />
              </div>
            </div>

            {/* Description */}
            {lightboxImage.description && (
              <div className="absolute bottom-3 sm:bottom-6 left-3 right-3 sm:left-6 sm:right-6 flex justify-center">
                <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-black/60 backdrop-blur-md rounded-xl max-w-[95vw] sm:max-w-2xl">
                  <p className="text-sm sm:text-base md:text-lg font-semibold text-white text-center font-montserrat leading-relaxed">
                    {lightboxImage.description}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Click anywhere hint - only on desktop */}
          <div className="hidden sm:block absolute bottom-3 left-1/2 -translate-x-1/2 text-white/40 text-xs">
            Click anywhere to close
          </div>
        </div>
      )}
    </>
  )
}
