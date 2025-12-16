"use client"
import { useQuery } from '@tanstack/react-query'
import { getCategories, getCategoriesCourses } from '@/services/public/categories.api'

export const useCategories = () => {
  return useQuery({
    queryKey: ['public-categories'],
    queryFn: getCategories,
  })
}
export const useCategoriesCourses = () => {
  return useQuery({
    queryKey: ['public-categories-courses'],
    queryFn: getCategoriesCourses,
  })
}