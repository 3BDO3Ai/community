"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slide } from "../task-preview-context"
import Image from "next/image"

type Props = {
  slide: Slide
}

export default function ImageSlide({ slide }: Props) {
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
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3"

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-secondary">
          {slide.title}
        </h2>
      </div>

      <div className={cn("grid gap-6 flex-1", gridClass)}>
        {images.map((img, idx) => {
          const single = images.length === 1

          return (
            <div
              key={idx}
              className={cn(
                "flex flex-col rounded-2xl overflow-hidden",
                "bg-white border border-slate-200 shadow-sm",
                single && "mx-auto w-full max-w-[420px] sm:max-w-[360px]"
              )}
            >
              <div
                className={cn(
                  "relative bg-slate-100",
                  single ? "aspect-[16/10]" : "aspect-4/3"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.description || `Image ${idx + 1}`}
                  fill
                  className={cn("object-contain", single ? "p-3" : "p-4")}
                  unoptimized
                />
              </div>

              {img.description && (
                <div className="p-4 bg-slate-50 border-t border-slate-100">
                  <p className="text-sm text-slate-600 text-center">
                    {img.description}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
