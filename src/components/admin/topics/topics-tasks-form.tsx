"use client"

import * as React from "react"
import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form"
import { Card, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"
import { Reorder } from "framer-motion"

import TopicSection from "./topic-section"
import { CourseMapFormValues } from "@/types/admin/courses/coursesTypes"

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
  form,
  showCourseName = false
}: {
  form: UseFormReturn<CourseMapFormValues>
  showCourseName?: boolean
}) {
  const { control, handleSubmit } = form
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")
  const tCoursesPage = useTranslations("adminInstructorShell.courses-page")

  const topicsFA = useFieldArray({ control, name: "topics" })

  const [openTopicId, setOpenTopicId] = React.useState<string | null>(null)
  const [topicDraft, setTopicDraft] = React.useState({ name: "", value: "" })
  const [topicErrors, setTopicErrors] = React.useState<{
    name?: TopicErrorKey
    value?: TopicErrorKey
  }>({})

  const addTopic = () => {
    const name = topicDraft.name.trim()
    if (!name) {
      setTopicErrors({ name: "required-field" })
      return
    }

    topicsFA.append({ name, tasks: [] })
    setTopicDraft({ name: "", value: "" })
    setTopicErrors({})
  }

  const onSubmit = (values: CourseMapFormValues) => {
    console.log("SUBMIT", values)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
      {/* Course Name - only shown on edit */}
      {showCourseName && (
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="text-sm font-semibold">
                {tCoursesPage("course-name")}
              </div>
              <Controller
                control={control}
                name="name"
                render={({ field }) => (
                  <Input
                    {...field}
                    placeholder={tCoursesPage("course-name-placeholder")}
                    className={cn(
                      "text-md placeholder:text-secondary-foreground",
                      "border-secondary-foreground",
                      "focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-0",
                      "focus-visible:border-black focus-visible:ring-1 focus-visible:ring-black focus-visible:ring-offset-0"
                    )}
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add New Topic */}
      <Card className="rounded-2xl">
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-12 space-y-2 min-w-0">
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

            {/* <div className="sm:col-span-4 space-y-2 min-w-0">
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
            </div> */}

            <div className="sm:col-span-12">
              <Button
                type="button"
                className="w-full gap-2 bg-primary hover:bg-black"
                onClick={addTopic}
              >
                <Plus className="h-4 w-4" /> {tAddTopic("add")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Reorder.Group
        axis="y"
        values={topicsFA.fields}
        onReorder={(newOrder) => {
          const reorderedTopics = newOrder.map((item) => {
            const index = topicsFA.fields.findIndex((f) => f.id === item.id)
            return topicsFA.fields[index]
          })
          topicsFA.replace(reorderedTopics as any)
        }}
        className="space-y-3"
      >
        {topicsFA.fields.map((topicField, topicIndex) => (
          <Reorder.Item
            key={topicField.id}
            value={topicField}
            layout="position"
            className="cursor-move"
          >
            <TopicSection
              topicId={topicField.id}
              topicIndex={topicIndex}
              control={control}
              removeTopic={topicsFA.remove}
              isOpen={openTopicId === topicField.id}
              onToggle={() => {
                setOpenTopicId(
                  openTopicId === topicField.id ? null : topicField.id
                )
              }}
            />
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </form>
  )
}
