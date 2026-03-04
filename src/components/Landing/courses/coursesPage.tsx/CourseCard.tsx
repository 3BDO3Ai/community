import React, { useRef, useState } from "react"
import { BookOpen, Clock, Users, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/Card"
import ChapterCard from "./ChapterCard"
import type { Course, PurchasableChapter } from "@/types/coursesPageInterfaces"
import ChapterDialog from "./ChapterDialog"

interface CourseCardProps {
  course: Course
  onStartLearning?: (courseId: number) => void
  onBuyChapter?: (chapterId: number) => void
}

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  onStartLearning,
  onBuyChapter
}) => {
  const [selectedChapter, setSelectedChapter] =
    useState<PurchasableChapter | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const totalHours = Math.floor((course.duration ?? 0) / 60)
  const topicsCount = (course.purchasable_chapters ?? course.chapters ?? []).reduce(
    (sum: number, ch) => sum + ch.topics_count,
    0
  )

  // Calculate total savings if buying full course
  const totalChapterPrice = (course.chapters ?? []).reduce(
    (sum: number, ch) => sum + (ch.price ?? 0),
    0
  )
  const savings =
    totalChapterPrice -
    (course.price_with_discount !== false
      ? course.price_with_discount
      : course.price)

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 180
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      })
    }
  }

  const displayPrice = course.price_with_discount !== false
    ? course.price_with_discount
    : course.price

  return (
    <Card className="overflow-hidden bg-white  shadow-sm p-5">
      <CardContent className="p-0">
        {/* Course Header */}
        <div className=" flex flex-col sm:flex-row gap-4 items-center ">
          {/* Thumbnail */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-200">
            <img
              src={course.image || '/images/placeholder.svg'}
              alt={course.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Course Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-foreground mb-1 line-clamp-1">
              {course.title}
            </h3>
            <p className="text-sm text-gray-600 mb-3 line-clamp-1">
              Explore the key components of {course.category}
            </p>

            {/* Stats */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2.5 px-3 py-1.5 bg-primary/5 rounded-lg">
                <BookOpen className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium text-[12px]">{topicsCount}</div>
                  <div className="text-[10px] text-gray-500">Topics</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-1.5 bg-primary/5 rounded-lg">
                <Clock className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium text-[12px]">{totalHours}</div>
                  <div className="text-[10px] text-gray-500">Hours</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-1.5 bg-primary/5 rounded-lg">
                <Users className="w-4 h-4 text-primary" />
                <div className="flex flex-col ">
                  {" "}
                  <div className="font-medium text-[12px]">{course.students_count}</div>
                  <div className="text-[10px] text-gray-500">Students</div>
                </div>
              </div>
            </div>
          </div>

          {/* Price Badge */}
          <div className="flex flex-col items-center justify-center shrink-0 bg-[rgba(11,81,255,0.05)] rounded-lg px-3.5 py-4.5 h-fit gap-2">
            <span className="text-sm text-gray-600">
              Full Course
            </span>
            <span className="text-2xl font-semibold text-primary2">
              ${displayPrice}
            </span>
          </div>
        </div>

        {/* Course Topics Section */}
        <div className="p-5 bg-primary/5 rounded-lg mt-8">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-base font-semibold text-foreground">
              Course Topics
            </h4>

            {/* Navigation Arrows */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => scroll("left")}
                className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center hover:bg-primary2 hover:border-primary2 transition-colors group"
              >
                <ChevronLeft className="w-4 h-4 text-primary2 group-hover:text-white transition-colors" />
              </button>
              <button
                onClick={() => scroll("right")}
                className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center hover:bg-primary2 hover:border-primary2 transition-colors group"
              >
                <ChevronRight className="w-4 h-4 text-primary2 group-hover:text-white transition-colors" />
              </button>
            </div>
          </div>

          {/* Scrollable Chapters */}
          <div
            ref={scrollRef}
            className="flex items-center overflow-x-auto scrollbar-hide pb-2"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {(course.purchasable_chapters ?? course.chapters ?? []).map((chapter: PurchasableChapter, index: number) => {
                      const isLast = index === (course.purchasable_chapters ?? course.chapters ?? []).length - 1
             return <>
              <ChapterCard
                key={chapter.id}
                chapter={chapter}
                onBuyClick={(chapterId) => {
                  const chapter = (course.chapters ?? []).find(
                    (ch: PurchasableChapter) => ch.id === chapterId
                  )
                  if (chapter) {
                    setSelectedChapter(chapter)
                    setDialogOpen(true)
                  }
                  onBuyChapter?.(chapterId)
                }}
              />
                {/* Connector Line (except last) */}
            {!isLast && (
              <div className="w-8 h-[2px] bg-gray-300 shrink-0" />
            )}
             </>
})}
          </div>
        </div>

        {/* CTA Section */}
        <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card">
          <div>
            <h5 className="text-base font-semibold text-foreground mb-1">
              Become an Expert
            </h5>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              Get access to all {course.chapters_info.total_chapters} topics and
              save ${savings.toFixed(0)} with the full course bundle
            </p>
          </div>

          <Button
            className="startBtn px-6 py-2.5 rounded-lg font-medium whitespace-nowrap"
            onClick={() => onStartLearning?.(course.id)}
          >
            Start Learning Now
          </Button>
        </div>
      </CardContent>
      <ChapterDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        chapter={selectedChapter}
        courseName={course.title}
        courseSubtitle={`${course.title} Professional Bootcamp`}
        fullCoursePrice={
          course.price_with_discount !== false
            ? course.price_with_discount
            : course.price
        }
        onStartFree={() => {
          setDialogOpen(false)
          onStartLearning?.(course.id)
        }}
        onBuyFullCourse={() => {
          setDialogOpen(false)
          onStartLearning?.(course.id)
        }}
      />
    </Card>
  )
}

export default CourseCard
