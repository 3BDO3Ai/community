"use client"

import * as React from "react"

export type SlideChoice = {
  text: string | null
  image: string | null
}

export type SlideCategory = "video" | "reading" | "quiz"

export type Slide = {
  id?: number
  title?: string
  slide_type:
    | "image_1"
    | "image_2"
    | "image_3"
    | "video_1"
    | "video_2"
    | "question"
    | "goals"
    | "practice_case"
    | "practice_inputs_1"
    | "practice_inputs_2"
    | "practice_inputs_3"
    | "practice_task_1"
    | "practice_answer_1"
    | "practice_answer_2"
    | "practice_answer_3"
  goals?: string[]
  order?: number
  image_1?: string | null
  image_1_description?: string | null
  image_2?: string | null
  image_2_description?: string | null
  image_3?: string | null
  image_3_description?: string | null
  video_url?: string | null
  video_transcription?: string | null
  question_title?: string
  choices?: SlideChoice[] | null
  correct_choice?: number | null
  explanation?: string | null
  description?: string | null
  type?: string | null
  category?: SlideCategory
}

export type ApiMilestone = {
  id?: number
  title: string
  description: string
  study_time: number
  milestone_type: string
  order?: number
  slides?: Slide[]
  video_slides?: Slide[]
  reading_slides?: Slide[]
  quiz_slides?: Slide[]
}

export type Milestone = {
  id?: number
  title: string
  description: string
  study_time: number
  milestone_type: string
  order?: number
  slides: Slide[]
}

function normalizeMilestones(apiMilestones: ApiMilestone[]): Milestone[] {
  return apiMilestones.map((m) => {
    if (m.video_slides || m.reading_slides || m.quiz_slides) {
      const videoSlides = (m.video_slides ?? []).map((s) => ({
        ...s,
        category: "video" as SlideCategory
      }))
      const readingSlides = (m.reading_slides ?? []).map((s) => ({
        ...s,
        category: "reading" as SlideCategory
      }))
      const quizSlides = (m.quiz_slides ?? []).map((s) => ({
        ...s,
        category: "quiz" as SlideCategory
      }))
      return {
        id: m.id,
        title: m.title,
        description: m.description,
        study_time: m.study_time,
        milestone_type: m.milestone_type,
        order: m.order,
        slides: [...videoSlides, ...readingSlides, ...quizSlides]
      }
    }
    return {
      id: m.id,
      title: m.title,
      description: m.description,
      study_time: m.study_time,
      milestone_type: m.milestone_type,
      order: m.order,
      slides: m.slides ?? []
    }
  })
}

export type TaskPreviewData = {
  milestones: ApiMilestone[]
  goals?: string[]
  taskName?: string
  initialMilestoneId?: number | null
  studentStars?: number
}

type TaskPreviewContextValue = {
  data: TaskPreviewData | null
  setData: React.Dispatch<React.SetStateAction<TaskPreviewData | null>>
  milestones: Milestone[]
  currentMilestoneIndex: number
  currentSlideIndex: number
  setCurrentMilestone: (index: number) => void
  setCurrentSlide: (index: number) => void
  currentMilestone: Milestone | null
  currentSlide: Slide | null
  goToNextSlide: () => void
  goToPrevSlide: () => void
  canGoNext: boolean
  canGoPrev: boolean
  totalProgress: number
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
  isCompleted: boolean
  markCompleted: () => void
}

const TaskPreviewContext = React.createContext<TaskPreviewContextValue | null>(
  null
)

export function useTaskPreview() {
  const context = React.useContext(TaskPreviewContext)
  if (!context) {
    throw new Error("useTaskPreview must be used within TaskPreviewProvider")
  }
  return context
}

export function TaskPreviewProvider({
  children
}: {
  children: React.ReactNode
}) {
  const [data, setData] = React.useState<TaskPreviewData | null>(null)
  const [currentMilestoneIndex, setCurrentMilestoneIndex] = React.useState(0)
  const [currentSlideIndex, setCurrentSlideIndex] = React.useState(0)
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false)
  const [isCompleted, setIsCompleted] = React.useState(false)
  const hydratedMilestoneIdRef = React.useRef<number | null>(null)

  const markCompleted = React.useCallback(() => {
    setIsCompleted(true)
  }, [])

  const milestones = React.useMemo(() => {
    const originalMilestones = normalizeMilestones(data?.milestones ?? [])
    const goals = data?.goals ?? []

    if (goals.length > 0) {
      const goalsSlide: Slide = {
        id: -1,
        title: data?.taskName || "Goals",
        slide_type: "goals",
        goals: goals,
        order: 1
      }

      const goalsMilestone: Milestone = {
        id: -1,
        title: "Goals",
        description: "Learning objectives for this task",
        study_time: 60,
        milestone_type: "goals",
        order: 0,
        slides: [goalsSlide]
      }

      return [goalsMilestone, ...originalMilestones]
    }

    return originalMilestones
  }, [data])

  React.useEffect(() => {
    const targetMilestoneId = data?.initialMilestoneId
    if (!targetMilestoneId || milestones.length === 0) return
    if (hydratedMilestoneIdRef.current === targetMilestoneId) return

    const idx = milestones.findIndex((milestone) => milestone.id === targetMilestoneId)
    if (idx >= 0) {
      setCurrentMilestoneIndex(idx)
      setCurrentSlideIndex(0)
      hydratedMilestoneIdRef.current = targetMilestoneId
    }
  }, [data?.initialMilestoneId, milestones])

  const currentMilestone = milestones[currentMilestoneIndex] ?? null
  const currentSlide = currentMilestone?.slides?.[currentSlideIndex] ?? null

  const totalSlides = React.useMemo(() => {
    return milestones.reduce((acc, m) => acc + (m.slides?.length ?? 0), 0)
  }, [milestones])

  const currentSlideGlobalIndex = React.useMemo(() => {
    let index = 0
    for (let i = 0; i < currentMilestoneIndex; i++) {
      index += milestones[i]?.slides?.length ?? 0
    }
    return index + currentSlideIndex
  }, [milestones, currentMilestoneIndex, currentSlideIndex])

  const totalProgress =
    totalSlides > 0
      ? Math.round((currentSlideGlobalIndex / totalSlides) * 100)
      : 0

  const canGoNext = React.useMemo(() => {
    if (milestones.length === 0) return false
    const isLastMilestone = currentMilestoneIndex === milestones.length - 1
    const slideCount = currentMilestone?.slides?.length ?? 0
    // An empty milestone (0 slides) is treated as already at the last position
    const isLastSlide =
      slideCount === 0 || currentSlideIndex === slideCount - 1
    return !(isLastMilestone && isLastSlide)
  }, [milestones, currentMilestoneIndex, currentSlideIndex, currentMilestone])

  const canGoPrev = currentMilestoneIndex > 0 || currentSlideIndex > 0

  const goToNextSlide = React.useCallback(() => {
    if (milestones.length === 0 || !currentMilestone) return

    const currentSlides = currentMilestone.slides ?? []
    if (currentSlideIndex < currentSlides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1)
    } else if (currentMilestoneIndex < milestones.length - 1) {
      setCurrentMilestoneIndex(currentMilestoneIndex + 1)
      setCurrentSlideIndex(0)
    }
  }, [milestones, currentMilestone, currentMilestoneIndex, currentSlideIndex])

  const goToPrevSlide = React.useCallback(() => {
    if (milestones.length === 0) return

    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1)
    } else if (currentMilestoneIndex > 0) {
      const prevMilestone = milestones[currentMilestoneIndex - 1]
      const prevSlideCount = prevMilestone?.slides?.length ?? 0
      setCurrentMilestoneIndex(currentMilestoneIndex - 1)
      setCurrentSlideIndex(Math.max(0, prevSlideCount - 1))
    }
  }, [milestones, currentMilestoneIndex, currentSlideIndex])

  const setCurrentMilestone = React.useCallback((index: number) => {
    setCurrentMilestoneIndex(index)
    setCurrentSlideIndex(0)
  }, [])

  const setCurrentSlide = React.useCallback((index: number) => {
    setCurrentSlideIndex(index)
  }, [])

  const value: TaskPreviewContextValue = {
    data,
    setData,
    milestones,
    currentMilestoneIndex,
    currentSlideIndex,
    setCurrentMilestone,
    setCurrentSlide,
    currentMilestone,
    currentSlide,
    goToNextSlide,
    goToPrevSlide,
    canGoNext,
    canGoPrev,
    totalProgress,
    sidebarCollapsed,
    setSidebarCollapsed,
    isCompleted,
    markCompleted
  }

  return (
    <TaskPreviewContext.Provider value={value}>
      {children}
    </TaskPreviewContext.Provider>
  )
}
