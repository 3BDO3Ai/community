"use client"

import React, { useMemo, useRef, useState } from "react"
import { motion } from "framer-motion"
import { ChevronDown, ArrowRight } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import Link from "next/link"
import Image from "next/image"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

import TasksProgress from "./TasksProgress"
import type { Course, Chapter, Lesson } from "@/types/Course"

interface CourseDetailsCardProps {
  courseData: Course
  courseId: string
  activeChapterId: number | null
  onChapterChange: (chapterId: number) => void
  activeTaskId?: number | null
}

const CourseDetailsCard = ({
  courseData,
  courseId,
  activeChapterId,
  onChapterChange,
  activeTaskId
}: CourseDetailsCardProps) => {
  const t = useTranslations("courseDetails")
  const locale = useLocale()
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const [level, setLevel] = useState("All")
  const tasksSectionRef = useRef<HTMLDivElement | null>(null)

  const activeChapter = useMemo(() => {
    return (
      courseData.chapters.find((chapter) => chapter.id === activeChapterId) ||
      courseData.chapters[0] ||
      null
    )
  }, [courseData.chapters, activeChapterId])

  const levelOptions = useMemo(
    () => [
      { value: "All", label: t("levelOptions.all") },
      { value: "Beginner", label: t("levelOptions.beginner") },
      { value: "Intermediate", label: t("levelOptions.intermediate") },
      { value: "Advanced", label: t("levelOptions.advanced") }
    ],
    [t]
  )

  const handleChapterChange = (chapterId: number) => {
    onChapterChange(chapterId)

    // Keep navigation feeling continuous by moving the viewport to tasks.
    requestAnimationFrame(() => {
      tasksSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      })
    })
  }

  return (
    <div className="min-h-screen bg-white pt-10  max-w-360 mx-auto px-10 py-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-muted-foreground mb-6">
        <Link href={`/${locale}`} className="hover:text-foreground">
          {t("breadcrumb.home")}
        </Link>
        <span className="mx-2">›</span>
        <Link href={`/${locale}/courses`} className="hover:text-foreground">
          {t("breadcrumb.courses")}
        </Link>
        <span className="mx-2">›</span>
        <span className="text-foreground font-medium">{courseData.title}</span>
      </nav>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="border border-gray-200 rounded-xl p-6 bg-white"
        >
          <div className="flex gap-6">
            <div className="w-[140px] h-[140px] rounded-xl border border-gray-200 flex items-center justify-center">
              <Image
                src={courseData.thumbnail || courseData.image || "/images/Logo.png"}
                alt={courseData.title}
                width={96}
                height={96}
                className="object-contain"
              />
            </div>

            <div className="flex-1 space-y-3">
              <span className="inline-flex bg-primary/10 text-primary text-xs px-3 py-1 rounded-full">
                {typeof courseData.category === "object" ? courseData.category.title : courseData.category}
              </span>

              <div className="flex justify-between items-start gap-4">
                <h1 className="text-xl font-semibold leading-snug">
                  {courseData.title}
                </h1>

                <span className="text-primary font-semibold text-lg">
                  {courseData.price === 0 ? "Free" : `$${courseData.price}`}
                </span>
              </div>

              <p
                className={`text-sm text-muted-foreground ${
                  !isDescriptionExpanded ? "line-clamp-2" : ""
                }`}
              >
                {courseData.description || t("courseDescription")}
              </p>

              {courseData.description &&
                courseData.description.length > 120 && (
                  <button
                    onClick={() =>
                      setIsDescriptionExpanded(!isDescriptionExpanded)
                    }
                    className="text-primary text-sm font-medium hover:underline"
                  >
                    {isDescriptionExpanded ? "Show less" : "Show more"}
                  </button>
                )}

              <Separator />

              <div className="flex gap-6 text-sm font-medium text-primary">
                <span>{courseData.chapters.length} Chapters</span>
                {/* <span>{courseData.reviews_count} reviews</span> */}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex justify-end items-center gap-4 mt-6 max-w-5xl">
          <Button className="flex items-center gap-2">
            {t("levelAssessment")}
            <ArrowRight size={16} />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="min-w-[150px] justify-between"
              >
                {levelOptions.find((l) => l.value === level)?.label}
                <ChevronDown size={16} />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              {levelOptions.map((opt) => (
                <DropdownMenuItem
                  key={opt.value}
                  onClick={() => setLevel(opt.value)}
                >
                  {opt.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Chapters */}
      <div className="border border-gray-200 rounded-xl p-6 mt-10 ">
        <h2 className="text-2xl font-bold text-primary mb-6">
          {t("knowledgeAreas")}
        </h2>
        <div className="relative z-30 flex items-center overflow-x-auto scrollbar-hide mb-10 pointer-events-auto">
          {(courseData?.chapters || []).map((item, index) => (
            <div key={item.id} className="flex items-center">
              <button
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  handleChapterChange(item.id)
                }}
                className={`px-4 py-2 rounded-lg font-[400] text-[14px] transition-colors duration-200 whitespace-nowrap pointer-events-auto ${
                  activeChapterId === item.id
                    ? "bg-primary2 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {item?.title}
              </button>

              {/* Only show the dashed line and circle if this is not the last chapter */}
              {index < (courseData?.chapters || []).length - 1 && (
                <div className="flex items-center pointer-events-none">
                  <div
                    className={`w-[7rem] h-0.5 mx-1 border-dashed border-t-2 ${activeChapterId === item.id ? "border-primary2" : "border-gray-300"}`}
                  ></div>

                  <div
                    className={`w-2 h-2 rounded-full ${activeChapterId === item.id ? "bg-primary2" : "bg-gray-300"}`}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>
        {activeChapter && (
          <div ref={tasksSectionRef}>
            <TasksProgress
              key={activeChapter.id}
              lessons={activeChapter.lessons.map((lesson: Lesson) => ({
                id: lesson.id,
                title: lesson.title,
                duration: lesson.duration,
                summary: lesson.summary,
                milestones_count: 0,
                accessibility: lesson.accessibility,
                can_view: lesson.can_view
              }))}
              chapterId={activeChapter.id}
              chapterTitle={activeChapter.title}
              courseId={courseId}
              activeTaskId={activeTaskId}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default CourseDetailsCard
