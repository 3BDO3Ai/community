"use client"

import * as React from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus } from "lucide-react"

import TopicSection from "./topic-section"
import { cn } from "@/lib/utils"

export type TopicLevel = "beginner" | "intermediate" | "advanced"

export type Task = {
  name: string
  level: TopicLevel
  value: number // 1..10
}

export type Topic = {
  name: string
  value: number // 1..10 (topic value)
  tasks: Task[]
}

export type FormValues = {
  topics: Topic[]
}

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
export default function TopicsTasksForm() {
  const form = useForm<FormValues>({
    defaultValues: { topics: [] },
    mode: "onChange"
  })

  const { control, handleSubmit } = form

  const topicsFA = useFieldArray({
    control,
    name: "topics"
  })

  const [topicDraft, setTopicDraft] = React.useState({ name: "", value: "" })
  const [topicErrors, setTopicErrors] = React.useState<{
    name?: string
    value?: string
  }>({})

  const addTopic = () => {
    const errors: { name?: string; value?: string } = {}

    const name = topicDraft.name.trim()
    const valueStr = clampInt1to10(topicDraft.value)

    if (!name) errors.name = "This field is required"

    if (!valueStr) {
      errors.value = "This field is required"
    } else {
      const n = Number(valueStr)
      if (!Number.isFinite(n) || n < 1 || n > 10) {
        errors.value = "Value must be an integer from 1 to 10"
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
              <div className="text-sm font-semibold">Add New Topic</div>

              <Input
                value={topicDraft.name}
                onChange={(e) => {
                  setTopicDraft((p) => ({ ...p, name: e.target.value }))
                  if (topicErrors.name)
                    setTopicErrors((p) => ({ ...p, name: undefined }))
                }}
                placeholder="e.g Figma Variables"
              />

              {/* ✅ reserve space always */}
              <p
                className={cn(
                  "min-h-4 text-xs",
                  topicErrors.name ? "text-destructive" : "text-transparent"
                )}
              >
                {topicErrors.name ?? "\u00A0"}
              </p>
            </div>

            <div className="sm:col-span-4 space-y-2 min-w-0">
              <div className="text-sm font-semibold">Value</div>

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
                placeholder="value (1–10)"
              />

              {/* ✅ reserve space always */}
              <p
                className={cn(
                  "min-h-4 text-xs",
                  topicErrors.value ? "text-destructive" : "text-transparent"
                )}
              >
                {topicErrors.value ?? "\u00A0"}
              </p>
            </div>

            <div className="sm:col-span-12">
              <Button
                type="button"
                className="w-full gap-2 bg-black"
                onClick={addTopic}
              >
                <Plus className="h-4 w-4" /> Add new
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
