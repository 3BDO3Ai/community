"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slide } from "../task-preview-context"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useTranslations, useLocale } from "next-intl"
import {
  CheckCircle2,
  XCircle,
  Flag,
  ArrowRight,
  X,
  ArrowLeft,
  Send
} from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import { toast } from "sonner"

type Props = {
  slide: Slide
  /** Optional: if parent wants to move to next slide */
  onContinue?: () => void
  /** Controlled mode — provided by course-content to sync with the Next button */
  controlledSelectedChoice?: number | null
  controlledShowResult?: boolean
  onSelectChoice?: (idx: number) => void
  onReset?: () => void
}

export default function QuestionSlide({
  slide,
  onContinue,
  controlledSelectedChoice,
  controlledShowResult,
  onSelectChoice,
  onReset,
}: Props) {
  const t = useTranslations("taskPreview.question-slide")
  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"

  const isControlled = onSelectChoice !== undefined

  const [localSelectedChoice, setLocalSelectedChoice] = React.useState<number | null>(null)
  const [localShowResult, setLocalShowResult] = React.useState(false)
  const [reportText, setReportText] = React.useState("")
  const [showReportPopover, setShowReportPopover] = React.useState(false)

  const selectedChoice = isControlled ? (controlledSelectedChoice ?? null) : localSelectedChoice
  const showResult = isControlled ? (controlledShowResult ?? false) : localShowResult

  const choices = slide.choices ?? []
  const correctChoice = slide.correct_choice ?? 0
  const isCorrect = selectedChoice === correctChoice
  const explanation = slide.explanation?.trim() ?? ""

  const handleChoiceClick = (index: number) => {
    if (showResult) return
    if (isControlled) {
      onSelectChoice!(index)
    } else {
      setLocalSelectedChoice(index)
      // standalone mode: still auto-show result immediately
      setLocalShowResult(true)
    }
  }

  const handleReset = () => {
    if (isControlled) {
      onReset?.()
    } else {
      setLocalSelectedChoice(null)
      setLocalShowResult(false)
    }
  }

  const handleContinue = () => {
    if (onContinue) return onContinue()
    handleReset()
  }

  const handleReportSubmit = () => {
    if (reportText.trim()) {
      toast.success(t("report-submitted"))
      setReportText("")
      setShowReportPopover(false)
    }
  }

  return (
    <div dir={dir} className="flex flex-col h-full">
      {/* Question title */}
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-[36px] font-semibold leading-[140%] text-secondary font-montserrat">
          {slide.question_title || slide.title}
        </h2>
      </div>

      {/* Choices */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {choices.map((choice, idx) => {
          const isSelected = selectedChoice === idx
          const isCorrectChoice = idx === correctChoice
          const showCorrectHighlight = showResult && isCorrectChoice
          const showIncorrectHighlight =
            showResult && isSelected && !isCorrectChoice

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleChoiceClick(idx)}
              disabled={showResult}
              className={cn(
                "relative flex flex-col rounded-xl overflow-hidden",
                "bg-white border border-slate-200 shadow-sm",
                "transition-all duration-200",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                !showResult &&
                  isSelected &&
                  "border-primary border-2 ring-2 ring-primary/20 shadow-md",
                !showResult &&
                  !isSelected &&
                  "hover:shadow-md hover:border-primary/30",
                showCorrectHighlight &&
                  "border-2 border-green-500 bg-green-50 shadow-md",
                showIncorrectHighlight &&
                  "border-2 border-red-500 bg-red-50 shadow-md",
                showResult && !isSelected && !isCorrectChoice && "opacity-50",
                showResult && "cursor-default"
              )}
            >
              {choice.image && (
                <div className="relative h-[140px] sm:h-[160px] md:h-[220px] bg-slate-50 w-full">
                  <Image
                    src={choice.image}
                    alt={choice.text || `Choice ${idx + 1}`}
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                </div>
              )}

              <div className="p-3 bg-slate-50 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-black font-montserrat">
                    {choice.text || `Choice ${idx + 1}`}
                  </span>

                  {showResult && isCorrectChoice && (
                    <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                  )}
                  {showResult && isSelected && !isCorrectChoice && (
                    <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                  )}
                </div>
              </div>

              {!showResult && isSelected && (
                <div className="absolute top-2 end-2 h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center shadow-md">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              )}
            </button>
          )
        })}
      </div>

      <div className="flex-1" />
      <div>
        {showResult && (
          <div
            className={cn(
              "rounded-2xl overflow-hidden",
              isCorrect ? "bg-emerald-100/60" : "bg-red-100/60"
            )}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 px-4 sm:px-6 py-4 sm:py-5">
              <div className="min-w-0">
                <div
                  className={cn(
                    "text-2xl sm:text-3xl md:text-4xl font-extrabold leading-none",
                    isCorrect ? "text-emerald-600" : "text-red-500"
                  )}
                >
                  {isCorrect ? t("correct") : t("incorrect")}
                </div>

                {/* Report Popover */}
                <Popover open={showReportPopover} onOpenChange={setShowReportPopover}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "mt-2 inline-flex items-center gap-2 text-sm font-medium",
                        isCorrect ? "text-emerald-600" : "text-red-500",
                        "hover:opacity-90"
                      )}
                    >
                      <Flag className="h-4 w-4" />
                      {t("report")}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    side="bottom"
                    align="start"
                    sideOffset={8}
                    className={cn(
                      "w-[300px] p-4",
                      "rounded-lg bg-white",
                      "border border-black/10",
                      "shadow-lg z-50"
                    )}
                  >
                    <div dir={dir} className="space-y-3">
                      <textarea
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                        placeholder={t("report-placeholder")}
                        className={cn(
                          "w-full h-24 p-2 text-sm",
                          "border border-gray-200 rounded-md",
                          "resize-none focus:outline-none focus:ring-2 focus:ring-primary/20",
                          "focus:border-primary/30"
                        )}
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setReportText("")
                            setShowReportPopover(false)
                          }}
                          className="text-xs"
                        >
                          {t("cancel")}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleReportSubmit}
                          disabled={!reportText.trim()}
                          className="text-xs"
                        >
                          <Send className="h-3 w-3 mr-1" />
                          {t("submit")}
                        </Button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex items-center gap-2 sm:gap-4 shrink-0 w-full sm:w-auto">
                {!isCorrect && !!explanation && (
                  <Popover>
                    <PopoverTrigger
                      className={cn(
                        "h-10 sm:h-12 px-6 sm:px-12 rounded-md",
                        "bg-white text-slate-900",
                        "border border-slate-200",
                        "hover:bg-slate-50",
                        "font-medium text-sm sm:text-base"
                      )}
                    >
                      {t("why")}
                    </PopoverTrigger>

                    <PopoverContent
                      side="bottom"
                      align={dir === "rtl" ? "start" : "end"}
                      sideOffset={16}
                      arrowPadding={20}
                      className={cn(
                        "w-[min(92vw,950px)] min-h-[294px] p-0",
                        "rounded-[16px] bg-white",
                        "border border-black/10",
                        "shadow-[0_18px_40px_rgba(0,0,0,0.18)] max-h-[400px] overflow-auto"
                      )}
                    >
                      <PopoverPrimitive.Arrow
                        className="fill-white"
                        width={24}
                        height={12}
                      />
                      <div dir={dir} className="flex flex-col gap-4 p-6">
                        {/* header */}
                        <div className="flex items-center justify-between">
                          <div className="text-[24px] font-semibold leading-[1.5] text-[#0D0D0D] font-montserrat">
                            {t("right-answer")}
                          </div>

                          <PopoverPrimitive.Close
                            className={cn(
                              "grid h-[48px] w-[48px] place-items-center rounded-full shrink-0",
                              "border-[0.6px] border-[#999] bg-white",
                              "hover:bg-slate-50"
                            )}
                            aria-label={t("close")}
                          >
                            <X className="h-6 w-6" />
                          </PopoverPrimitive.Close>
                        </div>

                        {/* content */}
                        <div className="text-[24px] font-normal leading-[1.5] text-[#4D4D4D] font-montserrat whitespace-pre-wrap">
                          {explanation}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                )}

                {/* Retry button (only shown when incorrect) */}
                {!isCorrect && (
                  <Button
                    type="button"
                    onClick={handleReset}
                    className={cn(
                      "h-10 sm:h-12 px-6 sm:px-10 rounded-md text-white font-semibold text-sm sm:text-base",
                      "transition-all duration-150",
                      "active:translate-y-[2px] active:shadow-none",
                      "flex-1 sm:flex-none",
                      "bg-[#FF3838] hover:bg-[#F23333] shadow-[0_4px_0_0_#CC0000]"
                    )}
                  >
                    {t("retry")}
                    {dir === "rtl" ? (
                      <ArrowLeft className="ms-2 h-4 w-4 sm:h-5 sm:w-5" />
                    ) : (
                      <ArrowRight className="ms-2 h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
