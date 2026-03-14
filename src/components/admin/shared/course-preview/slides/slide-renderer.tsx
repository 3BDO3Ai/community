"use client"

import * as React from "react"
import { Slide } from "../task-preview-context"
import ImageSlide from "./image-slide"
import VideoSlide from "./video-slide"
import QuestionSlide from "./question-slide"
import GoalsSlide from "./goals-slide"
import PracticeSlide from "./practice-slide"

type QuestionProps = {
  selectedChoice: number | null
  showResult: boolean
  onSelectChoice: (idx: number) => void
  onReset: () => void
}

type Props = {
  slide: Slide
  questionProps?: QuestionProps
}

const practiceSlideTypes = [
  "practice_case",
  "practice_inputs_1",
  "practice_inputs_2",
  "practice_inputs_3",
  "practice_task_1",
  "practice_answer_1",
  "practice_answer_2",
  "practice_answer_3"
]

export default function SlideRenderer({ slide, questionProps }: Props) {
  const slideType = slide.slide_type

  if (slideType === "goals") {
    return <GoalsSlide slide={slide} />
  }

  if (
    slideType === "image_1" ||
    slideType === "image_2" ||
    slideType === "image_3"
  ) {
    return <ImageSlide slide={slide} />
  }

  if (slideType === "video_1" || slideType === "video_2") {
    return <VideoSlide slide={slide} />
  }

  if (slideType === "question") {
    return (
      <QuestionSlide
        slide={slide}
        controlledSelectedChoice={questionProps?.selectedChoice ?? null}
        controlledShowResult={questionProps?.showResult ?? false}
        onSelectChoice={questionProps?.onSelectChoice}
        onReset={questionProps?.onReset}
      />
    )
  }

  if (practiceSlideTypes.includes(slideType)) {
    return <PracticeSlide slide={slide} />
  }

  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center text-slate-500">
        <p className="text-lg font-medium">Unknown slide type</p>
        <p className="text-sm">{slideType}</p>
      </div>
    </div>
  )
}
