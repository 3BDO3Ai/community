"use client"
import { useQuery } from '@tanstack/react-query'
import { getCategories, getCategoriesCourses, getDevelopmentCategoriesAPI } from '@/services/public/categories.api'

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
export const useCategoriesDevelopment = () => {
  return useQuery({
    queryKey: ['development-categories'],
    queryFn: getDevelopmentCategoriesAPI,
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
    retry: 1,
  })
}