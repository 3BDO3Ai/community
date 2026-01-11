"use client"

import * as React from "react"
import { X, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import Spinner from "@/components/ui/Spinner-1"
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
      toast.error("Image must be <= 2MB")
      return
    }

    const preview = URL.createObjectURL(file)
    updateChoice(i, { file, preview })
  }

  const canSave =
    questionTitle.trim().length > 0 &&
    choices.every((c) => c.text.trim().length > 0) &&
    correctIndex >= 0 &&
    correctIndex <= 2

  const handleSave = async () => {
    if (!canSave) return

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
      toast.success("Question saved")
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to save question")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir={dir}
        className={cn(
          "p-0 overflow-hidden bg-white",
          "w-[95vw] !max-w-[95vw] sm:!max-w-[95vw] lg:!max-w-[1100px]",
          "h-[90vh] flex flex-col gap-0"
        )}
      >
        {/* Top bar */}
        <div className="px-8 py-6 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            className="h-14 w-20 rounded-xl border-base-gray"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-6 w-6" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-10 pb-10">
          <div className="space-y-8">
            {/* Question title */}
            <div className="space-y-2">
              <div className="text-xl font-medium">{t("question-title")} *</div>

              <Input
                value={questionTitle}
                onChange={(e) => setQuestionTitle(e.target.value)}
                placeholder={t("question-title-placeholder")}
                className="h-14 text-lg"
              />
            </div>

            {/* Choices */}
            <div className="space-y-3">
              <div className="text-xl font-medium">{t("choices-title")}</div>

              <div className="space-y-4">
                {choices.map((c, i) => {
                  const isCorrect = correctIndex === i

                  return (
                    <div
                      key={i}
                      className={cn(
                        "rounded-2xl border p-5",
                        isCorrect
                          ? "border-green-500 bg-green-50/40"
                          : "border-base-gray bg-white"
                      )}
                    >
                      <label className="flex items-center gap-3 text-lg font-semibold">
                        <input
                          type="radio"
                          name="correctChoice"
                          checked={isCorrect}
                          onChange={() => setCorrectIndex(i)}
                          className="h-5 w-5"
                        />

                        <span>
                          {t("choice-label", { n: i + 1 })}{" "}
                          {isCorrect ? t("choice-correct") : ""}
                        </span>
                      </label>

                      {/* Upload */}
                      <div className="mt-4">
                        <label
                          className={cn(
                            "block rounded-2xl border-2 border-dashed border-base-gray",
                            "h-[180px] cursor-pointer",
                            "flex flex-col items-center justify-center gap-2 text-center"
                          )}
                        >
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*,.pdf"
                            onChange={(e) =>
                              onPickChoiceFile(i, e.target.files?.[0] ?? null)
                            }
                          />

                          {c.preview ? (
                            <img
                              src={c.preview}
                              alt="choice preview"
                              className="max-h-[140px] max-w-[90%] object-contain"
                            />
                          ) : (
                            <>
                              <div className="text-4xl">📤</div>
                              <div className="text-base text-muted-foreground">
                                {t("upload-title")}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {t("upload-hint")}
                              </div>
                            </>
                          )}
                        </label>
                      </div>

                      {/* Choice text */}
                      <div className="mt-4">
                        <Input
                          value={c.text}
                          onChange={(e) =>
                            updateChoice(i, { text: e.target.value })
                          }
                          placeholder={t("choice-text-placeholder", {
                            n: i + 1
                          })}
                          className="h-14 text-lg"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-2">
              <div className="text-xl font-medium">
                {t("explanation-title")}
              </div>

              <textarea
                className={cn(
                  "w-full rounded-xl border border-base-gray bg-white px-5 py-4 text-lg",
                  "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 outline-none"
                )}
                rows={6}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder={t("explanation-placeholder")}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-base-gray px-10 py-6 flex items-center justify-between">
          <Button
            type="button"
            className="h-14 px-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xl"
            onClick={onDelete}
            disabled={!onDelete}
          >
            <Trash2 className="h-5 w-5 mr-2" />
            {t("delete")}
          </Button>

          <Button
            type="button"
            className="h-14 px-16 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-2xl"
            onClick={handleSave}
            disabled={!canSave || saving}
          >
            <span className="inline-flex w-6 justify-center">
              {saving ? <Spinner className="h-5 w-5" /> : null}
            </span>
            {saving ? t("saving") : t("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
