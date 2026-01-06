"use client"

import * as React from "react"
import { useFieldArray, type UseFormReturn } from "react-hook-form"
import { Card, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

import TopicSection from "./topic-section"

export type TopicLevel = "beginner" | "intermediate" | "advanced"

export type Task = { name: string; level: TopicLevel; value: number }
export type Topic = { name: string; value: number; tasks: Task[] }
export type FormValues = { topics: Topic[] }

export function clampInt1to10(v: string) {
  if (v === "") return ""
  const digits = v.replace(/[^\d]/g, "")
  const n = parseInt(digits, 10)
  if (Number.isNaN(n)) return ""
  return String(Math.min(10, Math.max(1, n)))
}

export function blockNonIntKeys(e: React.KeyboardEvent<HTMLInputElement>) {
  const blocked = ["e", "E", "+", "-", ".", ","]
  if (blocked.includes(e.key)) e.preventDefault()
}

type TopicErrorKey = "required-field" | "value-must-be-integer"

export default function TopicsTasksForm({
  form
}: {
  form: UseFormReturn<FormValues>
}) {
  const { control, handleSubmit } = form
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")

  const topicsFA = useFieldArray({ control, name: "topics" })

  const [topicDraft, setTopicDraft] = React.useState({ name: "", value: "" })
  const [topicErrors, setTopicErrors] = React.useState<{
    name?: TopicErrorKey
    value?: TopicErrorKey
  }>({})

  const addTopic = () => {
    const errors: { name?: TopicErrorKey; value?: TopicErrorKey } = {}

    const name = topicDraft.name.trim()
    const valueStr = clampInt1to10(topicDraft.value)

    if (!name) errors.name = "required-field"

    if (!valueStr) {
      errors.value = "required-field"
    } else {
      const n = Number(valueStr)
      if (!Number.isFinite(n) || n < 1 || n > 10) {
        errors.value = "value-must-be-integer"
      }
    }

    setTopicErrors(errors)
    if (Object.keys(errors).length > 0) return

    topicsFA.append({ name, value: Number(valueStr), tasks: [] })
    setTopicDraft({ name: "", value: "" })
    setTopicErrors({})
  }

  const onSubmit = (values: FormValues) => {
    console.log("SUBMIT", values)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
      <Card className="rounded-2xl">
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-8 space-y-2 min-w-0">
              <div className="text-sm font-semibold">
                {tAddTopic("add-new-topic")}
              </div>

              <Input
                value={topicDraft.name}
                onChange={(e) => {
                  setTopicDraft((p) => ({ ...p, name: e.target.value }))
                  if (topicErrors.name)
                    setTopicErrors((p) => ({ ...p, name: undefined }))
                }}
                placeholder={tAddTopic("topic-name-placeholder")}
              />

              <p
                className={cn(
                  "min-h-4 text-xs",
                  topicErrors.name ? "text-destructive" : "text-transparent"
                )}
              >
                {topicErrors.name ? tAddTopic(topicErrors.name) : "\u00A0"}
              </p>
            </div>

            <div className="sm:col-span-4 space-y-2 min-w-0">
              <div className="text-sm font-semibold">
                {tAddTopic("topic-value")}
              </div>

              <Input
                type="number"
                min={1}
                max={10}
                step={1}
                inputMode="numeric"
                value={topicDraft.value}
                onKeyDown={blockNonIntKeys}
                onChange={(e) => {
                  setTopicDraft((p) => ({
                    ...p,
                    value: clampInt1to10(e.target.value)
                  }))
                  if (topicErrors.value)
                    setTopicErrors((p) => ({ ...p, value: undefined }))
                }}
                placeholder={tAddTopic("topic-value-placeholder")}
              />

              <p
                className={cn(
                  "min-h-4 text-xs",
                  topicErrors.value ? "text-destructive" : "text-transparent"
                )}
              >
                {topicErrors.value ? tAddTopic(topicErrors.value) : "\u00A0"}
              </p>
            </div>

            <div className="sm:col-span-12">
              <Button
                type="button"
                className="w-full gap-2 bg-black"
                onClick={addTopic}
              >
                <Plus className="h-4 w-4" /> {tAddTopic("add-new")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {topicsFA.fields.map((topicField, topicIndex) => (
          <TopicSection
            key={topicField.id}
            topicId={topicField.id}
            topicIndex={topicIndex}
            control={control}
            removeTopic={topicsFA.remove}
          />
        ))}
      </div>
    </form>
  )
}
