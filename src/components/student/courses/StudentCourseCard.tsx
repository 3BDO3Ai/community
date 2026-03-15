"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import type { StudentCourse } from "@/types/student/dashboard.types";
import BatteryIndicator from "@/components/shared/BatteryIndicator";

interface StudentCourseCardProps {
  course: StudentCourse;
  showProgress?: boolean;
  showActions?: boolean;
}

export default function StudentCourseCard({
  course,
  showProgress = true,
  showActions = true,
}: StudentCourseCardProps) {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale ?? "en";
  const actionHref = course.details_url || course.resume_url || `/${locale}/student/courses/${course.slug}`;
  const progressPercent = course.progress_percent ?? course.completion_percentage ?? 0;
  const titleWords = (course.title ?? "").trim().split(/\s+/).filter(Boolean);
  const displayTitle = titleWords.length > 1 ? `${titleWords[0]}...` : course.title;

  return (
    <div className="flex flex-col justify-center items-start flex-grow-0 flex-shrink-0 w-[302px] relative gap-2 p-3 rounded-xl bg-white border border-[#e6e6e6]">
      
      {/* Header: Image + Category/Title */}
      <div className="flex justify-start items-center self-stretch flex-grow-0 flex-shrink-0 gap-2">
        
        {/* Course Image with Heart Icon */}
        <div className="flex justify-center items-center flex-grow-0 flex-shrink-0 relative gap-[6.47px] p-1 rounded-lg bg-[#f2f2f2] border-[0.65px] border-[#f0f3ff]">
          <div className="relative w-[77.65px] h-[77.65px] rounded overflow-hidden bg-gray-200 flex-shrink-0">
            <Image
              src={course.image || "/images/icons/default-course.png"}
              alt={course.title}
              fill
              className="object-cover"
            />
          </div>
          

        </div>

        {/* Right Column: Category Badge + Title + Rating */}
        <div className="flex flex-col justify-center items-start flex-grow-0 flex-shrink-0 gap-2 px-2">
          
          {/* Category Badge */}
          <div className="flex justify-center items-center flex-grow-0 flex-shrink-0 h-6 relative gap-1 px-2 py-1 rounded-full bg-[#e5ebff]">
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-grow-0 flex-shrink-0 w-2.5 h-2.5"
            >
              <path d="M5.00008 5.10408C4.81675 5.10408 4.63341 5.05825 4.46675 4.97075L1.75425 3.50825C1.50841 3.37492 1.35425 3.11242 1.35425 2.82075C1.35425 2.52909 1.50841 2.26659 1.75425 2.13325L4.46675 0.670752C4.80008 0.491585 5.20008 0.491585 5.52925 0.670752L8.24175 2.13325C8.48758 2.26659 8.64175 2.52909 8.64175 2.82075C8.64175 3.11242 8.48758 3.37492 8.24175 3.50825L5.52925 4.97075C5.36675 5.06242 5.18341 5.10408 5.00008 5.10408ZM5.00008 1.15825C4.92091 1.15825 4.83758 1.17909 4.76258 1.22075L2.05425 2.67909C1.98341 2.71659 1.97925 2.79575 1.97925 2.82075C1.97925 2.84575 1.98341 2.92492 2.05425 2.95825L4.76675 4.42075C4.91675 4.49992 5.08758 4.49992 5.23758 4.42075L7.95008 2.95825C8.01675 2.92075 8.02508 2.84159 8.02508 2.82075C8.02508 2.79575 8.02091 2.71659 7.95008 2.68325L5.23758 1.22075C5.16258 1.17909 5.07925 1.15825 5.00008 1.15825Z" fill="#0027B2"/>
              <path d="M4.07492 9.46665C3.95825 9.46665 3.83742 9.43748 3.72909 9.38332L1.20409 8.12498C0.783252 7.91248 0.520752 7.48748 0.520752 7.01665V4.63332C0.520752 4.36248 0.658252 4.11665 0.887419 3.97498C1.12075 3.83332 1.39992 3.82082 1.64159 3.94165L4.16659 5.19998C4.58742 5.41248 4.84992 5.83332 4.84992 6.30832V8.69165C4.84992 8.96248 4.71242 9.20832 4.48325 9.34999C4.35825 9.42915 4.21659 9.46665 4.07492 9.46665ZM1.29575 4.48332C1.26242 4.48332 1.23325 4.49582 1.21659 4.50415C1.19159 4.52082 1.14575 4.55832 1.14575 4.63332V7.01665C1.14575 7.24998 1.27492 7.46248 1.48325 7.56665L4.00409 8.82915C4.07075 8.86248 4.12492 8.83748 4.14992 8.82499C4.17492 8.80832 4.22075 8.77082 4.22075 8.69582V6.31248C4.22075 6.07915 4.09159 5.86665 3.88325 5.76248L1.36242 4.49998C1.33742 4.48748 1.31659 4.48332 1.29575 4.48332Z" fill="#0027B2"/>
              <path d="M5.92515 9.46667C5.78348 9.46667 5.64181 9.42917 5.51681 9.35C5.28765 9.20833 5.15015 8.9625 5.15015 8.69167V6.30834C5.15015 5.8375 5.41265 5.4125 5.83348 5.2L8.35431 3.9375C8.59598 3.81667 8.87931 3.82917 9.10848 3.97083C9.33765 4.1125 9.47515 4.35833 9.47515 4.62917V7.0125C9.47515 7.48333 9.21265 7.90833 8.79181 8.12083L6.27098 9.38334C6.16265 9.44167 6.04181 9.46667 5.92515 9.46667ZM8.70431 4.48333C8.68348 4.48333 8.66265 4.4875 8.63765 4.5L6.11681 5.7625C5.90848 5.86667 5.77931 6.075 5.77931 6.3125V8.69584C5.77931 8.77083 5.82515 8.80833 5.85015 8.825C5.87515 8.84167 5.92931 8.8625 5.99598 8.82917L8.51681 7.56667C8.72515 7.4625 8.85431 7.25 8.85431 7.01667V4.63333C8.85431 4.55833 8.80848 4.52083 8.78348 4.50417C8.76681 4.49583 8.73765 4.48333 8.70431 4.48333Z" fill="#0027B2"/>
            </svg>
            <p className="flex-grow-0 flex-shrink-0 text-[10px] font-medium text-left text-[#0027b2]">
              {course.category || "COURSE"}
            </p>
          </div>

          {/* Title + Rating */}
          <div className="flex flex-col justify-start items-start flex-grow-0 flex-shrink-0 relative gap-2">
            <div className="flex justify-between items-center w-full gap-2">
              <p className="text-lg font-semibold text-left text-[#0d0d0d] truncate">
                {displayTitle}
              </p>
              <div className="flex items-center gap-1">
                <BatteryIndicator
                  level="beginner"
                  levelData={course.battery_progress?.beginner}
                  percentage={course.battery_progress?.beginner?.percentage ?? progressPercent}
                  size="sm"
                />
                <BatteryIndicator
                  level="intermediate"
                  levelData={course.battery_progress?.intermediate}
                  percentage={course.battery_progress?.intermediate?.percentage ?? progressPercent}
                  size="sm"
                />
                <BatteryIndicator
                  level="advanced"
                  levelData={course.battery_progress?.advanced}
                  percentage={course.battery_progress?.advanced?.percentage ?? progressPercent}
                  size="sm"
                />
              </div>
            </div>
            <div className="flex justify-start items-center flex-grow-0 flex-shrink-0 relative gap-1">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="flex-grow-0 flex-shrink-0 w-4 h-4"
              >
                <path
                  d="M8.27569 11.9208L11.4279 13.9179C11.8308 14.1732 12.3311 13.7935 12.2115 13.3232L11.3008 9.74052C11.2752 9.64073 11.2782 9.53573 11.3096 9.4376C11.3409 9.33946 11.3994 9.25218 11.4781 9.18577L14.3049 6.83306C14.6763 6.52392 14.4846 5.90751 14.0074 5.87654L10.3159 5.63696C10.2165 5.62986 10.1211 5.59465 10.0409 5.53545C9.96069 5.47625 9.89896 5.39548 9.86289 5.30255L8.48612 1.83549C8.44869 1.73685 8.38215 1.65194 8.29532 1.59201C8.2085 1.53209 8.1055 1.5 8 1.5C7.89451 1.5 7.79151 1.53209 7.70468 1.59201C7.61786 1.65194 7.55131 1.73685 7.51389 1.83549L6.13712 5.30255C6.10104 5.39548 6.03932 5.47625 5.95912 5.53545C5.87892 5.59465 5.78355 5.62986 5.68412 5.63696L1.99263 5.87654C1.51544 5.90751 1.32373 6.52392 1.69515 6.83306L4.52186 9.18577C4.60063 9.25218 4.65907 9.33946 4.69044 9.4376C4.72181 9.53573 4.72485 9.64073 4.6992 9.74052L3.85459 13.063C3.71111 13.6274 4.31143 14.083 4.79495 13.7767L7.72431 11.9208C7.8067 11.8683 7.90234 11.8405 8 11.8405C8.09767 11.8405 8.19331 11.8683 8.27569 11.9208Z"
                  fill="#FF7F24"
                />
              </svg>
              <p className="flex-grow-0 flex-shrink-0 text-sm font-medium text-left text-[#4d4d4d]">
                {course.rating?.toFixed(1) || "5.0"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="flex-grow-0 flex-shrink-0 w-[286px] text-sm text-left text-[#999] line-clamp-2">
        {course.description || "Professional course with comprehensive learning materials and expert guidance..."}
      </p>

      {/* Divider 1 */}
      <div className="self-stretch flex-grow-0 flex-shrink-0 h-[1px] opacity-70 bg-[#F2F2F2]" />

      {/* Instructor Section */}
      <div className="flex justify-start items-center self-stretch flex-grow-0 flex-shrink-0 relative gap-1">
        <div className="flex-grow-0 flex-shrink-0 w-8 h-8 relative">
          <div className="relative w-full h-full rounded-full overflow-hidden bg-gray-200">
            <Image
              src={course.instructor?.avatar || "/images/icons/default-avatar.svg"}
              alt={course.instructor?.full_name || "Instructor"}
              fill
              className="object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = "/images/icons/default-avatar.svg"; }}
            />
          </div>
        </div>
        <div className="flex flex-col justify-start items-start flex-grow relative gap-0.5 bg-white">
          <p className="self-stretch flex-grow-0 flex-shrink-0 text-xs font-medium text-left text-[#202020]">
            {course.instructor?.full_name || "Instructor"}
          </p>
          <p className="self-stretch flex-grow-0 flex-shrink-0 text-[10px] text-left text-[#999]">
            Instructor
          </p>
        </div>
      </div>

      {/* Divider 2 */}
      <div className="self-stretch flex-grow-0 flex-shrink-0 h-[1px] opacity-70 bg-[#F2F2F2]" />

      {/* Progress Bar */}
      {showProgress && (
        <div className="flex justify-end items-center self-stretch flex-grow-0 flex-shrink-0 relative gap-2 px-2">
          <div className="flex-grow h-1.5 relative rounded-full bg-[#FFF0E5] overflow-hidden">
            <div
              className="h-full rounded-full transition-all bg-[#0027B2]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="flex-grow-0 flex-shrink-0 text-sm font-medium text-left text-[#11a75c]">
            {progressPercent}%
          </p>
        </div>
      )}

      {/* Divider 3 */}
      <div className="self-stretch flex-grow-0 flex-shrink-0 h-[1px] opacity-70 bg-[#F2F2F2]" />

      {/* Action Buttons */}
      {showActions && (
        <div className="flex justify-start items-center self-stretch flex-grow-0 flex-shrink-0 relative gap-2 w-full overflow-hidden">
          <Link
            href={actionHref}
            className="flex-1 min-w-0 h-10 relative rounded-full bg-[#ff7f24] hover:bg-[#e66d15] active:bg-[#d45f0a] transition-all duration-200 flex items-center justify-center gap-2 px-3 py-2 shadow-sm hover:shadow-md"
          >
            <p className="text-sm font-semibold text-white truncate">
              Continue Learning
            </p>
            <ChevronRight className="w-4 h-4 text-white flex-shrink-0" />
          </Link>
          <Link
            href={actionHref}
            className="flex justify-center items-center flex-shrink-0 relative gap-1 px-2 py-1.5 rounded-full bg-white/[0.48] hover:bg-white/60 transition-colors"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-grow-0 flex-shrink-0 w-3 h-3"
            >
              <path
                d="M2.75488 3.25C2.47988 3.25 2.25488 3.025 2.25488 2.75C2.25488 2.475 2.47488 2.25 2.75488 2.25H2.75988C3.03488 2.25 3.25988 2.475 3.25988 2.75C3.25988 3.025 3.03488 3.25 2.75488 3.25Z"
                fill="#666666"
              />
              <path
                d="M9.25488 9.75C8.97988 9.75 8.75488 9.525 8.75488 9.25C8.75488 8.975 8.97488 8.75 9.25488 8.75H9.25988C9.53488 8.75 9.75988 8.975 9.75988 9.25C9.75988 9.525 9.53488 9.75 9.25488 9.75Z"
                fill="#666666"
              />
              <path
                d="M2.73486 4.875C1.56486 4.875 0.609863 3.92 0.609863 2.75C0.609863 1.58 1.56486 0.625 2.73486 0.625C3.90486 0.625 4.85986 1.58 4.85986 2.75C4.85986 3.92 3.90986 4.875 2.73486 4.875ZM2.73486 1.375C1.97486 1.375 1.35986 1.99 1.35986 2.75C1.35986 3.51 1.97486 4.125 2.73486 4.125C3.49486 4.125 4.10986 3.51 4.10986 2.75C4.10986 1.99 3.49486 1.375 2.73486 1.375Z"
                fill="#666666"
              />
              <path
                d="M9.98486 11.375H8.48486C7.72486 11.375 7.10986 10.76 7.10986 10V8.5C7.10986 7.74 7.72486 7.125 8.48486 7.125H9.98486C10.7449 7.125 11.3599 7.74 11.3599 8.5V10C11.3599 10.76 10.7449 11.375 9.98486 11.375ZM8.48486 7.875C8.13986 7.875 7.85986 8.155 7.85986 8.5V10C7.85986 10.345 8.13986 10.625 8.48486 10.625H9.98486C10.3299 10.625 10.6099 10.345 10.6099 10V8.5C10.6099 8.155 10.3299 7.875 9.98486 7.875H8.48486Z"
                fill="#666666"
              />
              <path
                d="M5.99973 9.875H4.65973C4.07973 9.875 3.57473 9.525 3.37473 8.985C3.16973 8.445 3.31973 7.85 3.75473 7.465L7.74973 3.97C7.98973 3.76 7.99473 3.475 7.92473 3.28C7.84973 3.085 7.65973 2.875 7.33973 2.875H5.99973C5.79473 2.875 5.62473 2.705 5.62473 2.5C5.62473 2.295 5.79473 2.125 5.99973 2.125H7.33973C7.91973 2.125 8.42473 2.475 8.62473 3.015C8.82973 3.555 8.67973 4.15 8.24473 4.535L4.24973 8.03C4.00973 8.24 4.00473 8.525 4.07473 8.72C4.14973 8.915 4.33973 9.125 4.65973 9.125H5.99973C6.20473 9.125 6.37473 9.295 6.37473 9.5C6.37473 9.705 6.20473 9.875 5.99973 9.875Z"
                fill="#666666"
              />
            </svg>
            <p className="hidden sm:flex flex-grow-0 flex-shrink-0 text-xs font-medium text-left text-[#666]">Details</p>
          </Link>
        </div>
      )}
    </div>
  );
}
