"use client"

import * as React from "react"
import { Images, MoveLeft, MoveRight, X } from "lucide-react"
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
}

const CARDS: CardDef[] = [
  {
    template: "image_1",
    titleKey: "text-slide-1-image-title",
    subKey: "text-slide-1-image-sub"
  },
  {
    template: "image_2",
    titleKey: "text-slide-2-images-title",
    subKey: "text-slide-2-images-sub"
  },
  {
    template: "image_3",
    titleKey: "text-slide-3-images-title",
    subKey: "text-slide-3-images-sub"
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
          "task-details-modal",
          "p-0 overflow-hidden bg-white",
          "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw]",
          "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[1100px]",
          "h-auto max-h-[90vh] sm:max-h-[85vh] md:max-h-[80vh] lg:max-h-[70vh]",
          "flex flex-col gap-0"
        )}
      >
        <DialogHeader className="px-4 sm:px-6 md:px-10 py-4 sm:py-6 md:py-8 border-b border-base-gray">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <DialogTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-lg font-semibold min-w-0">
              <Images className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span className="truncate">{t("select-text-slide-type")}</span>
            </DialogTitle>

            <Button
              type="button"
              variant="ghost"
              className="h-8 w-8 sm:h-9 sm:w-10 rounded-md bg-base-gray shrink-0"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div
          className={cn(
            "flex-1 overflow-y-auto p-4 sm:p-6 md:p-10",
            "bg-[radial-gradient(900px_circle_at_20%_10%,color-mix(in_srgb,var(--primary)_10%,transparent),transparent_60%),radial-gradient(900px_circle_at_85%_90%,color-mix(in_srgb,var(--secondary)_12%,transparent),transparent_55%)]"
          )}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {CARDS.map((c, idx) => (
              <button
                key={c.template}
                type="button"
                onClick={() => onSelect(c.template)}
                className={cn(
                  "group relative flex flex-col cursor-pointer",
                  "rounded-2xl overflow-hidden",
                  "bg-white border border-black/[0.08]",
                  "shadow-[0_1px_3px_rgba(0,0,0,0.05),0_4px_12px_rgba(0,0,0,0.04)]",
                  "transition-all duration-300 ease-out",
                  "hover:shadow-[0_8px_30px_rgba(0,0,0,0.08),0_2px_8px_rgba(0,0,0,0.04)]",
                  "hover:-translate-y-1 hover:border-[var(--primary)]/20",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/30 focus-visible:ring-offset-2",
                  "active:scale-[0.98]"
                )}
                style={{ animationDelay: `${idx * 75}ms` }}
              >
                <div className="relative p-4 sm:p-5 bg-gradient-to-br from-slate-50 to-slate-100/80">
                  <div
                    className={cn(
                      "relative aspect-[16/10] rounded-lg overflow-hidden",
                      "bg-white border border-black/[0.06]",
                      "shadow-sm"
                    )}
                  >
                    {c.template === "image_3" && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div
                          className={cn(
                            "absolute w-12 h-14 sm:w-14 sm:h-16 rounded-lg",
                            "bg-gradient-to-br from-slate-200 to-slate-300",
                            "border border-white shadow-md",
                            "flex items-center justify-center",
                            "transition-all duration-500 ease-out",
                            "group-hover:from-[var(--primary)]/20 group-hover:to-[var(--secondary)]/25",
                            "-rotate-6 translate-y-0.5 z-[1]",
                            "group-hover:-translate-x-12 group-hover:-rotate-3 sm:group-hover:-translate-x-14"
                          )}
                        >
                          <Images className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-[var(--primary)]/70 transition-colors" />
                        </div>
                        <div
                          className={cn(
                            "absolute w-12 h-14 sm:w-14 sm:h-16 rounded-lg",
                            "bg-gradient-to-br from-slate-200 to-slate-300",
                            "border border-white shadow-md",
                            "flex items-center justify-center",
                            "transition-all duration-500 ease-out",
                            "group-hover:from-[var(--primary)]/20 group-hover:to-[var(--secondary)]/25",
                            "z-[3]",
                            "group-hover:rotate-0"
                          )}
                        >
                          <Images className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-[var(--primary)]/70 transition-colors" />
                        </div>
                        <div
                          className={cn(
                            "absolute w-12 h-14 sm:w-14 sm:h-16 rounded-lg",
                            "bg-gradient-to-br from-slate-200 to-slate-300",
                            "border border-white shadow-md",
                            "flex items-center justify-center",
                            "transition-all duration-500 ease-out",
                            "group-hover:from-[var(--primary)]/20 group-hover:to-[var(--secondary)]/25",
                            "rotate-6 translate-y-0.5 z-[1]",
                            "group-hover:translate-x-12 group-hover:rotate-3 sm:group-hover:translate-x-14"
                          )}
                        >
                          <Images className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-[var(--primary)]/70 transition-colors" />
                        </div>
                      </div>
                    )}

                    {c.template === "image_2" && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div
                          className={cn(
                            "absolute w-14 h-16 sm:w-16 sm:h-[4.5rem] rounded-lg",
                            "bg-gradient-to-br from-slate-200 to-slate-300",
                            "border border-white shadow-md",
                            "flex items-center justify-center",
                            "transition-all duration-500 ease-out",
                            "group-hover:from-[var(--primary)]/20 group-hover:to-[var(--secondary)]/25",
                            "-rotate-[4deg] z-[2]",
                            "group-hover:-translate-x-8 group-hover:-rotate-2 sm:group-hover:-translate-x-10"
                          )}
                        >
                          <Images className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover:text-[var(--primary)]/70 transition-colors" />
                        </div>
                        <div
                          className={cn(
                            "absolute w-14 h-16 sm:w-16 sm:h-[4.5rem] rounded-lg",
                            "bg-gradient-to-br from-slate-200 to-slate-300",
                            "border border-white shadow-md",
                            "flex items-center justify-center",
                            "transition-all duration-500 ease-out",
                            "group-hover:from-[var(--primary)]/20 group-hover:to-[var(--secondary)]/25",
                            "rotate-[4deg] translate-y-0.5 z-[1]",
                            "group-hover:translate-x-8 group-hover:rotate-2 sm:group-hover:translate-x-10"
                          )}
                        >
                          <Images className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover:text-[var(--primary)]/70 transition-colors" />
                        </div>
                      </div>
                    )}

                    {c.template === "image_1" && (
                      <div className="absolute inset-2 flex items-center justify-center overflow-hidden">
                        <div
                          className={cn(
                            "absolute left-2 flex flex-col gap-1.5 py-1",
                            "opacity-0 -translate-x-4",
                            "transition-all duration-500 ease-out",
                            "group-hover:opacity-100 group-hover:translate-x-0"
                          )}
                        >
                          <div className="h-2.5 w-16 sm:w-20 rounded bg-slate-200 group-hover:bg-[var(--primary)]/20 transition-colors delay-100" />
                          <div className="h-1.5 w-14 sm:w-16 rounded bg-slate-200/70" />
                          <div className="h-1.5 w-12 sm:w-14 rounded bg-slate-200/70" />
                          <div className="h-1.5 w-10 sm:w-12 rounded bg-slate-200/70" />
                        </div>

                        <div
                          className={cn(
                            "w-14 h-16 sm:w-16 sm:h-[4.5rem] rounded-lg",
                            "bg-gradient-to-br from-slate-200 to-slate-300",
                            "border border-white shadow-md",
                            "flex items-center justify-center",
                            "transition-all duration-500 ease-out",
                            "group-hover:from-[var(--primary)]/20 group-hover:to-[var(--secondary)]/25",
                            "group-hover:translate-x-10 sm:group-hover:translate-x-12"
                          )}
                        >
                          <Images className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover:text-[var(--primary)]/70 transition-colors" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className={cn(
                      "absolute top-2 right-2 sm:top-3 sm:right-3",
                      "px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium",
                      "bg-white/90 backdrop-blur border border-black/[0.06]",
                      "text-slate-500 group-hover:text-[var(--primary)] group-hover:border-[var(--primary)]/20",
                      "transition-colors"
                    )}
                  >
                    {c.template === "image_3" && "3 images"}
                    {c.template === "image_2" && "2 images"}
                    {c.template === "image_1" && "Text + Image"}
                  </div>
                </div>

                <div className="flex-1 p-4 sm:p-5 flex flex-col">
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-tight">
                    {t(c.titleKey)}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2">
                    {t(c.subKey)}
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400 group-hover:text-[var(--primary)] transition-colors">
                      {t("tap-to-select")}
                    </span>
                    <div
                      className={cn(
                        "rounded-full grid place-items-center",
                        "bg-slate-100 group-hover:bg-[var(--primary)]",
                        "transition-all duration-300 p-2"
                      )}
                    >
                      <span
                        className={cn(
                          "text-slate-400 group-hover:text-white text-sm",
                          "transition-all duration-300",
                          "group-hover:translate-x-0.5"
                        )}
                      >
                        {locale === "ar" ? (
                          <MoveLeft size={20} />
                        ) : (
                          <MoveRight size={20} />
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
