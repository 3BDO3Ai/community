"use client"

import * as React from "react"
import { useTranslations } from "next-intl"
import { Target, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Slide } from "../task-preview-context"

type Props = {
  slide: Slide
}

export default function GoalsSlide({ slide }: Props) {
  const t = useTranslations("taskPreview")
  const goals = slide.goals ?? []

  return (
    <div className="h-full flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/30 mb-4">
            <Target className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-[36px] font-semibold leading-[140%] text-[#212529] font-montserrat mb-2">
            {t("learningGoals")}
          </h2>
          {/* <p className="text-base sm:text-lg md:text-xl lg:text-[32px] font-semibold leading-[160%] text-[#FF7F24] font-montserrat">
            {t("goalsDescription")}
          </p> */}
        </div>

        <div className="space-y-4">
          {goals.map((goal, idx) => (
            <div
              key={idx}
              className={cn(
                "group flex items-start gap-4 p-5 rounded-2xl",
                "bg-gradient-to-r from-white to-primary/5",
                "border-2 border-primary/20",
                "shadow-[0_4px_0_0_rgba(255,175,36,0.15)]",
                "hover:border-primary/50 hover:shadow-[0_4px_0_0_rgba(255,175,36,0.3)]",
                "transition-all duration-300"
              )}
            >
              <div
                className={cn(
                  "flex-shrink-0 grid h-10 w-10 place-items-center rounded-xl",
                  "bg-primary",
                  "text-white font-bold text-lg",
                  "shadow-lg shadow-primary/25",
                  "group-hover:scale-110 transition-transform duration-300"
                )}
              >
                {idx + 1}
              </div>
              <div className="flex-1 pt-1">
                <p className="text-base md:text-lg text-slate-700 leading-relaxed font-medium">
                  {goal}
                </p>
              </div>
              <div className="flex-shrink-0 pt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-slate-400">{t("goalsHint")}</p>
        </div>
      </div>
    </div>
  )
}
