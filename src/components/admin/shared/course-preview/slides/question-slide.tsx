"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slide } from "../task-preview-context"
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useTranslations } from "next-intl"

type Props = {
  slide: Slide
}

export default function QuestionSlide({ slide }: Props) {
  const [selectedChoice, setSelectedChoice] = React.useState<number | null>(
    null
  )
  const [showResult, setShowResult] = React.useState(false)

  const choices = slide.choices ?? []
  const correctChoice = slide.correct_choice ?? 0

  const handleChoiceClick = (index: number) => {
    if (showResult) return
    setSelectedChoice(index)
  }

  const handleSubmit = () => {
    if (selectedChoice === null) return
    setShowResult(true)
  }

  const handleReset = () => {
    setSelectedChoice(null)
    setShowResult(false)
  }

  const isCorrect = selectedChoice === correctChoice
  const t = useTranslations("taskPreview.question-slide")
  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <HelpCircle className="h-5 w-5 text-primary" />
          </div>
          <span className="text-sm font-medium text-primary">
            {t("question")}
          </span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
          {slide.question_title || slide.title}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
                "relative flex flex-col rounded-2xl overflow-hidden",
                "border-2 transition-all duration-200",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                !showResult &&
                  isSelected &&
                  "border-primary ring-2 ring-primary/20",
                !showResult &&
                  !isSelected &&
                  "border-slate-200 hover:border-slate-300",
                showCorrectHighlight && "border-green-500 bg-green-50",
                showIncorrectHighlight && "border-red-500 bg-red-50",
                showResult &&
                  !isSelected &&
                  !isCorrectChoice &&
                  "border-slate-200 opacity-50",
                showResult && "cursor-default"
              )}
            >
              {choice.image && (
                <div className="relative aspect-square bg-slate-100">
                  <Image
                    src={choice.image}
                    alt={choice.text || `Choice ${idx + 1}`}
                    fill
                    className="object-contain p-4"
                    unoptimized
                  />
                </div>
              )}

              <div className="p-4 bg-white border-t border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-700">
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
                <div className="absolute top-3 right-3 h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              )}
            </button>
          )
        })}
      </div>

      {showResult && (
        <div
          className={cn(
            "rounded-xl p-4 mb-4",
            isCorrect
              ? "bg-green-50 border border-green-200"
              : "bg-red-50 border border-red-200"
          )}
        >
          <div className="flex items-center gap-2 mb-2">
            {isCorrect ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="font-semibold text-green-700">
                  {t("correct")}
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-red-600" />
                <span className="font-semibold text-red-700">
                  {t("incorrect")}
                </span>
              </>
            )}
          </div>
          {slide.explanation && (
            <p className="text-sm text-slate-600">{slide.explanation}</p>
          )}
        </div>
      )}

      <div className="flex items-center gap-3 mt-auto">
        {!showResult ? (
          <Button
            onClick={handleSubmit}
            disabled={selectedChoice === null}
            className={cn(
              "px-8 h-12 rounded-xl",
              "bg-primary hover:bg-primary/90",
              "text-white font-semibold"
            )}
          >
            {t("submit-answer")}
          </Button>
        ) : (
          <Button
            onClick={handleReset}
            variant="outline"
            className="px-8 h-12 rounded-xl font-semibold"
          >
            {t("try-again")}
          </Button>
        )}
      </div>
    </div>
  )
}
