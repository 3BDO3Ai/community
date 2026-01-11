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
import { useLocale, useTranslations } from "next-intl"

export type TextSlideTemplate = "image_1" | "image_2" | "image_3"

type CardDef = {
  template: TextSlideTemplate
  titleKey: string
  subKey: string
  icon: string
}

const CARDS: CardDef[] = [
  {
    template: "image_3",
    titleKey: "text-slide-3-images-title",
    subKey: "text-slide-3-images-sub",
    icon: "🖼️🖼️🖼️"
  },
  {
    template: "image_2",
    titleKey: "text-slide-2-images-title",
    subKey: "text-slide-2-images-sub",
    icon: "🖼️🖼️"
  },
  {
    template: "image_1",
    titleKey: "text-slide-1-image-title",
    subKey: "text-slide-1-image-sub",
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
  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.text-slide-type-modal")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir={dir}
        className={cn(
          "p-0 overflow-hidden bg-white",
          "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw]",
          "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[1100px]",
          "h-auto max-h-[90vh] sm:max-h-[85vh] md:max-h-[80vh] lg:max-h-[70vh]",
          "flex flex-col gap-0"
        )}
      >
        <DialogHeader className="px-4 sm:px-6 md:px-10 py-4 sm:py-6 md:py-8 border-b border-base-gray">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <DialogTitle className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold">
              {t("select-text-slide-type")}
            </DialogTitle>

            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-10 w-10 sm:h-12 sm:w-16 md:h-14 md:w-24 rounded-lg sm:rounded-xl bg-orange-500 hover:bg-orange-600 text-white shrink-0"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:gap-8 md:grid-cols-3">
            {CARDS.map((c) => (
              <button
                key={c.template}
                type="button"
                onClick={() => onSelect(c.template)}
                className={cn(
                  "rounded-2xl sm:rounded-3xl border-2 sm:border-4 border-[#E5E5E5] bg-white",
                  "px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 text-center",
                  "hover:border-secondary transition-colors",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/50"
                )}
              >
                <div className="text-3xl sm:text-4xl md:text-5xl mb-4 sm:mb-6 md:mb-8">
                  {c.icon}
                </div>

                <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold whitespace-pre-line">
                  {t(c.titleKey)}
                </div>

                <div className="mt-3 sm:mt-4 md:mt-6 text-sm sm:text-base md:text-lg lg:text-xl text-muted-foreground whitespace-pre-line">
                  {t(c.subKey)}
                </div>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
