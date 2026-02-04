"use client"

import * as React from "react"
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type UseFieldArrayRemove
} from "react-hook-form"
import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileText,
  Plus,
  Trash2
} from "lucide-react"
import { cn } from "@/lib/utils"

import { Card, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel
} from "@/components/ui/select"
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent
} from "@/components/ui/collapsible"

import { clampInt1to10, blockNonIntKeys } from "./topics-tasks-form"
import { useTranslations } from "next-intl"
import {
  CourseMapFormValues,
  TopicLevel
} from "@/types/admin/courses/coursesTypes"

const LEVELS: { value: TopicLevel; label: string }[] = [
  { value: "beginner", label: "beginner" },
  { value: "intermediate", label: "intermediate" },
  { value: "advanced", label: "advanced" }
]

const selectTriggerClass =
  "text-md placeholder:text-secondary-foreground" +
  "border-secondary-foreground" +
  "focus:border-black" +
  "focus-visible:border-black "

const selectContentClass =
  "w-[--radix-select-trigger-width] rounded-sm border-border bg-white p-1 shadow-lg"

const selectItemClass =
  "relative flex w-full cursor-pointer select-none items-center rounded-lg px-3 py-2 text-sm outline-none " +
  "data-[highlighted]:bg-muted data-[highlighted]:text-foreground " +
  "data-[state=checked]:bg-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-50"

function levelBorder(level: TopicLevel) {
  switch (level) {
    case "beginner":
      return "border-[#F92339]/50"
    case "intermediate":
      return "border-[#FED815]/50"
    case "advanced":
      return "border-[#39E054]/60"
    default:
      return "border-border"
  }
}

export default function TopicSection({
  topicId: _topicId,
  topicIndex,
  control,
  removeTopic,
  isOpen,
  onToggle
}: {
  topicId: string
  topicIndex: number
  control: Control<CourseMapFormValues>
  removeTopic: UseFieldArrayRemove
  isOpen: boolean
  onToggle: () => void
}) {
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")

  const tasksFA = useFieldArray({
    control,
    name: `topics.${topicIndex}.tasks`
  })

  const topic = useWatch({ control, name: `topics.${topicIndex}` })
  const tasksCount = topic?.tasks?.length ?? 0

  const [taskDraft, setTaskDraft] = React.useState<{
    name: string
    level: TopicLevel
    value: string
  }>({ name: "", level: "advanced", value: "" })

  const [taskErrors, setTaskErrors] = React.useState<{
    name?: string
    level?: string
    value?: string
  }>({})

  const addTask = () => {
    const errors: { name?: string; level?: string; value?: string } = {}

    const name = taskDraft.name.trim()
    const level = taskDraft.level
    const valueStr = clampInt1to10(taskDraft.value)

    if (!name) errors.name = "This field is required"
    if (!level) errors.level = "This field is required"

    if (!valueStr) {
      errors.value = "This field is required"
    } else {
      const n = Number(valueStr)
      if (!Number.isFinite(n) || n < 1 || n > 10) {
        errors.value = "Value must be an integer from 1 to 10"
      }
    }

    setTaskErrors(errors)
    if (Object.keys(errors).length > 0) return

    tasksFA.append({
      id: Date.now(),
      name,
      level,
      value: Number(valueStr),
      type: "slide_lesson",
      has_content: false
    })

    setTaskDraft((p) => ({ ...p, name: "", value: "" }))
    setTaskErrors({})
  }

  return (
    <Card className="shadow-none border border-base-gray ">
      <CardContent className="p-4">
        <Collapsible open={isOpen} onOpenChange={onToggle}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 flex-1">
              <CollapsibleTrigger asChild>
                <button type="button" className="shrink-0">
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </CollapsibleTrigger>

              <div className="flex-1 min-w-0">
                <Controller
                  control={control}
                  name={`topics.${topicIndex}.name`}
                  render={({ field }) => (
                    <div className="flex items-center gap-2">
                      <Input
                        {...field}
                        placeholder={tAddTopic("topic-name-placeholder")}
                        className={cn(
                          "h-8 text-sm font-semibold",
                          "border-transparent bg-transparent",
                          "hover:border-secondary-foreground hover:bg-white",
                          "focus:border-black focus:bg-white focus:ring-1 focus:ring-black"
                        )}
                      />
                      <span className="shrink-0 text-sm text-secondary-foreground">
                        ({tasksCount} {tAddTopic("tasks")})
                      </span>
                    </div>
                  )}
                />
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeTopic(topicIndex)}
              className="shrink-0 text-secondary-foreground"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>

          <CollapsibleContent className="mt-4 space-y-4 data-[state=closed]:hidden data-[state=open]:block">
            <Card className="rounded-2xl border border-orange-400/60">
              <CardContent className="p-4 space-y-3">
                <div className="flex gap-2">
                  <ClipboardList className="text-secondary" />
                  <div className="font-semibold">
                    {tAddTopic("add-new-task")}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">
                    {tAddTopic("task-name")}
                  </div>
                  <Input
                    className={cn(
                      "text-md placeholder:text-secondary-foreground",
                      "border-secondary-foreground",
                      "focus:border-black focus:ring-2 focus:ring-black focus:ring-offset-0",
                      "focus-visible:border-black focus-visible:ring-1 focus-visible:ring-black focus-visible:ring-offset-0"
                    )}
                    value={taskDraft.name}
                    onChange={(e) => {
                      setTaskDraft((p) => ({ ...p, name: e.target.value }))
                      if (taskErrors.name) {
                        setTaskErrors((p) => ({ ...p, name: undefined }))
                      }
                    }}
                    placeholder={tAddTopic("task-name-placeholder")}
                  />
                  {taskErrors.name ? (
                    <p className="text-xs text-destructive">
                      {taskErrors.name}
                    </p>
                  ) : null}
                </div>

                <div className="w-full">
                  <div className="flex flex-col md:flex-row gap-2 ">
                    <div className="w-full">
                      <div className="text-sm font-medium">
                        {tAddTopic("select-level")}
                      </div>

                      <Select
                        value={taskDraft.level}
                        onValueChange={(v) => {
                          setTaskDraft((p) => ({
                            ...p,
                            level: v as TopicLevel
                          }))
                          if (taskErrors.level)
                            setTaskErrors((p) => ({ ...p, level: undefined }))
                        }}
                      >
                        <SelectTrigger className={selectTriggerClass}>
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent
                          className={selectContentClass}
                          sideOffset={6}
                        >
                          <SelectGroup>
                            <SelectLabel>{tAddTopic("levels")}</SelectLabel>

                            {LEVELS.map((l) => (
                              <SelectItem
                                key={l.value}
                                value={l.value}
                                className={selectItemClass}
                              >
                                {tAddTopic(l.label)}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>

                      <p className="min-h-4 text-xs text-destructive">
                        {taskErrors.level ?? "\u00A0"}
                      </p>
                    </div>

                    <div className="w-full">
                      <div className="text-sm font-medium">
                        {tAddTopic("value")}
                      </div>
                      <Input
                        type="number"
                        min={1}
                        max={10}
                        step={1}
                        className="h-9 w-full rounded-md border border-border bg-white px-4 text-base shadow-none focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-0"
                        inputMode="numeric"
                        value={taskDraft.value}
                        onKeyDown={blockNonIntKeys}
                        onChange={(e) => {
                          setTaskDraft((p) => ({
                            ...p,
                            value: clampInt1to10(e.target.value)
                          }))
                          if (taskErrors.value) {
                            setTaskErrors((p) => ({ ...p, value: undefined }))
                          }
                        }}
                        placeholder={tAddTopic("task-value-placeholder")}
                      />
                      {taskErrors.value ? (
                        <p className="text-xs text-destructive">
                          {taskErrors.value}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="w-full">
                    <Button
                      type="button"
                      className="w-full gap-2 bg-secondary text-white hover:bg-secondary/90"
                      onClick={addTask}
                    >
                      <Plus className="h-4 w-4" /> {tAddTopic("add-task")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {tasksFA.fields.map((task, taskIndex) => {
                const taskPath =
                  `topics.${topicIndex}.tasks.${taskIndex}` as const

                const currentLevel =
                  (topic?.tasks?.[taskIndex]?.level as TopicLevel) ?? "advanced"

                return (
                  <Card
                    key={task.id}
                    className={cn(
                      "rounded-2xl border bg-white shadow-none hover:bg-muted/10",
                      levelBorder(currentLevel)
                    )}
                  >
                    <CardContent className="p-4 space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2 flex-1">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-primary/15 bg-primary/5">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>

                          <Controller
                            control={control}
                            name={`${taskPath}.name`}
                            render={({ field }) => (
                              <Input
                                {...field}
                                placeholder={tAddTopic("task-name-placeholder")}
                                className={cn(
                                  "h-8 text-sm font-semibold text-primary flex-1",
                                  "border-transparent bg-transparent",
                                  "hover:border-secondary-foreground hover:bg-white",
                                  "focus:border-black focus:bg-white focus:ring-1 focus:ring-black"
                                )}
                              />
                            )}
                          />
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="shrink-0 text-secondary-foreground hover:text-destructive"
                          onClick={() => tasksFA.remove(taskIndex)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Fields */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-start">
                        <div className="sm:col-span-8">
                          <Controller
                            control={control}
                            name={`${taskPath}.level`}
                            rules={{ required: "This field is required" }}
                            render={({ field, fieldState }) => (
                              <div className="flex flex-col gap-2">
                                <div className="text-sm font-medium">
                                  {tAddTopic("level")}
                                </div>

                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                >
                                  <SelectTrigger className={selectTriggerClass}>
                                    <SelectValue placeholder="Select Topic level..." />
                                  </SelectTrigger>

                                  <SelectContent
                                    className={selectContentClass}
                                    sideOffset={6}
                                  >
                                    <SelectGroup>
                                      <SelectLabel>
                                        {tAddTopic("levels")}
                                      </SelectLabel>
                                      {LEVELS.map((l) => (
                                        <SelectItem
                                          key={l.value}
                                          value={l.value}
                                          className={selectItemClass}
                                        >
                                          {tAddTopic(l.label)}
                                        </SelectItem>
                                      ))}
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>

                                <p
                                  className={cn(
                                    "min-h-4 text-xs",
                                    fieldState.error?.message
                                      ? "text-destructive"
                                      : "text-transparent"
                                  )}
                                >
                                  {fieldState.error?.message ?? "\u00A0"}
                                </p>
                              </div>
                            )}
                          />
                        </div>

                        {/* Value */}
                        <div className="sm:col-span-4">
                          <Controller
                            control={control}
                            name={`${taskPath}.value`}
                            rules={{
                              required: "This field is required",
                              min: { value: 1, message: "Min is 1" },
                              max: { value: 10, message: "Max is 10" }
                            }}
                            render={({ field, fieldState }) => (
                              <div className="flex flex-col gap-2">
                                <div className="text-sm font-medium">
                                  {tAddTopic("value")}
                                </div>

                                <Input
                                  className="h-9"
                                  type="number"
                                  min={1}
                                  max={10}
                                  step={1}
                                  inputMode="numeric"
                                  value={
                                    field.value === undefined
                                      ? ""
                                      : String(field.value)
                                  }
                                  onKeyDown={blockNonIntKeys}
                                  onChange={(e) => {
                                    const v = clampInt1to10(e.target.value)
                                    if (v === "")
                                      return field.onChange(undefined)
                                    field.onChange(Number(v))
                                  }}
                                  onBlur={() => {
                                    const n = Number(field.value)
                                    if (!Number.isFinite(n)) return
                                    field.onChange(
                                      Math.min(10, Math.max(1, Math.trunc(n)))
                                    )
                                  }}
                                  placeholder="1–10"
                                />

                                <p
                                  className={cn(
                                    "min-h-4 text-xs",
                                    fieldState.error?.message
                                      ? "text-destructive"
                                      : "text-transparent"
                                  )}
                                >
                                  {fieldState.error?.message ?? "\u00A0"}
                                </p>
                              </div>
                            )}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  )
}
