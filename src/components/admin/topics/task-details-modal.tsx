"use client"

import * as React from "react"
import { X, Plus, Pin, Clock, ChevronDown, BookOpen } from "lucide-react"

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

import Spinner from "@/components/ui/Spinner-1"
import useTaskContent from "@/hooks/instructor/useTaskContent"
import { useLocale, useTranslations } from "next-intl"
import TextSlideTypeModal, { TextSlideTemplate } from "./text-slide-type-modal"
import TextSlideEditorModal, {
  ApiSlide,
  TextSlideDraft
} from "./text-slide-editor-modal"
import VideoSlideEditorModal from "./video-slide-editor-modal"
import QuestionSlideEditorModal from "./question-slide-editor-modal"
import { useMutation } from "@tanstack/react-query"
import { saveTaskContent } from "@/services/instructor/task-content.api"
import { toast } from "sonner"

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

const MILESTONE_DEFS: Array<{
  key: MilestoneKey
  titleKey: string
  emptyTextKey: string
  leftButtonLabelKey: string
  leftButtonMax: number
  videoMax: number
  questionMax: number
}> = [
  {
    key: "foundation",
    titleKey: "foundation",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 10,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "input_collection",
    titleKey: "input-collection",
    emptyTextKey: "input-slides-hint",
    leftButtonLabelKey: "add-input-slide",
    leftButtonMax: 10,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "task_processing",
    titleKey: "task-processing",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 10,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "the_task",
    titleKey: "the-task",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 10,
    videoMax: 1,
    questionMax: 5
  },
  {
    key: "practice",
    titleKey: "practice",
    emptyTextKey: "no-slides-yet",
    leftButtonLabelKey: "add-text-slide",
    leftButtonMax: 10,
    videoMax: 1,
    questionMax: 5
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
  return { text, video, question }
}

function buildMilestonesFromApi(
  apiMilestones: any[] | undefined,
  prev?: UiMilestone[]
): UiMilestone[] {
  const list = Array.isArray(apiMilestones) ? apiMilestones : []

  const byOrder = new Map<number, any>()
  list.forEach((m, idx) => {
    const o = Number(m?.order)
    const orderKey = Number.isFinite(o) && o > 0 ? o : idx + 1
    byOrder.set(orderKey, m)
  })

  return MILESTONE_DEFS.map((def, idx) => {
    const api = byOrder.get(idx + 1)
    const prevItem = prev?.find((p) => p.key === def.key)

    return {
      key: def.key,
      label: def.titleKey,
      title: def.titleKey,

      apiId: api?.id,
      milestoneTitle: String(api?.title ?? prevItem?.milestoneTitle ?? ""),
      description: String(api?.description ?? prevItem?.description ?? ""),
      milestoneType: api?.milestone_type ?? prevItem?.milestoneType,
      studyTimeMin: Number(api?.study_time ?? prevItem?.studyTimeMin ?? 0),

      slides: Array.isArray(api?.slides)
        ? api.slides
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

function toSlidePayload(slide: ApiSlide) {
  const t = slide.slide_type

  if (t === "image_1" || t === "image_2" || t === "image_3") {
    const captions = (slide as any).captions ?? []
    const payload: any = {
      title: slide.title ?? "",
      slide_type: t,
      image_1: slide.image_1 ?? null,
      image_1_description: captions?.[0] ?? ""
    }

    if (t === "image_2" || t === "image_3") {
      payload.image_2 = slide.image_2 ?? null
      payload.image_2_description = captions?.[1] ?? ""
    }

    if (t === "image_3") {
      payload.image_3 = slide.image_3 ?? null
      payload.image_3_description = captions?.[2] ?? ""
    }

    return payload
  }

  if (t?.startsWith("video")) {
    return {
      title: slide.title ?? "",
      slide_type: t,
      video_url: slide.video_url ?? ""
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

  return { title: slide.title ?? "", slide_type: t }
}

function buildSavePayload(milestones: UiMilestone[]) {
  return {
    milestones: milestones.map((m) => ({
      title: (m.milestoneTitle?.trim() || m.label).trim(),
      description: m.description ?? "",
      study_time: secondsFromDescription(m.description ?? ""),
      milestone_type: m.milestoneType ?? "standard",
      slides: (m.slides ?? []).map(toSlidePayload)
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

  const query = useTaskContent(courseId, taskId, open)
  const loading = query.isLoading || query.isFetching
  const error = query.isError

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

  const [videoEditorOpen, setVideoEditorOpen] = React.useState(false)
  const [videoInitial, setVideoInitial] =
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

  const openTextSlideFlow = (milestoneKey: MilestoneKey) => {
    setActiveMilestoneKey(milestoneKey)
    setEditing(null)
    setEditorInitial(null)
    setSelectedTemplate(null)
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

  const onSelectTextTemplate = (t: TextSlideTemplate) => {
    setSelectedTemplate(t)
    setTextTypeOpen(false)
    setTextEditorOpen(true)
  }

  function slideToDraft(slide: ApiSlide): TextSlideDraft | null {
    const t = slide.slide_type as any
    if (t !== "image_1" && t !== "image_2" && t !== "image_3") return null

    const needed = t === "image_3" ? 3 : t === "image_2" ? 2 : 1
    const urls = [slide.image_1, slide.image_2, slide.image_3]
    const captions = (slide as any).captions ?? []
    const subtitle = (slide as any).subtitle ?? ""

    return {
      title: slide.title ?? "",
      subtitle,
      template: t,
      slots: Array.from({ length: needed }).map((_, i) => ({
        subtitle: captions[i] ?? "",
        url: urls[i] ?? "",
        preview: urls[i] ?? ""
      }))
    }
  }

  const onSaveTextSlide = (slide: ApiSlide) => {
    if (!activeMilestoneKey) return

    setMilestones((prev) =>
      prev.map((m) => {
        if (m.key !== activeMilestoneKey) return m

        if (editing && editing.milestoneKey === activeMilestoneKey) {
          const next = [...(m.slides ?? [])]
          const old = next[editing.slideIndex]
          next[editing.slideIndex] = { ...old, ...slide, order: old?.order }
          return { ...m, slides: next }
        }

        const nextOrder = (m.slides?.length ?? 0) + 1
        return {
          ...m,
          slides: [...(m.slides ?? []), { ...slide, order: nextOrder }]
        }
      })
    )

    setTextEditorOpen(false)
    setEditing(null)
    setEditorInitial(null)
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
    },
    []
  )

  React.useEffect(() => {
    if (!open) return
    setMilestones((prev) => buildMilestonesFromApi(undefined, prev))
  }, [open, taskId])

  const appliedRef = React.useRef("")
  React.useEffect(() => {
    if (!open || !courseId || !taskId || !query.data) return

    const key = `${courseId}:${taskId}:${query.dataUpdatedAt}`
    if (appliedRef.current === key) return
    appliedRef.current = key

    const apiTask = (query.data as any)?.data?.task
    setTitle(String(apiTask?.name ?? initialTaskTitle ?? ""))

    setMilestones((prev) => buildMilestonesFromApi(apiTask?.milestones, prev))
  }, [
    open,
    courseId,
    taskId,
    query.dataUpdatedAt,
    query.data,
    initialTaskTitle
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
    mutationFn: (payload: any) => saveTaskContent(courseId!, taskId!, payload),
    onSuccess: (res) => toast.success(res?.message ?? "Task saved"),
    onError: (e: any) =>
      toast.error(e?.response?.data?.message ?? e?.message ?? "Save failed")
  })

  const onSaveTask = () => {
    if (!courseId || !taskId) return
    const payload = buildSavePayload(milestones)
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
                <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                <span className="truncate">
                  {t("topic")}: <span className="font-semibold">{topicTitle}</span>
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
                  <div className="flex items-center gap-2 text-primary font-semibold">
                    <span className="text-xs sm:text-sm">📝</span>
                    <span className="text-sm sm:text-base">{t("task-information")}</span>
                  </div>

                  <Separator className="bg-primary h-[2px]" />

                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-medium">{t("task-title")}:</div>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={t("task-title-placeholder")}
                      className="text-sm sm:text-base h-9 sm:h-10"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-medium">{t("goals")}:</div>

                    <div className="space-y-2 sm:space-y-3">
                      {goals.map((g, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3 bg-muted/10"
                        >
                          <div className="w-6 sm:w-8 text-primary font-semibold text-xs sm:text-sm text-center shrink-0">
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
                            variant="outline"
                            className="h-8 w-8 sm:h-9 sm:w-9 px-0 shrink-0"
                            onClick={() => removeGoal(idx)}
                            aria-label="Remove goal"
                          >
                            <X className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={addGoal}
                      className={cn(
                        "w-full h-10 sm:h-12 border-dashed border-2 text-sm sm:text-base",
                        "text-primary hover:text-primary"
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
                    <Pin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-500" />
                    <div className="font-semibold text-orange-500 text-sm sm:text-base">
                      {t("milestones")}{" "}
                      <span className="font-medium text-xs sm:text-sm">{t("milestones-default")}</span>
                    </div>
                  </div>

                  <div className="text-xs sm:text-sm text-muted-foreground">
                    {milestones.map((m) => t(m.title)).join(", ")}
                  </div>

                  <Separator className="bg-orange-500 h-[2px]" />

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
                        />
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t bg-white px-3 sm:px-6 py-3 sm:py-4 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto text-sm sm:text-base h-9 sm:h-10"
            >
              {t("close")}
            </Button>

            <Button
              type="button"
              className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white px-4 sm:px-8 text-sm sm:text-base h-9 sm:h-10"
              onClick={onSaveTask}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? <Spinner /> : null}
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
  onRequestAddQuestionSlide
}: {
  milestone: UiMilestone
  def: (typeof MILESTONE_DEFS)[number]
  t: (key: string) => string
  onToggle: () => void
  onUpdate: (patch: Partial<UiMilestone>) => void
  onRequestAddTextSlide: (milestoneKey: MilestoneKey) => void
  onRequestAddVideoSlide: (milestoneKey: MilestoneKey) => void
  onRequestAddQuestionSlide: (milestoneKey: MilestoneKey) => void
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
      default:
        return slideType
    }
  }

  return (
    <div className="rounded-xl sm:rounded-2xl border border-base-gray bg-white overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-5 text-left bg-white"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6 min-w-0 flex-1">
          <div className="text-base sm:text-2xl font-semibold truncate">
            {t(milestone.label)}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 rounded-md border border-base-gray bg-white px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm text-muted-foreground">
            <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-foreground">{formatDuration(seconds, t("min"), t("sec"))}</span>
            <span className="italic text-[10px] sm:text-xs hidden xs:inline">{t("auto-calc")}</span>
          </div>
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
            {/* Editable milestone info */}
            <div className="grid gap-3 sm:gap-4 sm:grid-cols-12 mb-4 sm:mb-6">
              <div className="sm:col-span-12 space-y-1.5 sm:space-y-2">
                <div className="text-xs sm:text-sm font-medium">{t("milestone-title")}</div>
                <Input
                  value={milestone.milestoneTitle}
                  onChange={(e) => onUpdate({ milestoneTitle: e.target.value })}
                  placeholder={t("milestone-title-placeholder")}
                  className="text-sm sm:text-base h-9 sm:h-10"
                />
              </div>

              <div className="sm:col-span-12 space-y-1.5 sm:space-y-2">
                <div className="text-xs sm:text-sm font-medium">{t("description")}</div>
                <textarea
                  className={cn(
                    "w-full rounded-md border border-base-gray bg-white px-2 sm:px-3 py-2 text-xs sm:text-sm",
                    "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                  )}
                  rows={3}
                  value={milestone.description}
                  onChange={(e) => onUpdate({ description: e.target.value })}
                  placeholder={t("description-placeholder")}
                />
              </div>
            </div>

            {/* Slides area */}
            {milestone.slides.length ? (
              <div className="space-y-2 sm:space-y-4">
                {milestone.slides.map((s, idx) => (
                  <button
                    key={s.id ?? `${s.slide_type}-${idx}`}
                    type="button"
                    onClick={() => onEditSlide(milestone.key, idx, s)}
                    className={cn(
                      "w-full rounded-xl sm:rounded-2xl border-2 border-blue-600 bg-white px-3 sm:px-6 py-3 sm:py-6",
                      "flex items-center justify-between gap-2 sm:gap-4",
                      "text-left",
                      "hover:bg-blue-50/30 transition-colors",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/30"
                    )}
                  >
                    <div className="flex items-center gap-2 sm:gap-5 min-w-0">
                      <div className="h-10 w-10 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-muted/20 grid place-items-center text-xl sm:text-3xl shrink-0">
                        📄
                      </div>

                      <div className="min-w-0">
                        <div className="text-sm sm:text-xl font-semibold truncate">
                          {s.title || t("untitled")}
                        </div>
                        <div className="text-xs sm:text-sm text-muted-foreground">
                          {slideLabel(s.slide_type)}
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      className="h-10 w-10 sm:h-14 sm:w-24 rounded-lg sm:rounded-xl border-base-gray shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        onUpdate({
                          slides: milestone.slides.filter((_, i) => i !== idx)
                        } as any)
                      }}
                    >
                      🗑️
                    </Button>
                  </button>
                ))}
              </div>
            ) : (
              <div className="h-[160px] sm:h-[220px] rounded-xl bg-white flex flex-col items-center justify-center gap-2 sm:gap-3 text-center px-4">
                <div className="text-3xl sm:text-4xl opacity-40">📄</div>
                <div className="text-sm sm:text-lg text-muted-foreground">
                  {t(def.emptyTextKey)}
                </div>
              </div>
            )}

            {/* Buttons row */}
            <div className="mt-6 sm:mt-10 grid grid-cols-1 gap-2 sm:gap-4 md:grid-cols-3">
              <Button
                type="button"
                disabled={textDisabled}
                onClick={() => onRequestAddTextSlide(milestone.key)}
                className={cn(
                  "h-11 sm:h-14 justify-center text-xs sm:text-base font-semibold text-white",
                  textDisabled
                    ? "bg-blue-600/40 cursor-not-allowed hover:bg-blue-600/40"
                    : "bg-blue-600 hover:bg-blue-700"
                )}
              >
                📄 {t(def.leftButtonLabelKey)} ({counts.text}/{def.leftButtonMax})
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={videoDisabled}
                onClick={() => onRequestAddVideoSlide(milestone.key)}
                className={cn(
                  "h-11 sm:h-14 justify-center text-xs sm:text-base font-semibold border-base-gray",
                  videoDisabled && "opacity-60 cursor-not-allowed"
                )}
              >
                <span className="truncate">
                  🎥 {t("add-video-slide")} ({counts.video}/{def.videoMax})
                </span>
                <span className="ms-1 sm:ms-2 font-semibold hidden sm:inline">{t("required")}</span>
              </Button>

              <Button
                type="button"
                disabled={questionDisabled}
                onClick={() => onRequestAddQuestionSlide(milestone.key)}
                className={cn(
                  "h-11 sm:h-14 justify-center text-xs sm:text-base font-semibold text-white",
                  questionDisabled
                    ? "bg-orange-500/40 cursor-not-allowed hover:bg-orange-500/40"
                    : "bg-orange-500 hover:bg-orange-600"
                )}
              >
                ❓ {t("add-question-slide")} ({counts.question}/{def.questionMax})
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
