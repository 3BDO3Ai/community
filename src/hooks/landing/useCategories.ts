"use client"
import { useQuery } from '@tanstack/react-query'
import { getCategories } from '@/services/public/categories.api'

export const useCategories = () => {
  return useQuery({
    queryKey: ['public-categories'],
    queryFn: getCategories,
  })
}