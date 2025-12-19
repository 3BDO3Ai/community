"use client"
import { useQuery } from '@tanstack/react-query'
import { getBestsellingCourses } from '@/services/public/bestSellingCourses.api'

export const useBestSellingCourses = () => {
  return useQuery({
    queryKey: ['public-bestselling-courses'],
    queryFn: getBestsellingCourses,
  })
}