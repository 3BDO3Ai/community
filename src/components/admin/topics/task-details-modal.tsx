"use client"

import * as React from "react"
import {
  X,
  Plus,
  Pin,
  Clock,
  ChevronDown,
  BookOpenCheck,
  ClipboardList,
  Trash2,
  Images,
  MessageCircleQuestionMark,
  Clapperboard,
  Inbox,
  FileUp,
  ListChecks,
  Target,
  CheckSquare
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/Card"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"

import useTaskContent from "@/hooks/instructor/useTaskContent"
import { useLocale, useTranslations } from "next-intl"
import TextSlideTypeModal, { TextSlideTemplate } from "./text-slide-type-modal"
import TextSlideEditorModal, {
  ApiSlide,
  TextSlideDraft
} from "./text-slide-editor-modal"
import VideoSlideEditorModal from "./video-slide-editor-modal"
import QuestionSlideEditorModal from "./question-slide-editor-modal"
import PracticeCaseEditorModal from "./practice-case-editor-modal"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { saveTaskContent } from "@/services/instructor/task-content.api"
import { toast } from "sonner"
import { Spinner } from "@/components/ui/Spinner"

type Slide = {
  id?: number
  title?: string
  slide_type: string
  order?: number
}

type MilestoneKey =
  | "foundation"
  | "the_task"
  | "input_collection"
  | "task_processing"
  | "practice"

type UiMilestone = {
  key: MilestoneKey
  label: string
  title: string
  apiId?: number
  milestoneTitle: string
  description: string
  milestoneType?: string
  studyTimeMin: number

  slides: ApiSlide[]
  open: boolean
}

type Milestone = {
  key: MilestoneKey
  title: string
  seconds?: number
  open?: boolean
}

type MilestoneDef = {
  key: MilestoneKey
  titleKey: string
  emptyTextKey: string
  leftButtonLabelKey: string
  leftButtonMax: number
  videoMax: number
  questionMax: number
  isPractice?: boolean
  practiceConfig?: {
    caseMax: number
    inputsMax: number
    taskMax: number
    answerMax: number
  }
}

const MILESTONE_DEFS: MilestoneDef[] = [
  {
    key: "foundation",
    titleKey: "foundation",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 3,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "the_task",
    titleKey: "the-task",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 3,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "input_collection",
    titleKey: "input-collection",
    emptyTextKey: "input-slides-hint",
    leftButtonLabelKey: "add-input-slide",
    leftButtonMax: 3,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "task_processing",
    titleKey: "task-processing",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 3,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "practice",
    titleKey: "practice",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 0,
    videoMax: 0,
    questionMax: 0,
    isPractice: true,
    practiceConfig: {
      caseMax: 1,
      inputsMax: 3,
      taskMax: 1,
      answerMax: 3
    }
  }
]

const DEFAULT_GOALS: string[] = []

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  dir?: "ltr" | "rtl"
  topicTitle: string
  courseId?: number
  taskId?: number
  initialTaskTitle?: string
  initialGoals?: string[]
  initialMilestones?: Milestone[]
  onChange?: (data: {
    title: string
    goals: string[]
    milestones: Milestone[]
  }) => void
}

function formatDuration(
  totalSeconds: number,
  minLabel: string = "min",
  secLabel: string = "sec"
) {
  const s = Number(totalSeconds)
  if (!Number.isFinite(s) || s < 0) return `0 ${minLabel} 0 ${secLabel}`
  const mins = Math.floor(s / 60)
  const secs = Math.floor(s % 60)
  return `${mins} ${minLabel} ${secs} ${secLabel}`
}

function countSlides(slides: Slide[]) {
  const text = slides.filter(
    (s) => s.slide_type?.startsWith("image") || s.slide_type === "text"
  ).length
  const video = slides.filter((s) => s.slide_type?.startsWith("video")).length
  const question = slides.filter((s) => s.slide_type === "question").length

  const practiceCase = slides.filter(
    (s) => s.slide_type === "practice_case"
  ).length
  const practiceInputs = slides.filter((s) =>
    s.slide_type?.startsWith("practice_inputs")
  ).length
  const practiceTask = slides.filter((s) =>
    s.slide_type?.startsWith("practice_task")
  ).length
  const practiceAnswer = slides.filter((s) =>
    s.slide_type?.startsWith("practice_answer")
  ).length

  return {
    text,
    video,
    question,
    practiceCase,
    practiceInputs,
    practiceTask,
    practiceAnswer
  }
}

/**
 * Merge the separate slide arrays from the API into a single flat array.
 * The API returns: video_slides, reading_slides, quiz_slides
 * (and possibly a flat "slides" array in some endpoints).
 */
function mergeApiSlides(api: any): ApiSlide[] {
  // If the API already provides a flat "slides" array, use it
  if (Array.isArray(api?.slides) && api.slides.length > 0) {
    return api.slides
  }

  const merged: ApiSlide[] = []

  if (Array.isArray(api?.reading_slides)) {
    merged.push(...api.reading_slides)
  }
  if (Array.isArray(api?.video_slides)) {
    merged.push(...api.video_slides)
  }
  if (Array.isArray(api?.quiz_slides)) {
    merged.push(...api.quiz_slides)
  }

  // Sort by order if present
  merged.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  return merged
}

function buildMilestonesFromApi(
  apiMilestones: any[] | undefined,
  prev?: UiMilestone[]
): UiMilestone[] {
  const list = Array.isArray(apiMilestones) ? apiMilestones : []

  const MILESTONE_KEY_ORDER: MilestoneKey[] = MILESTONE_DEFS.map((d) => d.key)

  const byKey = new Map<MilestoneKey, any>()

  // Match by title first (API returns title as "foundation", "the_task", etc.)
  list.forEach((m) => {
    const title = (m?.title ?? "") as string
    if (title && MILESTONE_KEY_ORDER.includes(title as MilestoneKey) && !byKey.has(title as MilestoneKey)) {
      byKey.set(title as MilestoneKey, m)
      return
    }

    // Fallback: try matching by milestone_type if it's a known key
    const mt = m?.milestone_type as string | undefined
    if (mt && MILESTONE_KEY_ORDER.includes(mt as MilestoneKey) && !byKey.has(mt as MilestoneKey)) {
      byKey.set(mt as MilestoneKey, m)
      return
    }
  })

  // Fallback: assign any remaining unmatched API milestones by order
  const matched = new Set(byKey.values())
  const unmatched = list.filter((m) => !matched.has(m))
  let unmatchedIdx = 0
  MILESTONE_KEY_ORDER.forEach((key) => {
    if (!byKey.has(key) && unmatchedIdx < unmatched.length) {
      const o = Number(unmatched[unmatchedIdx]?.order)
      const defIdx = MILESTONE_KEY_ORDER.indexOf(key)
      if (Number.isFinite(o) && o === defIdx + 1) {
        byKey.set(key, unmatched[unmatchedIdx])
        unmatchedIdx++
      }
    }
  })

  return MILESTONE_DEFS.map((def) => {
    const api = byKey.get(def.key)
    const prevItem = prev?.find((p) => p.key === def.key)

    // Merge the separate slide arrays from the API response
    const apiSlides = api ? mergeApiSlides(api) : []

    return {
      key: def.key,
      label: def.titleKey,
      title: def.titleKey,

      apiId: api?.id,
      milestoneTitle: String(api?.title ?? prevItem?.milestoneTitle ?? ""),
      description: String(api?.description ?? prevItem?.description ?? ""),
      milestoneType: api?.milestone_type ?? prevItem?.milestoneType ?? def.key,
      studyTimeMin: Number(api?.study_time ?? prevItem?.studyTimeMin ?? 0),

      slides: apiSlides.length > 0
        ? apiSlides
        : (prevItem?.slides ?? []),
      open: prevItem?.open ?? false
    }
  })
}

function secondsFromDescription(desc?: string) {
  const chars = (desc ?? "").trim().length
  const minutes = chars === 0 ? 0 : Math.max(1, Math.ceil(chars / 14))
  return minutes * 60
}

function resolveImageUrl(value: unknown): string | null {
  if (typeof value === "string") return value
  if (!value || typeof value !== "object") return null
  const v = value as { url?: unknown; path?: unknown; file?: unknown }
  if (typeof v.url === "string") return v.url
  if (typeof v.path === "string") return v.path
  if (typeof v.file === "string") return v.file
  return null
}

function toSlidePayload(slide: ApiSlide) {
  const t = slide.slide_type

  if (t === "image_1" || t === "image_2" || t === "image_3") {
    const payload: any = {
      title: slide.title ?? "",
      description: slide.description ?? "",
      slide_type: t,
      image_1: resolveImageUrl(slide.image_1) ?? null,
      image_1_description: slide.image_1_description ?? ""
    }

    if (t === "image_2" || t === "image_3") {
      payload.image_2 = resolveImageUrl(slide.image_2) ?? null
      payload.image_2_description = slide.image_2_description ?? ""
    }

    if (t === "image_3") {
      payload.image_3 = resolveImageUrl(slide.image_3) ?? null
      payload.image_3_description = slide.image_3_description ?? ""
    }

    return payload
  }

  if (t?.startsWith("video")) {
    return {
      title: slide.title ?? "",
      slide_type: t,
      video_url: slide.video_url ?? "",
      description: slide.description ?? "",
      video_transcription: (slide as any).video_transcription ?? ""
    }
  }

  if (t === "question") {
    return {
      title: slide.title ?? "",
      slide_type: "question",
      question_title: slide.question_title ?? "",
      choices: (slide.choices ?? []).map((c: any) => ({
        text: c?.text ?? "",
        image: c?.image ?? null
      })),
      correct_choice: Number(slide.correct_choice ?? 0),
      explanation: slide.explanation ?? ""
    }
  }

  if (t === "practice_case") {
    return {
      title: slide.title ?? "",
      slide_type: "practice_case",
      media_url: slide.media_url ?? null,
      media_type: slide.media_type ?? null,
      image_1: resolveImageUrl(slide.image_1) ?? null,
      video_url: slide.video_url ?? null
    }
  }

  if (
    t?.startsWith("practice_inputs") ||
    t?.startsWith("practice_task") ||
    t?.startsWith("practice_answer")
  ) {
    const payload: any = {
      title: slide.title ?? "",
      description: slide.description ?? "",
      slide_type: t,
      image_1: resolveImageUrl(slide.image_1) ?? null,
      image_1_description: slide.image_1_description ?? ""
    }

    if (slide.image_2) {
      payload.image_2 = resolveImageUrl(slide.image_2)
      payload.image_2_description = slide.image_2_description ?? ""
    }

    if (slide.image_3) {
      payload.image_3 = resolveImageUrl(slide.image_3)
      payload.image_3_description = slide.image_3_description ?? ""
    }

    return payload
  }

  return { title: slide.title ?? "", slide_type: t }
}

function sortSlides<T extends { slide_type: string }>(slides: T[]): T[] {
  const order = (type: string) => {
    if (type === "practice_case") return 0
    if (type.startsWith("practice_inputs")) return 1
    if (type.startsWith("practice_task")) return 2
    if (type.startsWith("practice_answer")) return 3
    if (type.includes("video")) return 4
    if (type.includes("image")) return 5
    if (type.includes("question")) return 6
    return 7
  }
  return [...slides].sort((a, b) => order(a.slide_type) - order(b.slide_type))
}

function buildSavePayload(
  title: string,
  goals: string[],
  milestones: UiMilestone[]
) {
  return {
    goals: goals.filter((g) => g.trim().length > 0),
    milestones: milestones.map((m) => ({
      ...(m.apiId ? { id: m.apiId } : {}),
      title: m.key,
      description: m.description ?? "",
      study_time: m.studyTimeMin || 1,
      milestone_type: "standard",
      slides: sortSlides(m.slides ?? []).map((s) => {
        const payload = toSlidePayload(s)
        // Preserve slide id for existing slides so API can update them
        if (s.id) {
          return { id: s.id, ...payload }
        }
        return payload
      })
    }))
  }
}

export default function TaskDetailsModal({
  open,
  onOpenChange,
  courseId,
  taskId,
  initialTaskTitle,
  initialGoals,
  topicTitle,
  onChange
}: Props) {
  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.task-details-modal")

  const queryClient = useQueryClient()
  const query = useTaskContent(courseId, taskId, open)
  const loading = query.isLoading || query.isFetching
  const error = query.isError
  const topicId = (query.data as any)?.task?.topic_id

  const [title, setTitle] = React.useState(initialTaskTitle ?? "")
  const [goals, setGoals] = React.useState<string[]>(
    (initialGoals?.length ? initialGoals : DEFAULT_GOALS).slice()
  )

  const [editing, setEditing] = React.useState<{
    milestoneKey: MilestoneKey
    slideIndex: number
  } | null>(null)

  const [milestones, setMilestones] = React.useState<UiMilestone[]>(
    buildMilestonesFromApi(undefined)
  )
  const [textTypeOpen, setTextTypeOpen] = React.useState(false)
  const [textEditorOpen, setTextEditorOpen] = React.useState(false)

  const [questionEditorOpen, setQuestionEditorOpen] = React.useState(false)
  const [questionInitial, setQuestionInitial] =
    React.useState<Partial<ApiSlide> | null>(null)

  const [activeMilestoneKey, setActiveMilestoneKey] =
    React.useState<MilestoneKey | null>(null)
  const [selectedTemplate, setSelectedTemplate] =
    React.useState<TextSlideTemplate | null>(null)
  const [activePracticeType, setActivePracticeType] = React.useState<
    "inputs" | "task" | "answer" | null
  >(null)

  const [videoEditorOpen, setVideoEditorOpen] = React.useState(false)
  const [videoInitial, setVideoInitial] =
    React.useState<Partial<ApiSlide> | null>(null)

  const [practiceCaseEditorOpen, setPracticeCaseEditorOpen] =
    React.useState(false)
  const [practiceCaseInitial, setPracticeCaseInitial] =
    React.useState<Partial<ApiSlide> | null>(null)

  const [editorInitial, setEditorInitial] =
    React.useState<TextSlideDraft | null>(null)

  const onSaveVideoSlide = (slide: ApiSlide) => {
    if (!activeMilestoneKey) return

    setMilestones((prev) =>
      prev.map((m) => {
        if (m.key !== activeMilestoneKey) return m

        const slides = m.slides ?? []

        if (editing && editing.milestoneKey === activeMilestoneKey) {
          const next = [...slides]
          const old = next[editing.slideIndex]
          next[editing.slideIndex] = { ...old, ...slide, order: old?.order }
          return { ...m, slides: next }
        }

        const nextOrder = slides.length + 1
        return { ...m, slides: [...slides, { ...slide, order: nextOrder }] }
      })
    )

    setVideoEditorOpen(false)
    setEditing(null)
    setVideoInitial(null)
  }

  const onSavePracticeCase = (slide: ApiSlide) => {
    if (!activeMilestoneKey) return

    setMilestones((prev) =>
      prev.map((m) => {
        if (m.key !== activeMilestoneKey) return m

        const slides = m.slides ?? []

        if (editing && editing.milestoneKey === activeMilestoneKey) {
          const next = [...slides]
          const old = next[editing.slideIndex]
          next[editing.slideIndex] = { ...old, ...slide, order: old?.order }
          return { ...m, slides: next }
        }

        const nextOrder = slides.length + 1
        return { ...m, slides: [...slides, { ...slide, order: nextOrder }] }
      })
    )

    setPracticeCaseEditorOpen(false)
    setEditing(null)
    setPracticeCaseInitial(null)
  }

  const openTextSlideFlow = (milestoneKey: MilestoneKey) => {
    setActiveMilestoneKey(milestoneKey)
    setEditing(null)
    setEditorInitial(null)
    setSelectedTemplate(null)
    setActivePracticeType(null)
    setTextTypeOpen(true)
  }

  const openVideoSlideFlow = (milestoneKey: MilestoneKey) => {
    const milestone = milestones.find((m) => m.key === milestoneKey)
    if (!milestone) return

    const existingIndex = milestone.slides.findIndex((s) =>
      s.slide_type?.startsWith("video")
    )

    if (existingIndex !== -1) {
      setActiveMilestoneKey(milestoneKey)
      setEditing({ milestoneKey, slideIndex: existingIndex })
      setVideoInitial(milestone.slides[existingIndex])
      setVideoEditorOpen(true)
      return
    }

    setActiveMilestoneKey(milestoneKey)
    setEditing(null)
    setVideoInitial(null)
    setVideoEditorOpen(true)
  }

  const openQuestionSlideFlow = (milestoneKey: MilestoneKey) => {
    setActiveMilestoneKey(milestoneKey)
    setEditing(null)
    setQuestionInitial(null)
    setQuestionEditorOpen(true)
  }

  const openPracticeSlideFlow = (
    milestoneKey: MilestoneKey,
    practiceType: "case" | "inputs" | "task" | "answer"
  ) => {
    setActiveMilestoneKey(milestoneKey)
    setEditing(null)

    if (practiceType === "case") {
      const milestone = milestones.find((m) => m.key === milestoneKey)
      if (!milestone) return

      const existingIndex = milestone.slides.findIndex(
        (s) => s.slide_type === "practice_case"
      )

      if (existingIndex !== -1) {
        setEditing({ milestoneKey, slideIndex: existingIndex })
        setPracticeCaseInitial(milestone.slides[existingIndex])
      } else {
        setPracticeCaseInitial(null)
      }
      setPracticeCaseEditorOpen(true)
      return
    }

    setActivePracticeType(practiceType)
    setEditorInitial(null)
    setSelectedTemplate(null)
    setTextTypeOpen(true)
  }

  const onSelectTextTemplate = (t: TextSlideTemplate) => {
    setSelectedTemplate(t)
    setTextTypeOpen(false)
    setTextEditorOpen(true)
  }

  function slideToDraft(slide: ApiSlide): TextSlideDraft | null {
    const t = slide.slide_type as any
    if (t !== "image_1" && t !== "image_2" && t !== "image_3") return null

    const needed = t === "image_3" ? 3 : t === "image_2" ? 2 : 1
    const urls = [
      resolveImageUrl(slide.image_1),
      resolveImageUrl(slide.image_2),
      resolveImageUrl(slide.image_3)
    ]
    const descriptions = [
      slide.image_1_description,
      slide.image_2_description,
      slide.image_3_description
    ]
    const description = slide.description ?? ""

    return {
      title: slide.title ?? "",
      description,
      template: t,
      slots: Array.from({ length: needed }).map((_, i) => ({
        subtitle: descriptions[i] ?? "",
        url: urls[i] ?? "",
        preview: urls[i] ?? ""
      }))
    }
  }

  const onSaveTextSlide = (slide: ApiSlide) => {
    if (!activeMilestoneKey) return

    let practiceSlideType: string | null = null

    if (editorInitial?.slide_type?.startsWith("practice_")) {
      practiceSlideType = editorInitial.slide_type
    } else if (activePracticeType && !editing) {
      const milestone = milestones.find((m) => m.key === activeMilestoneKey)
      if (milestone) {
        const slideTypePrefix = `practice_${activePracticeType}`
        const existingCount = milestone.slides.filter((s) =>
          s.slide_type?.startsWith(slideTypePrefix)
        ).length
        const nextNum = existingCount + 1
        practiceSlideType = `${slideTypePrefix}_${nextNum}`
      }
    }

    const finalSlide = practiceSlideType
      ? { ...slide, slide_type: practiceSlideType }
      : slide

    setMilestones((prev) =>
      prev.map((m) => {
        if (m.key !== activeMilestoneKey) return m

        if (editing && editing.milestoneKey === activeMilestoneKey) {
          const next = [...(m.slides ?? [])]
          const old = next[editing.slideIndex]
          next[editing.slideIndex] = {
            ...old,
            ...finalSlide,
            order: old?.order
          }
          return { ...m, slides: next }
        }

        const nextOrder = (m.slides?.length ?? 0) + 1
        return {
          ...m,
          slides: [...(m.slides ?? []), { ...finalSlide, order: nextOrder }]
        }
      })
    )

    setTextEditorOpen(false)
    setEditing(null)
    setEditorInitial(null)
    setActivePracticeType(null)
  }

  const handleEditSlide = React.useCallback(
    (milestoneKey: MilestoneKey, slideIndex: number, slide: ApiSlide) => {
      setActiveMilestoneKey(milestoneKey)
      setEditing({ milestoneKey, slideIndex })

      // text slides
      if (
        slide.slide_type === "image_1" ||
        slide.slide_type === "image_2" ||
        slide.slide_type === "image_3"
      ) {
        const draft = slideToDraft(slide)
        if (!draft) return
        setSelectedTemplate(draft.template)
        setEditorInitial(draft)
        setTextEditorOpen(true)
        return
      }

      // video slides
      if (slide.slide_type?.startsWith("video")) {
        setVideoInitial(slide)
        setVideoEditorOpen(true)
        return
      }

      // question slides
      if (slide.slide_type === "question") {
        setActiveMilestoneKey(milestoneKey)
        setEditing({ milestoneKey, slideIndex })

        const snapshot: ApiSlide = {
          ...slide,
          choices: slide.choices
            ? slide.choices.map((c: any) => ({ ...c }))
            : []
        } as any

        setQuestionInitial(snapshot)
        setQuestionEditorOpen(true)
        return
      }

      // practice_case slides
      if (slide.slide_type === "practice_case") {
        setPracticeCaseInitial(slide)
        setPracticeCaseEditorOpen(true)
        return
      }

      if (
        slide.slide_type?.startsWith("practice_inputs") ||
        slide.slide_type?.startsWith("practice_task") ||
        slide.slide_type?.startsWith("practice_answer")
      ) {
        let template: TextSlideTemplate = "image_1"
        if (slide.image_3) template = "image_3"
        else if (slide.image_2) template = "image_2"

        const needed =
          template === "image_3" ? 3 : template === "image_2" ? 2 : 1
        const urls = [slide.image_1, slide.image_2, slide.image_3]
        const descriptions = [
          slide.image_1_description,
          slide.image_2_description,
          slide.image_3_description
        ]

        const draft: TextSlideDraft = {
          title: slide.title ?? "",
          description: slide.description ?? "",
          template,
          slide_type: slide.slide_type,
          slots: Array.from({ length: needed }).map((_, i) => ({
            subtitle: descriptions[i] ?? "",
            url: urls[i] ?? "",
            preview: urls[i] ?? ""
          }))
        } as any

        setSelectedTemplate(template)
        setEditorInitial(draft)
        setTextEditorOpen(true)
        return
      }
    },
    []
  )

  const appliedRef = React.useRef("")

  // Reset state when taskId changes to prevent data leakage between tasks
  React.useEffect(() => {
    if (!taskId) return
    
    // Reset to initial values when switching tasks
    setTitle(initialTaskTitle ?? "")
    setGoals((initialGoals?.length ? initialGoals : DEFAULT_GOALS).slice())
    setMilestones(buildMilestonesFromApi(undefined))
    setEditing(null)
    // Reset so fresh API data will be applied for the new task
    appliedRef.current = ""
  }, [taskId, initialTaskTitle, initialGoals])
  React.useEffect(() => {
    if (!open || !courseId || !taskId || !query.data) return

    const key = `${courseId}:${taskId}:${query.dataUpdatedAt}`
    if (appliedRef.current === key) return
    appliedRef.current = key

    const apiTask = (query.data as any)?.task
    setTitle(String(apiTask?.name ?? initialTaskTitle ?? ""))

    const apiGoals = apiTask?.goals
    if (Array.isArray(apiGoals) && apiGoals.length > 0) {
      setGoals(apiGoals.map((g: any) => String(g ?? "")))
    } else if (initialGoals?.length) {
      setGoals(initialGoals.slice())
    }

    setMilestones((prev) => buildMilestonesFromApi(apiTask?.milestones, prev))
  }, [
    open,
    courseId,
    taskId,
    query.dataUpdatedAt,
    query.data,
    initialTaskTitle,
    initialGoals
  ])

  const onChangeRef = React.useRef(onChange)
  React.useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  React.useEffect(() => {
    onChangeRef.current?.({ title, goals, milestones })
  }, [title, goals, milestones])

  const addGoal = () => setGoals((p) => [...p, ""])
  const removeGoal = (index: number) =>
    setGoals((p) => p.filter((_, i) => i !== index))
  const updateGoal = (index: number, value: string) =>
    setGoals((p) => p.map((g, i) => (i === index ? value : g)))

  const hasIds = !!courseId && !!taskId

  const saveMutation = useMutation({
    mutationFn: (payload: any) => saveTaskContent(String(courseId!), String(taskId!), payload),
    onSuccess: (res) => {
      if (res.success) {
        toast.success(res?.message ?? "Task saved")
        // Invalidate cache so fresh data is fetched next time the modal opens
        queryClient.invalidateQueries({
          queryKey: ["task-content", courseId ?? "no-course", taskId ?? "no-task"]
        })
        // Reset the applied ref so the fresh API data will be applied
        appliedRef.current = ""
        onOpenChange(false)
      } else {
        toast.error(res.message)
      }
    },
    onError: (e: any) =>
      toast.error(e?.response?.data?.message ?? e?.message ?? "Save failed")
  })

  const onSaveTask = () => {
    if (!courseId || !taskId) return
    const payload = buildSavePayload(title, goals, milestones)
    saveMutation.mutate(payload)
  }

  return (
    <>
      <TextSlideTypeModal
        open={textTypeOpen}
        onOpenChange={setTextTypeOpen}
        onSelect={onSelectTextTemplate}
      />

      <TextSlideEditorModal
        open={textEditorOpen}
        onOpenChange={(v) => {
          setTextEditorOpen(v)
          if (!v) {
            setEditing(null)
            setEditorInitial(null)
          }
        }}
        template={selectedTemplate}
        initial={editorInitial}
        onSave={onSaveTextSlide}
      />

      <VideoSlideEditorModal
        open={videoEditorOpen}
        onOpenChange={(v) => {
          setVideoEditorOpen(v)
          if (!v) {
            setEditing(null)
            setVideoInitial(null)
          }
        }}
        initial={videoInitial}
        onSave={onSaveVideoSlide}
        courseId={courseId}
        taskId={taskId}
        topicId={topicId}
      />

      <QuestionSlideEditorModal
        open={questionEditorOpen}
        onOpenChange={(v) => {
          setQuestionEditorOpen(v)
          if (!v) {
            setEditing(null)
            setQuestionInitial(null)
          }
        }}
        initial={questionInitial}
        onSave={(slide) => {
          if (!activeMilestoneKey) return

          setMilestones((prev) =>
            prev.map((m) => {
              if (m.key !== activeMilestoneKey) return m

              if (editing && editing.milestoneKey === activeMilestoneKey) {
                const next = [...(m.slides ?? [])]
                const old = next[editing.slideIndex]
                next[editing.slideIndex] = {
                  ...old,
                  ...slide,
                  order: old?.order
                }
                return { ...m, slides: next }
              }

              const nextOrder = (m.slides?.length ?? 0) + 1
              return {
                ...m,
                slides: [...(m.slides ?? []), { ...slide, order: nextOrder }]
              }
            })
          )

          setQuestionEditorOpen(false)
          setEditing(null)
          setQuestionInitial(null)
        }}
      />

      <PracticeCaseEditorModal
        open={practiceCaseEditorOpen}
        onOpenChange={(v) => {
          setPracticeCaseEditorOpen(v)
          if (!v) {
            setEditing(null)
            setPracticeCaseInitial(null)
          }
        }}
        initial={practiceCaseInitial}
        onSave={onSavePracticeCase}
        onDelete={
          editing
            ? () => {
                setMilestones((prev) =>
                  prev.map((m) => {
                    if (m.key !== activeMilestoneKey) return m
                    return {
                      ...m,
                      slides: m.slides.filter(
                        (_, i) => i !== editing.slideIndex
                      )
                    }
                  })
                )
                setPracticeCaseEditorOpen(false)
                setEditing(null)
                setPracticeCaseInitial(null)
              }
            : undefined
        }
      />

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          dir={dir}
          className={cn(
            "task-details-modal",
            "flex flex-col gap-0 p-0 overflow-hidden bg-white",
            "h-[95vh] sm:h-[90vh]",
            "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw] xl:w-[80vw]",
            "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[85vw] xl:!max-w-[80vw]"
          )}
        >
          {/* Header */}
          <DialogHeader className="px-3 sm:px-6 pt-3 sm:pt-5 pb-2 sm:pb-3 border-b border-b-base-gray shadow-xs">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <DialogTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-lg font-semibold min-w-0">
                <BookOpenCheck className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                <span className="truncate">
                  {t("topic")}:{" "}
                  <span className="font-semibold">{topicTitle}</span>
                </span>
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

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-3 sm:py-5 bg-base-gray">
            {hasIds && loading ? (
              <div className="flex items-center justify-center py-6 sm:py-10">
                <Spinner />
              </div>
            ) : hasIds && error ? (
              <div className="rounded-xl border border-destructive/30 bg-white p-3 sm:p-4 text-xs sm:text-sm">
                {t("failed-to-load")}
              </div>
            ) : !hasIds ? (
              <div className="rounded-xl border bg-white p-3 sm:p-4 text-xs sm:text-sm text-muted-foreground">
                {t("no-id-yet")}
              </div>
            ) : null}

            <div className="mt-3 sm:mt-5 space-y-4 sm:space-y-6">
              {/* Task Information */}
              <Card className="shadow-sm bg-white">
                <CardContent className="p-3 sm:p-5 space-y-3 sm:space-y-4">
                  <div className="flex items-center gap-2 text-secondary font-semibold">
                    <span className="text-xs sm:text-sm">
                      <ClipboardList />
                    </span>
                    <span className="text-sm sm:text-base">
                      {t("task-information")}
                    </span>
                  </div>

                  <Separator className="bg-secondary h-[2px]" />

                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-medium">
                      {t("task-title")}:
                    </div>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={t("task-title-placeholder")}
                      className="text-sm sm:text-base h-9 sm:h-10"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-medium">
                      {t("goals")}:
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      {goals.map((g, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3 bg-muted/10"
                        >
                          <div className="w-6 sm:w-8 text-secondary font-semibold text-xs sm:text-sm text-center shrink-0">
                            {idx + 1}.
                          </div>

                          <Input
                            value={g}
                            onChange={(e) => updateGoal(idx, e.target.value)}
                            placeholder={`${t("goal-placeholder")} ${idx + 1}`}
                            className="bg-white text-sm sm:text-base h-8 sm:h-9"
                          />

                          <Button
                            type="button"
                            variant="ghost"
                            className={cn(
                              "h-9 w-9 sm:h-10 sm:w-10",
                              "rounded-lg",
                              "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            )}
                            onClick={() => removeGoal(idx)}
                            aria-label="Remove goal"
                          >
                            <Trash2
                              color="red"
                              className="h-4 w-4 sm:h-5 sm:w-5"
                            />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={addGoal}
                      className={cn(
                        "w-full h-10 sm:h-12",
                        "rounded-xl",
                        "border-2 border-dashed border-secondary",
                        "bg-white",
                        "px-4",
                        "text-sm sm:text-base font-semibold",
                        "text-secondary",
                        "transition-colors duration-150",
                        "hover:bg-secondary-alt hover:text-white",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/30",
                        "disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-secondary"
                      )}
                    >
                      <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 me-1.5 sm:me-2" />
                      {t("add-goal")}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Milestones */}
              <Card className="shadow-sm bg-white">
                <CardContent className="p-3 sm:p-5 space-y-3 sm:space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Pin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-secondary" />
                    <div className="font-semibold text-secondary text-sm sm:text-base">
                      {t("milestones")}{" "}
                      <span className="font-medium text-xs sm:text-sm">
                        {t("milestones-default")}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs sm:text-sm text-muted-foreground">
                    {milestones.map((m) => t(m.title)).join(", ")}
                  </div>

                  <Separator className="bg-secondary h-[2px]" />

                  <div className="space-y-2 sm:space-y-3">
                    {milestones.map((m, idx) => {
                      const def = MILESTONE_DEFS[idx]

                      return (
                        <MilestonePanel
                          key={m.key}
                          milestone={m}
                          def={def}
                          t={t}
                          onEditSlide={handleEditSlide}
                          onToggle={() =>
                            setMilestones((prev) =>
                              prev.map((x) =>
                                x.key === m.key ? { ...x, open: !x.open } : x
                              )
                            )
                          }
                          onUpdate={(patch) =>
                            setMilestones((prev) =>
                              prev.map((x) =>
                                x.key === m.key ? { ...x, ...patch } : x
                              )
                            )
                          }
                          onRequestAddTextSlide={(key) =>
                            openTextSlideFlow(key)
                          }
                          onRequestAddVideoSlide={(key) =>
                            openVideoSlideFlow(key)
                          }
                          onRequestAddQuestionSlide={(key) =>
                            openQuestionSlideFlow(key)
                          }
                          onRequestAddPracticeSlide={(key, practiceType) =>
                            openPracticeSlideFlow(key, practiceType)
                          }
                        />
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-white px-3 sm:px-6 py-3 sm:py-4 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <Button
              type="button"
              className={cn(
                "h-10 sm:h-11 md:h-12 px-8 sm:px-12 rounded-xl",
                "bg-[var(--primary)] hover:bg-[var(--primary)]/90",
                "text-white text-sm sm:text-base md:text-lg font-semibold",
                "shadow-[0_1px_2px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.1)]",
                "hover:shadow-[0_4px_16px_rgba(0,0,0,0.15)]",
                "transition-all duration-300",
                "disabled:opacity-50"
              )}
              onClick={onSaveTask}
            >
              {saveMutation.isPending && (
                <Spinner className="h-4 w-4 sm:h-5 sm:w-5 me-2" />
              )}
              {t("save")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function MilestonePanel({
  milestone,
  def,
  t,
  onToggle,
  onUpdate,
  onRequestAddTextSlide,
  onEditSlide,
  onRequestAddVideoSlide,
  onRequestAddQuestionSlide,
  onRequestAddPracticeSlide
}: {
  milestone: UiMilestone
  def: MilestoneDef
  t: (key: string) => string
  onToggle: () => void
  onUpdate: (patch: Partial<UiMilestone>) => void
  onRequestAddTextSlide: (milestoneKey: MilestoneKey) => void
  onRequestAddVideoSlide: (milestoneKey: MilestoneKey) => void
  onRequestAddQuestionSlide: (milestoneKey: MilestoneKey) => void
  onRequestAddPracticeSlide: (
    milestoneKey: MilestoneKey,
    practiceType: "case" | "inputs" | "task" | "answer"
  ) => void
  onEditSlide: (
    milestoneKey: MilestoneKey,
    slideIndex: number,
    slide: ApiSlide
  ) => void
}) {
  const counts = countSlides(milestone.slides)
  const seconds = secondsFromDescription(milestone.description)
  const videoDisabled = counts.video >= def.videoMax
  const textDisabled = counts.text >= def.leftButtonMax
  const questionDisabled = counts.question >= def.questionMax

  const practiceConfig = def.practiceConfig
  const caseDisabled = practiceConfig
    ? counts.practiceCase >= practiceConfig.caseMax
    : true
  const inputsDisabled = practiceConfig
    ? counts.practiceInputs >= practiceConfig.inputsMax
    : true
  const taskDisabled = practiceConfig
    ? counts.practiceTask >= practiceConfig.taskMax
    : true
  const answerDisabled = practiceConfig
    ? counts.practiceAnswer >= practiceConfig.answerMax
    : true

  function slideLabel(slideType: string) {
    switch (slideType) {
      case "image_1":
        return t("text-1-image")
      case "image_2":
        return t("text-2-images")
      case "image_3":
        return t("text-3-images")
      case "video_1":
      case "video_2":
        return t("video")
      case "question":
        return t("question")
      case "practice_case":
        return t("practice-case")
      case "practice_inputs_1":
      case "practice_inputs_2":
      case "practice_inputs_3":
        return t("practice-inputs")
      case "practice_task_1":
        return t("practice-task")
      case "practice_answer_1":
      case "practice_answer_2":
      case "practice_answer_3":
        return t("practice-answer")
      default:
        return slideType
    }
  }

  return (
    <div className="rounded-xl sm:rounded-2xl border border-base-gray bg-white overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-5 text-left bg-white cursor-pointer"
      >
        <div className="flex flex-col items-start sm:flex-row sm:items-center gap-1 sm:gap-6 min-w-0 flex-1">
          <div className="text-sm truncate">{t(milestone.label)}</div>
        </div>

        <ChevronDown
          className={cn(
            "h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground transition-transform shrink-0",
            milestone.open ? "rotate-180" : "rotate-0"
          )}
        />
      </button>

      {milestone.open ? (
        <div className="border-t border-base-gray bg-white">
          <div className="px-3 sm:px-6 py-4 sm:py-6">
            {milestone.slides.length ? (
              <div className="space-y-2 sm:space-y-4">
                {[...milestone.slides]
                  .sort((a, b) => {
                    const order = (type: string) => {
                      if (type === "practice_case") return 0
                      if (type.startsWith("practice_inputs")) return 1
                      if (type.startsWith("practice_task")) return 2
                      if (type.startsWith("practice_answer")) return 3
                      if (type.includes("video")) return 4
                      if (type.includes("image")) return 5
                      if (type.includes("question")) return 6
                      return 7
                    }
                    return order(a.slide_type) - order(b.slide_type)
                  })
                  .map((s, idx) => {
                    const originalIdx = milestone.slides.findIndex(
                      (slide) => slide === s || (slide.id && slide.id === s.id)
                    )
                    return (
                      <button
                        key={s.id ?? `${s.slide_type}-${idx}`}
                        type="button"
                        onClick={() =>
                          onEditSlide(milestone.key, originalIdx, s)
                        }
                        className={cn(
                          "w-full rounded-xl border border-base-gray bg-white",
                          "px-4 py-3 sm:px-5 sm:py-4",
                          "text-left transition-all",
                          "hover:border-secondary/40 hover:shadow-sm hover:bg-muted/20",
                          "focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/30"
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={cn(
                                "h-10 w-10 shrink-0 rounded-xl",
                                "bg-secondary/10 text-secondary",
                                "grid place-items-center"
                              )}
                            >
                              {s.slide_type === "practice_case" ? (
                                <FileUp className="h-5 w-5" />
                              ) : s.slide_type.startsWith("practice_inputs") ? (
                                <ListChecks className="h-5 w-5" />
                              ) : s.slide_type.startsWith("practice_task") ? (
                                <Target className="h-5 w-5" />
                              ) : s.slide_type.startsWith("practice_answer") ? (
                                <CheckSquare className="h-5 w-5" />
                              ) : s.slide_type.includes("image") ? (
                                <Images className="h-5 w-5" />
                              ) : s.slide_type.includes("video") ? (
                                <Clapperboard className="h-5 w-5" />
                              ) : s.slide_type.includes("question") ? (
                                <MessageCircleQuestionMark className="h-5 w-5" />
                              ) : null}
                            </div>

                            <div className="min-w-0 flex flex-col items-start">
                              <div className="truncate text-sm sm:text-base font-semibold text-secondary-foreground/80">
                                {s.title || s.question_title || t("untitled")}
                              </div>

                              <div className="hidden sm:block mt-1">
                                <span className="inline-flex rounded-md border border-base-gray bg-white px-2 py-0.5 text-xs text-muted-foreground">
                                  {slideLabel(s.slide_type)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            className={cn(
                              "h-9 w-9 shrink-0 rounded-lg",
                              "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            )}
                            onClick={(e) => {
                              e.stopPropagation()
                              onUpdate({
                                slides: milestone.slides.filter(
                                  (_, i) => i !== originalIdx
                                )
                              } as any)
                            }}
                            aria-label="Delete slide"
                          >
                            <Trash2 color="red" className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="sm:hidden mt-2">
                          <span className="inline-flex rounded-md border border-base-gray bg-white px-2 py-0.5 text-xs text-muted-foreground">
                            {slideLabel(s.slide_type)}
                          </span>
                        </div>
                      </button>
                    )
                  })}
              </div>
            ) : (
              <div className="h-[160px] sm:h-[220px] rounded-xl bg-white flex flex-col items-center justify-center gap-2 sm:gap-3 text-center px-4">
                <div className="">
                  <Inbox size={40} className="text-secondary-foreground" />
                </div>
                <div className="text-sm sm:text-lg text-secondary-foreground">
                  {t(def.emptyTextKey)}
                </div>
              </div>
            )}

            {/* Buttons row */}
            {def.isPractice && practiceConfig ? (
              /* Practice Milestone: 4 buttons */
              <div className="mt-6 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {/* 1. Your Case Button */}
                <Button
                  type="button"
                  disabled={caseDisabled}
                  onClick={() =>
                    onRequestAddPracticeSlide(milestone.key, "case")
                  }
                  className={cn(
                    "w-full h-11 sm:h-12 lg:h-14 px-4",
                    "rounded-xl font-semibold text-xs sm:text-sm lg:text-base",
                    "shadow-sm transition",
                    "bg-[var(--primary)] text-[var(--primary-foreground)]",
                    "hover:brightness-95 active:brightness-90",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100"
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-3 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <FileUp className="h-5 w-5" />
                      </span>
                      <span className="truncate">{t("add-your-case")}</span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-white/15 px-2 py-0.5 text-[11px] sm:text-xs tabular-nums">
                      {counts.practiceCase}/{practiceConfig.caseMax}
                    </span>
                  </span>
                </Button>

                {/* 2. Your Inputs Button */}
                <Button
                  type="button"
                  variant="outline"
                  disabled={inputsDisabled}
                  onClick={() =>
                    onRequestAddPracticeSlide(milestone.key, "inputs")
                  }
                  className={cn(
                    "w-full h-11 sm:h-12 lg:h-14 px-4",
                    "rounded-xl font-semibold text-xs sm:text-sm lg:text-base",
                    "border-black/10 bg-white shadow-sm transition",
                    "hover:border-black/15 hover:bg-black/[0.02]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-3 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <ListChecks className="h-5 w-5" />
                      </span>
                      <span className="truncate">{t("add-your-inputs")}</span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-black/5 px-2 py-0.5 text-[11px] sm:text-xs tabular-nums">
                      {counts.practiceInputs}/{practiceConfig.inputsMax}
                    </span>
                  </span>
                </Button>

                {/* 3. Your Task Button */}
                <Button
                  type="button"
                  variant="outline"
                  disabled={taskDisabled}
                  onClick={() =>
                    onRequestAddPracticeSlide(milestone.key, "task")
                  }
                  className={cn(
                    "w-full h-11 sm:h-12 lg:h-14 px-4",
                    "rounded-xl font-semibold text-xs sm:text-sm lg:text-base",
                    "border-black/10 bg-white shadow-sm transition",
                    "hover:border-black/15 hover:bg-black/[0.02]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-3 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <Target className="h-5 w-5" />
                      </span>
                      <span className="truncate">{t("add-your-task")}</span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-black/5 px-2 py-0.5 text-[11px] sm:text-xs tabular-nums">
                      {counts.practiceTask}/{practiceConfig.taskMax}
                    </span>
                  </span>
                </Button>

                {/* 4. Answer Button */}
                <Button
                  type="button"
                  disabled={answerDisabled}
                  onClick={() =>
                    onRequestAddPracticeSlide(milestone.key, "answer")
                  }
                  className={cn(
                    "w-full h-11 sm:h-12 lg:h-14 px-4",
                    "rounded-xl font-semibold text-xs sm:text-sm lg:text-base",
                    "shadow-sm transition",
                    "bg-[var(--secondary)] text-[var(--primary-foreground)]",
                    "hover:bg-[var(--secondary-alt)] active:brightness-95",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[var(--secondary)]"
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-3 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <CheckSquare className="h-5 w-5" />
                      </span>
                      <span className="truncate">{t("add-answer")}</span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-white/15 px-2 py-0.5 text-[11px] sm:text-xs tabular-nums">
                      {counts.practiceAnswer}/{practiceConfig.answerMax}
                    </span>
                  </span>
                </Button>
              </div>
            ) : (
              /* Standard Milestone: 3 buttons - Order: Video, Reading, Quiz */
              <div className="mt-6 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                {/* 1. Add Video Button */}
                <Button
                  type="button"
                  disabled={videoDisabled}
                  onClick={() => onRequestAddVideoSlide(milestone.key)}
                  className={cn(
                    "w-full h-11 sm:h-12 lg:h-14 px-4",
                    "rounded-xl font-semibold text-xs sm:text-sm lg:text-base",
                    "shadow-sm transition",
                    "bg-[var(--primary)] text-[var(--primary-foreground)]",
                    "hover:brightness-95 active:brightness-90",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100"
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-3 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <Clapperboard className="h-5 w-5" />
                      </span>
                      <span className="truncate">{t("add-video-slide")}</span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-white/15 px-2 py-0.5 text-[11px] sm:text-xs tabular-nums">
                      {counts.video}/{def.videoMax}
                    </span>
                  </span>
                </Button>

                {/* 2. Add Reading/Text Button */}
                <Button
                  type="button"
                  variant="outline"
                  disabled={textDisabled}
                  onClick={() => onRequestAddTextSlide(milestone.key)}
                  className={cn(
                    "w-full h-11 sm:h-12 lg:h-14 px-4",
                    "rounded-xl font-semibold text-xs sm:text-sm lg:text-base",
                    "border-black/10 bg-white shadow-sm transition",
                    "hover:border-black/15 hover:bg-black/[0.02]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-3 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <Images className="h-5 w-5" />
                      </span>
                      <span className="truncate">
                        {t(def.leftButtonLabelKey)}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-black/5 px-2 py-0.5 text-[11px] sm:text-xs tabular-nums">
                      {counts.text}/{def.leftButtonMax}
                    </span>
                  </span>
                </Button>

                {/* 3. Add Quiz/Question Button */}
                <Button
                  type="button"
                  disabled={questionDisabled}
                  onClick={() => onRequestAddQuestionSlide(milestone.key)}
                  className={cn(
                    "w-full h-11 sm:h-12 lg:h-14 px-4",
                    "rounded-xl font-semibold text-xs sm:text-sm lg:text-base",
                    "shadow-sm transition",
                    "bg-[var(--secondary)] text-[var(--primary-foreground)]",
                    "hover:bg-[var(--secondary-alt)] active:brightness-95",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[var(--secondary)]"
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-3 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <MessageCircleQuestionMark className="h-5 w-5" />
                      </span>
                      <span className="truncate">
                        {t("add-question-slide")}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-white/15 px-2 py-0.5 text-[11px] sm:text-xs tabular-nums">
                      {counts.question}/{def.questionMax}
                    </span>
                  </span>
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
