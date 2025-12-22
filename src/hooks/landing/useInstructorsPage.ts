'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { useAllInstructors  } from '@/hooks/landing/useInstructors'

import { instructors } from '@/types/IntstructorInterface'
import { Category } from '@/types/CourseInterface'
import { useTranslations } from 'next-intl'
import { useCategoriesDevelopment } from './useCategories'

export const useInstructorsPage = () => {
  const t = useTranslations('common')

  // UI states
  const [showAll, setShowAll] = useState(false)
  const [isSingleColumn, setIsSingleColumn] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [showSplash, setShowSplash] = useState(true)

  // Filters
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])
  const [selectedInstructorNames, setSelectedInstructorNames] = useState<string[]>([])
  const [selectedRates, setSelectedRates] = useState<number[]>([])

  const [showAllCategories, setShowAllCategories] = useState(false)
  const [showAllInstructors, setShowAllInstructors] = useState(false)
  const [showAllRates, setShowAllRates] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  // API
  const categoriesQuery = useCategoriesDevelopment()
  const instructorsQuery = useAllInstructors(selectedCategories)

  const instructorsList: instructors[] = useMemo(
    () => instructorsQuery.data?.data?.data?.users || [],
    [instructorsQuery.data]
  )

  const categories: Category[] = useMemo(
    () => categoriesQuery.data?.data?.categories || [],
    [categoriesQuery.data]
  )


  const instructorNames = useMemo(() => {
    return [...new Set(
      instructorsList
        .map(i => i.full_name)
        .filter(Boolean)
    )].sort()
  }, [instructorsList])

  const uniqueRates = useMemo(() => {
    return [...new Set(
      instructorsList
        .map(i => i.rate)
        .filter(r => r && r > 0)
    )].sort((a, b) => b - a)
  }, [instructorsList])

  const filteredInstructors = useMemo(() => {
    let list = instructorsList

    if (selectedInstructorNames.length) {
      list = list.filter(i =>
        selectedInstructorNames.includes(i.full_name)
      )
    }

    if (selectedRates.length) {
      list = list.filter(i => selectedRates.includes(i.rate))
    }

    return showAll ? list : list.slice(0, 8)
  }, [
    instructorsList,
    selectedInstructorNames,
    selectedRates,
    showAll
  ])

  // Handlers
  const toggleCategory = useCallback((id: number) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }, [])

  const clearCategories = () => setSelectedCategories([])

  return {
    t,

    // UI
    showAll,
    isSingleColumn,
    showFilters,
    isClient,
    showSplash,

    setShowAll,
    setIsSingleColumn,
    setShowFilters,
    setShowSplash,

    // data
    instructorsQuery,
    categoriesQuery,
    instructorsList,
    filteredInstructors,
    categories,
    instructorNames,
    uniqueRates,

    // filters
    selectedCategories,
    selectedInstructorNames,
    selectedRates,

    showAllCategories,
    showAllInstructors,
    showAllRates,

    setSelectedInstructorNames,
    setSelectedRates,
    setShowAllCategories,
    setShowAllInstructors,
    setShowAllRates,

    // handlers
    toggleCategory,
    clearCategories,
  }
}
