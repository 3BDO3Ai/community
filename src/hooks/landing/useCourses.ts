"use client"
import { useQuery } from '@tanstack/react-query'
import { getCourses } from '@/services/public/courses.api'

export const useCourses = () => {
  return useQuery({
    queryKey: ['public-courses'],
    queryFn: getCourses,
  })
}