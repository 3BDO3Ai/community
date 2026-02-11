"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { useLocale, useTranslations } from "next-intl"
import { useParams } from "next/navigation"

import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import EditCoursesHeaderActions from "@/components/admin/shared/edit-courses-header-actions"
import TopicsTasksForm from "@/components/admin/topics/topics-tasks-form"
import { CourseStructurePreview } from "@/components/admin/topics/course-structure-preview"
import { useCourseMap } from "@/hooks/instructor/useCourseMap"
import { useUpdateCourseMap } from "@/hooks/instructor/useUpdateCourseMap"
import toApiTopics from "@/types/toApiTopics"
import { CourseMapFormValues } from "@/types/admin/courses/coursesTypes"
import { Spinner } from "@/components/ui/Spinner"
import { useProfile } from "@/hooks/auth/useProfile"
import { useRouter } from "next/navigation"
import nProgress from "nprogress"

export default function Page() {
  const locale = useLocale()
  const router = useRouter()
  const params = useParams()
  const courseId = params.courseId as string
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")
  const [showPublishDialog, setShowPublishDialog] = React.useState(false)

  const { data: profileData, isLoading: isProfileLoading } = useProfile()
  const isSupervisor = profileData?.data?.role_name === "superVisor"

  const { data: courseData, isLoading, isError } = useCourseMap(courseId)

  const form = useForm<CourseMapFormValues>({
    defaultValues: {
      name: "",
      category_id: undefined,
      price: 0,
      topics: []
    },
    mode: "onChange"
  })

  React.useEffect(() => {
    if (!courseData) return

    const course = (courseData as any)?.course ?? courseData

    if (!course?.name) return

    // Parse regular topics
    const regularTopics = (course.topics ?? []).map((topic: any) => ({
      id: topic.id,
      name: topic.name,
      type: topic.type,
      order: topic.order,
      isClosed: false,
      tasks: (topic.tasks ?? []).map((task: any) => ({
        id: task.id ?? 0,
        name: task.name,
        level: task.level,
        value: task.value,
        type: task.type,
        has_content: task.has_content
      }))
    }))

    // Parse closed topics
    const closedTopics = (course.closed ?? []).map((topic: any) => ({
      id: topic.id,
      name: topic.name,
      type: topic.type,
      order: topic.order,
      isClosed: true,
      tasks: (topic.tasks ?? []).map((task: any) => ({
        id: task.id ?? 0,
        name: task.name,
        level: task.level,
        value: task.value,
        type: task.type,
        has_content: task.has_content
      }))
    }))

    // Merge and sort by order
    const allTopics = [...regularTopics, ...closedTopics].sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0)
    )

    form.reset(
      {
        name: course.name ?? "",
        category_id: course.category_id ?? undefined,
        price: course.price ?? 0,
        topics: allTopics
      },
      { keepDefaultValues: false }
    )
  }, [courseData])

  const topics =
    useWatch({
      control: form.control,
      name: "topics"
    }) ?? []

  const courseName =
    (courseData as any)?.course?.name ?? (courseData as any)?.name ?? ""

  const handleRedirect = () => {
    nProgress.start()
    router.push(`/${locale}/admin/instructor/courses`)
    router.refresh()
  }

  const updateMap = useUpdateCourseMap(courseId, locale, () => {
    setShowPublishDialog(true)
  })

  const onSave = form.handleSubmit((values) => {
    // Filter out closed topics - only send editable topics to API
    const editableTopics = (values.topics ?? []).filter((topic) => !topic.isClosed)
    
    const topicsWithComputedValue = editableTopics.map((topic) => {
      const computedTopicValue = (topic.tasks ?? []).reduce((s, task) => {
        const v = Number(task.value)
        return s + (Number.isFinite(v) ? v : 0)
      }, 0)

      return {
        ...topic,
        type: "slide_lesson",
        value: computedTopicValue
      }
    })

    const computedCourseValue = topicsWithComputedValue.reduce(
      (s, t) => s + (Number(t.value) || 0),
      0
    )

    const payload = {
      course: {
        name: values.name?.trim() || courseName,
        value: computedCourseValue,
        price: Number(values.price) || 0,
        category_id:
          values.category_id ??
          (courseData as any)?.course?.category_id ??
          (courseData as any)?.category_id,
        topics: toApiTopics(topicsWithComputedValue)
      }
    }

    updateMap.mutate(payload)
  })

  if (isLoading) {
    return (
      <>
        <AdminPageHeader
          title="edit-course"
          backHref={`/${locale}/admin/instructor/courses`}
        />
        <div className="flex items-center justify-center py-4 w-full h-[calc(100vh-150px)] bg-white rounded-md shadow-md">
          <Spinner />
        </div>
      </>
    )
  }

  if (isError) {
    return (
      <>
        <AdminPageHeader
          title="edit-course"
          backHref={`/${locale}/admin/instructor/courses`}
        />
        <div className="flex items-center justify-center py-4 w-full h-[calc(100vh-150px)] bg-white rounded-md shadow-md">
          <p className="text-destructive">Failed to load course data</p>
        </div>
      </>
    )
  }

  return (
    <>
      <AdminPageHeader
        title="edit-course"
        subTitle={courseName}
        actions={
          <EditCoursesHeaderActions
            onSave={onSave}
            isSaving={updateMap.isPending}
            showPublishDialog={showPublishDialog}
            setShowPublishDialog={setShowPublishDialog}
            onContinue={handleRedirect}
          />
        }
        backHref={`/${locale}/admin/instructor/courses`}
        onBack={onSave}
      />

      <div className="flex w-full flex-col gap-2 lg:flex-row">
        {!isSupervisor && !isProfileLoading && (
          <div className="w-full rounded-lg bg-white p-4 shadow-sm">
            <TopicsTasksForm form={form} showCourseName />
          </div>
        )}

        <div className="w-full rounded-lg bg-white">
          <CourseStructurePreview
            editable={true}
            courseName={courseName || tAddTopic("untitled-course")}
            topics={topics}
          />
        </div>
      </div>
    </>
  )
}
