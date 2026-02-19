"use client"

import * as React from "react"
import {
  X,
  Trash2,
  HelpCircle,
  Upload,
  CheckCircle2,
  ImageIcon
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/Spinner"
import { toast } from "sonner"
import { uploadImage } from "@/services/instructor/upload.api"
import type { ApiSlide } from "./text-slide-editor-modal"
import { useLocale, useTranslations } from "next-intl"

type Choice = {
  text: string
  image?: string | null
  file?: File | null
  preview?: string | null
}

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  initial?: Partial<ApiSlide> | null
  onSave: (slide: ApiSlide) => void
  onDelete?: () => void
}

const MAX_IMAGE_SIZE = 2 * 1024 * 1024

function ensure3Choices(initial?: any): Choice[] {
  const apiChoices = Array.isArray(initial?.choices) ? initial.choices : []
  const base = apiChoices.slice(0, 3).map((c: any) => ({
    text: String(c?.text ?? ""),
    image: c?.image ?? null,
    file: null,
    preview: c?.image ?? null
  }))

  while (base.length < 3) {
    base.push({ text: "", image: null, file: null, preview: null })
  }
  return base
}

export default function QuestionSlideEditorModal({
  open,
  onOpenChange,
  initial,
  onSave,
  onDelete
}: Props) {
  const [saving, setSaving] = React.useState(false)

  const [questionTitle, setQuestionTitle] = React.useState("")
  const [choices, setChoices] = React.useState<Choice[]>(ensure3Choices())
  const [correctIndex, setCorrectIndex] = React.useState<number>(0)
  const [explanation, setExplanation] = React.useState("")
  const [withImages, setWithImages] = React.useState(true)

  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.question-slide-editor-modal")

  React.useEffect(() => {
    if (!open) return

    setQuestionTitle(String(initial?.question_title ?? ""))
    setChoices(ensure3Choices(initial))
    setCorrectIndex(
      Number.isFinite(Number(initial?.correct_choice))
        ? Number(initial?.correct_choice)
        : 0
    )
    setExplanation(String(initial?.explanation ?? ""))
    // Check if initial has images to determine mode
    const hasInitialImages =
      Array.isArray(initial?.choices) &&
      initial.choices.some((c: any) => c?.image)
    setWithImages(hasInitialImages || !initial?.id)
  }, [open, initial])

  React.useEffect(() => {
    return () => {
      choices.forEach((c) => {
        if (c.preview?.startsWith("blob:")) URL.revokeObjectURL(c.preview)
      })
    }
  }, [open])

  const updateChoice = (i: number, patch: Partial<Choice>) => {
    setChoices((prev) =>
      prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c))
    )
  }

  const onPickChoiceFile = (i: number, file?: File | null) => {
    if (!file) return

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error(t("img-too-large"))
      return
    }

    const preview = URL.createObjectURL(file)
    updateChoice(i, { file, preview })
  }

  const handleSave = async () => {
    // Allow saving with partial content - no validation required

    try {
      setSaving(true)

      const uploadedUrls: Array<string | null> = [null, null, null]

      for (let i = 0; i < 3; i++) {
        const c = choices[i]
        if (c.file) {
          const url = await uploadImage(c.file, "slides")
          uploadedUrls[i] = url
        }
      }

      const finalChoices = choices.map((c, i) => ({
        text: c.text.trim(),
        image: (uploadedUrls[i] ?? c.image ?? null) as string | null
      }))

      const slide: ApiSlide = {
        id: initial?.id,
        title: initial?.title,
        slide_type: "question",
        question_title: questionTitle.trim(),
        choices: finalChoices,
        correct_choice: correctIndex,
        explanation: explanation.trim() || null,
        order: initial?.order
      } as any

      onSave(slide)
      onOpenChange(false)
      toast.success(t("saved"))
    } catch (e: any) {
      toast.error(e?.message ?? t("failed"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir={dir}
        className={cn(
          "task-details-modal",
          "p-0 overflow-hidden bg-white",
          "w-[98vw] sm:w-[95vw] md:w-[90vw] lg:w-[85vw]",
          "!max-w-[98vw] sm:!max-w-[95vw] md:!max-w-[90vw] lg:!max-w-[1100px]",
          "h-[95vh] sm:h-[90vh] flex flex-col gap-0"
        )}
      >
        {/* Header */}
        <DialogHeader className="px-4 sm:px-6 md:px-10 py-4 sm:py-6 md:py-8 border-b border-black/[0.06]">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <DialogTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg md:text-xl font-semibold min-w-0">
              <div
                className={cn(
                  "shrink-0 grid place-items-center",
                  "h-9 w-9 sm:h-10 sm:w-10 rounded-xl",
                  "bg-gradient-to-br from-purple-100 to-purple-50",
                  "border border-purple-200/50",
                  "transition-transform duration-300 hover:scale-105"
                )}
              >
                <HelpCircle className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
              </div>
              <span className="truncate">{t("question-title")}</span>
            </DialogTitle>

            <Button
              type="button"
              variant="ghost"
              className={cn(
                "h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0",
                "bg-slate-100 hover:bg-slate-200",
                "transition-all duration-200 hover:rotate-90"
              )}
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
            </Button>
          </div>
        </DialogHeader>

        {/* Content */}
        <div
          className={cn(
            "flex-1 overflow-y-auto px-4 sm:px-6 md:px-10 py-6 sm:py-8 md:py-10",
            "bg-[radial-gradient(900px_circle_at_20%_10%,color-mix(in_srgb,var(--primary)_8%,transparent),transparent_60%),radial-gradient(900px_circle_at_85%_90%,color-mix(in_srgb,var(--secondary)_10%,transparent),transparent_55%)]"
          )}
        >
          <div className="space-y-6 sm:space-y-8">
            {/* Question title */}
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm sm:text-base font-semibold text-slate-700">
                  {t("question-title")} *
                </label>
                <span className={cn(
                  "text-xs sm:text-sm",
                  questionTitle.length > 164 ? "text-red-500 font-semibold" : "text-slate-400"
                )}>
                  {questionTitle.length}/164
                </span>
              </div>
              <Input
                value={questionTitle}
                onChange={(e) => setQuestionTitle(e.target.value)}
                placeholder={t("question-title-placeholder")}
                required
                maxLength={164}
                className={cn(
                  "h-11 sm:h-12 md:h-14 text-sm sm:text-base md:text-lg",
                  "rounded-xl border-black/[0.08] bg-white",
                  "shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
                  "focus-visible:border-[var(--primary)]/30 focus-visible:ring-2 focus-visible:ring-[var(--primary)]/20",
                  "transition-all duration-200",
                  questionTitle.length > 164 && "border-red-300 focus-visible:border-red-400 focus-visible:ring-red-200"
                )}
              />
              {questionTitle.length > 164 && (
                <p className="text-xs text-red-500 mt-1">
                  Character limit exceeded. Maximum 164 characters allowed.
                </p>
              )}
            </div>

            {/* Choices */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <label className="text-sm sm:text-base font-semibold text-slate-700">
                  {t("choices-title")} *
                </label>

                {/* Question Type Toggle */}
                <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      if (!withImages) {
                        setChoices((prev) =>
                          prev.map((c) => ({
                            ...c,
                            text: ""
                          }))
                        )
                      }
                      setWithImages(true)
                    }}
                    className={cn(
                      "flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200",
                      withImages
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span className="hidden sm:inline">{t("with-images")}</span>
                    <span className="sm:hidden">{t("images")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (withImages) {
                        setChoices((prev) =>
                          prev.map((c) => {
                            if (c.preview?.startsWith("blob:")) {
                              URL.revokeObjectURL(c.preview)
                            }
                            return {
                              ...c,
                              image: null,
                              file: null,
                              preview: null
                            }
                          })
                        )
                      }
                      setWithImages(false)
                    }}
                    className={cn(
                      "flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200",
                      !withImages
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span className="hidden sm:inline">{t("text-only")}</span>
                    <span className="sm:hidden">{t("text")}</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:gap-5 md:gap-6">
                {choices.map((c, i) => {
                  const isCorrect = correctIndex === i
                  const hasImage = !!(c.preview || c.image)

                  return (
                    <div
                      key={i}
                      className={cn(
                        "group/card rounded-2xl overflow-hidden",
                        "border-2 transition-all duration-300",
                        "shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.03)]",
                        isCorrect
                          ? "border-green-400 bg-gradient-to-br from-green-50/80 to-emerald-50/50 shadow-green-100/50"
                          : "border-black/[0.08] bg-white hover:border-[var(--primary)]/20 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                      )}
                    >
                      {/* Choice Header */}
                      <div
                        className={cn(
                          "px-4 sm:px-5 py-3 sm:py-4 flex items-center gap-3",
                          "border-b transition-colors duration-300",
                          isCorrect
                            ? "border-green-200/50 bg-green-50/50"
                            : "border-black/[0.04]"
                        )}
                      >
                        <label className="flex items-center gap-3 cursor-pointer flex-1">
                          <div className="relative">
                            <input
                              type="radio"
                              name="correctChoice"
                              checked={isCorrect}
                              onChange={() => setCorrectIndex(i)}
                              className="sr-only peer"
                            />
                            <div
                              className={cn(
                                "w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 transition-all duration-200",
                                "flex items-center justify-center",
                                isCorrect
                                  ? "border-green-500 bg-green-500"
                                  : "border-slate-300 bg-white peer-hover:border-green-400"
                              )}
                            >
                              {isCorrect && (
                                <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-white animate-in zoom-in-50 duration-200" />
                              )}
                            </div>
                          </div>

                          <span
                            className={cn(
                              "text-sm sm:text-base font-semibold transition-colors duration-200",
                              isCorrect ? "text-green-700" : "text-slate-700"
                            )}
                          >
                            {t("choice-label", { n: i + 1 })}
                            {isCorrect && (
                              <span className="ms-2 text-green-600 animate-in fade-in slide-in-from-left-2 duration-200">
                                {t("choice-correct")}
                              </span>
                            )}
                          </span>
                        </label>

                        {/* Image status indicator - only show when withImages */}
                        {withImages && (
                          <div
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium transition-all duration-200",
                              hasImage
                                ? "bg-green-100 text-green-700"
                                : "bg-amber-100 text-amber-700"
                            )}
                          >
                            {hasImage
                              ? t("image-uploaded")
                              : t("image-required-badge")}
                          </div>
                        )}
                      </div>

                      <div
                        className={cn(
                          "p-4 sm:p-5",
                          withImages ? "space-y-4" : ""
                        )}
                      >
                        {/* Upload Area - only show when withImages */}
                        {withImages && (
                          <label
                            className={cn(
                              "relative block cursor-pointer",
                              "h-[140px] sm:h-[160px] md:h-[180px] rounded-xl",
                              "border-2 border-dashed transition-all duration-300",
                              "flex flex-col items-center justify-center gap-2 sm:gap-3",
                              hasImage
                                ? "border-transparent bg-slate-50/50"
                                : cn(
                                    "border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100/80",
                                    "hover:border-[var(--primary)]/40 hover:bg-[var(--primary)]/[0.02]",
                                    "group-hover/card:border-[var(--primary)]/30"
                                  )
                            )}
                          >
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={(e) =>
                                onPickChoiceFile(i, e.target.files?.[0] ?? null)
                              }
                            />

                            {c.preview ? (
                              <div className="relative w-full h-full flex items-center justify-center p-3">
                                <img
                                  src={c.preview}
                                  alt="choice preview"
                                  className="max-h-full max-w-full object-contain rounded-lg shadow-sm transition-transform duration-300 group-hover/card:scale-[1.02]"
                                />
                                {/* Hover overlay */}
                                <div
                                  className={cn(
                                    "absolute inset-3 rounded-lg bg-black/40 backdrop-blur-[2px]",
                                    "flex items-center justify-center",
                                    "opacity-0 group-hover/card:opacity-100",
                                    "transition-opacity duration-300"
                                  )}
                                >
                                  <div
                                    className={cn(
                                      "px-4 py-2 rounded-full",
                                      "bg-white/90 backdrop-blur",
                                      "text-sm font-medium text-slate-700",
                                      "flex items-center gap-2",
                                      "transform scale-95 group-hover/card:scale-100",
                                      "transition-transform duration-300"
                                    )}
                                  >
                                    <Upload className="w-4 h-4" />
                                    {t("change-image")}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div
                                  className={cn(
                                    "w-12 h-12 sm:w-14 sm:h-14 rounded-2xl",
                                    "bg-white border border-black/[0.06]",
                                    "shadow-sm",
                                    "flex items-center justify-center",
                                    "transition-all duration-300",
                                    "group-hover/card:scale-105 group-hover/card:shadow-md"
                                  )}
                                >
                                  <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover/card:text-[var(--primary)] transition-colors duration-200" />
                                </div>
                                <div className="text-center px-4">
                                  <div className="text-sm sm:text-base font-medium text-slate-600">
                                    {t("upload-title")}
                                  </div>
                                  <div className="mt-1 text-xs sm:text-sm text-slate-400">
                                    {t("upload-hint")}
                                  </div>
                                </div>
                              </>
                            )}
                          </label>
                        )}

                        {/* Choice text - required when text-only, optional when with images */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-slate-500">Choice text</span>
                            <span className={cn(
                              "text-xs",
                              c.text.length > 164 ? "text-red-500 font-semibold" : "text-slate-400"
                            )}>
                              {c.text.length}/164
                            </span>
                          </div>
                          <Input
                            value={c.text}
                            onChange={(e) =>
                              updateChoice(i, { text: e.target.value })
                            }
                            placeholder={
                              withImages
                                ? t("choice-text-placeholder", { n: i + 1 })
                                : t("choice-text-required-placeholder", {
                                    n: i + 1
                                  })
                            }
                            required={!withImages}
                            maxLength={164}
                            className={cn(
                              "text-sm sm:text-base",
                              "rounded-lg border-black/[0.06]",
                              "focus-visible:bg-white focus-visible:border-[var(--primary)]/30",
                              "focus-visible:ring-2 focus-visible:ring-[var(--primary)]/20",
                              "transition-all duration-200",
                              withImages
                                ? "h-10 sm:h-11 bg-slate-50/50"
                                : "h-12 sm:h-14 bg-white",
                              c.text.length > 164 && "border-red-300 focus-visible:border-red-400 focus-visible:ring-red-200"
                            )}
                          />
                          {c.text.length > 164 && (
                            <p className="text-xs text-red-500">
                              Character limit exceeded
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm sm:text-base font-semibold text-slate-700">
                  {t("explanation-title")}
                </label>
                <span className={cn(
                  "text-xs sm:text-sm",
                  explanation.length > 264 ? "text-red-500 font-semibold" : "text-slate-400"
                )}>
                  {explanation.length}/264
                </span>
              </div>
              <textarea
                className={cn(
                  "w-full rounded-xl border border-black/[0.08] bg-white",
                  "px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base md:text-lg",
                  "shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
                  "focus-visible:border-[var(--primary)]/30 focus-visible:ring-2 focus-visible:ring-[var(--primary)]/20",
                  "outline-none transition-all duration-200 resize-none",
                  explanation.length > 264 && "border-red-300 focus-visible:border-red-400 focus-visible:ring-red-200"
                )}
                rows={4}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder={t("explanation-placeholder")}
                maxLength={264}
              />
              {explanation.length > 264 && (
                <p className="text-xs text-red-500 mt-1">
                  Character limit exceeded. Maximum 264 characters allowed.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={cn(
            "border-t border-black/[0.06] bg-white",
            "px-4 sm:px-6 md:px-10 py-4 sm:py-5",
            "flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4"
          )}
        >
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              className={cn(
                "h-10 sm:h-11 md:h-12 px-4 sm:px-6 rounded-xl",
                "text-red-600 hover:text-red-700 hover:bg-red-50",
                "text-sm sm:text-base font-medium",
                "transition-all duration-200"
              )}
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4 sm:h-5 sm:w-5 me-2" />
              {t("delete")}
            </Button>
          )}

          <Button
            type="button"
            className={cn(
              "h-10 sm:h-11 md:h-12 px-8 sm:px-12 rounded-xl",
              "bg-[var(--primary)] hover:bg-[var(--primary)]/90",
              "text-white text-sm sm:text-base md:text-lg font-semibold",
              "shadow-[0_1px_2px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.1)]",
              "hover:shadow-[0_4px_16px_rgba(0,0,0,0.15)]",
              "transition-all duration-300",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              !onDelete && "w-full sm:w-auto sm:ms-auto"
            )}
            onClick={handleSave}
            // disabled={!canSave || saving}
          >
            {saving && <Spinner className="h-4 w-4 sm:h-5 sm:w-5 me-2" />}
            {saving ? t("saving") : t("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}