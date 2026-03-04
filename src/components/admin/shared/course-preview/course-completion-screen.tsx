"use client"

import * as React from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useRouter } from "@/i18n/routing"
import { cn } from "@/lib/utils"

const celebrationImage =
  "https://www.figma.com/api/mcp/asset/5866db24-126d-49f9-8ac3-a26c44e88852"

interface CourseCompletionScreenProps {
  taskName?: string
  courseId: string
  isSubmitting?: boolean
}

export default function CourseCompletionScreen({
  taskName,
  courseId,
  isSubmitting = false,
}: CourseCompletionScreenProps) {
  const router = useRouter()

  const handleGoToDashboard = () => {
    router.push("/student/dashboard" as Parameters<typeof router.push>[0])
  }

  const handleBackToCourse = () => {
    router.push(
      `/courses/${courseId}` as Parameters<typeof router.push>[0]
    )
  }

  return (
    <div
      className={cn(
        "flex-1 flex flex-col items-center justify-center",
        "px-6 py-16 text-center bg-[#FAF7F2] min-h-[60vh]"
      )}
    >
      {/* Celebration illustration */}
      <div className="relative w-[320px] h-[210px] sm:w-[400px] sm:h-[260px] mb-8 shrink-0">
        <Image
          src={celebrationImage}
          alt="Congratulations illustration"
          fill
          className="object-contain"
          unoptimized
        />
      </div>

      {/* Title */}
      <h1
        className={cn(
          "font-bold text-[#0D0D0D] text-3xl sm:text-4xl leading-snug max-w-lg mb-4"
        )}
        style={{ fontFamily: "Montserrat, sans-serif" }}
      >
        Congratulations, You&apos;ve Finished{" "}
        {taskName ? (
          <span className="text-[#0027B2]">{taskName}</span>
        ) : (
          "the Task"
        )}{" "}
        🎉
      </h1>

      {/* Subtitle */}
      <p
        className="text-[#666666] text-lg sm:text-xl leading-relaxed max-w-md mb-10"
        style={{ fontFamily: "Montserrat, sans-serif" }}
      >
        You&apos;re doing amazing! Keep up the great work and continue your
        learning journey.
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <Button
          onClick={handleGoToDashboard}
          disabled={isSubmitting}
          className={cn(
            "h-12 px-8 rounded-xl",
            "bg-[#0027B2] hover:bg-[#001d8a] text-white font-semibold"
          )}
        >
          {isSubmitting ? "Saving…" : "Go to Dashboard"}
        </Button>

        <Button
          variant="outline"
          onClick={handleBackToCourse}
          className="h-12 px-8 rounded-xl border-slate-200 text-slate-700 font-medium"
        >
          Back to Course
        </Button>
      </div>
    </div>
  )
}
