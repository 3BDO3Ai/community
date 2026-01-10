"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"

export type TextSlideTemplate = "image_1" | "image_2" | "image_3"

type CardDef = {
  template: TextSlideTemplate
  title: string
  sub: string
  icon: string
}

const CARDS: CardDef[] = [
  {
    template: "image_3",
    title: "Text Slide - 3\nImages",
    sub: "Question + Subtitle + 3\nimages in a row",
    icon: "🖼️🖼️🖼️"
  },
  {
    template: "image_2",
    title: "Text Slide - 2\nImages",
    sub: "Question + Subtitle + 2\nimages side by side",
    icon: "🖼️🖼️"
  },
  {
    template: "image_1",
    title: "Text Slide - 1\nImage",
    sub: "Question + Subtitle on\nleft, 1 image on right",
    icon: "📝🖼️"
  }
]

export default function TextSlideTypeModal({
  open,
  onOpenChange,
  onSelect
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSelect: (t: TextSlideTemplate) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "p-0 overflow-hidden bg-white",
          "w-[95vw] !max-w-[95vw] sm:!max-w-[95vw] lg:!max-w-[1100px]",
          "h-[70vh] flex flex-col gap-0"
        )}
      >
        <DialogHeader className="px-10 py-8 border-b border-base-gray">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="text-4xl font-semibold">
              Select Text Slide Type
            </DialogTitle>

            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-14 w-24 rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {CARDS.map((c) => (
              <button
                key={c.template}
                type="button"
                onClick={() => onSelect(c.template)}
                className={cn(
                  "rounded-3xl border-4 border-[#E5E5E5] bg-white",
                  "px-8 py-10 text-center",
                  "hover:border-secondary transition-colors"
                )}
              >
                <div className="text-5xl mb-8">{c.icon}</div>

                <div className="text-3xl font-semibold whitespace-pre-line">
                  {c.title}
                </div>

                <div className="mt-6 text-xl text-muted-foreground whitespace-pre-line">
                  {c.sub}
                </div>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
