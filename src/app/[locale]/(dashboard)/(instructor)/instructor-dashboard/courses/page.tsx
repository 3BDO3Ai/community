"use client"
import { useInstructorCourses } from '@/hooks/instructor/useInstructorCourses'
import React from 'react'

export default function page() {
  const {data}=useInstructorCourses()
  return (
    <div>
      courses
    </div>
  )
}
