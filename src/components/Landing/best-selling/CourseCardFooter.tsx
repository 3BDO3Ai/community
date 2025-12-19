import Image from "next/image"
import { BestSellingCourse } from "@/types/BestSellingCourse"
import { useTranslations } from "next-intl"
import { Award, Timer, Users } from "lucide-react"

export default function CourseCardFooter({
  course
}: {
  course: BestSellingCourse
}) {
  const t = useTranslations("bestsellingCourses")

  return (
    <div className="mt-auto pt-4 space-y-2 text-sm text-gray-500">
      <div className="flex items-center gap-2">
        <Timer size={16} /> {course.duration}h
      </div>

      <div className="flex items-center gap-2">
        <Users size={16} />
        {course.studentsEnrolled}+ {t("studentsEnrolled")}
      </div>
      <div className="flex items-center gap-2">
        <Award size={16} />
        <span>
          {course?.professionalCertificate
            ? t("professionalCertificate")
            : "no certificate"}
        </span>
      </div>

      <button className="mt-3 w-full h-10 rounded-lg bg-orange-500 text-white font-semibold hover:bg-orange-600 transition">
        {t("startTraining")}
      </button>
    </div>
  )
}
