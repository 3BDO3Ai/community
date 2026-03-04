"use client"

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';

type TabKey = 'design' | 'supervision'

interface ApiLesson {
  id: number
  title: string
  order: number
}

interface ApiChapter {
  id: number
  topics_count?: number | null
  lessons?: ApiLesson[]
}

interface ApiCourse {
  id: number
  title: string
  image?: string | null
  slug?: string | null
  link?: string | null
  chapters?: ApiChapter[]
  main_category?: string | null
}

interface ApiResponse {
  data?: {
    course?: ApiCourse[]
  }
}

interface DisciplineConfig {
  key: string
  title: string
  icon: string
  subcategoryIds: Record<TabKey, number>
}

const DISCIPLINES: DisciplineConfig[] = [
  {
    key: 'mechanical',
    title: 'Mechanical',
    icon: '/icons/mechanical.svg',
    subcategoryIds: {
      design: 618,
      supervision: 619,
    },
  },
  {
    key: 'electrical',
    title: 'Electrical',
    icon: '/icons/electrical.svg',
    subcategoryIds: {
      design: 901,
      supervision: 902,
    },
  },
  {
    key: 'architecture',
    title: 'Architecture',
    icon: '/icons/architecture.svg',
    subcategoryIds: {
      design: 904,
      supervision: 905,
    },
  },
  {
    key: 'civil',
    title: 'Civil',
    icon: '/icons/civil.svg',
    subcategoryIds: {
      design: 907,
      supervision: 908,
    },
  },
]

const TABS: { key: TabKey; label: string; icon: string }[] = [
  {
    key: 'design',
    label: 'design',
    icon: '/icons/ai-sheets-stroke-rounded 1.svg',
  },
  {
    key: 'supervision',
    label: 'supervision',
    icon: '/icons/Group 32.svg',
  },
]

const API_HOST = 'https://admin.delveng.com'
const FALLBACK_COURSE_IMAGE = '/icons/hvac.svg'

const formatImageUrl = (url?: string | null) => {
  if (!url) return FALLBACK_COURSE_IMAGE
  if (url.startsWith('http')) return url
  return `${API_HOST}${url}`
}

const getTotalTopics = (chapters?: ApiChapter[]) => {
  if (!chapters?.length) return 0
  return chapters.reduce((sum, chapter) => sum + (chapter.topics_count || 0), 0)
}

const ChooseSection = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('design')
  const [coursesByDiscipline, setCoursesByDiscipline] = useState<Record<string, ApiCourse[]>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCourses = useCallback(async (tab: TabKey, signal: AbortSignal) => {
    setIsLoading(true)
    setError(null)

    try {
      const requests = DISCIPLINES.map(async (discipline) => {
        const subcategoryId = discipline.subcategoryIds[tab]
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/courses-simplified?subcategory=${subcategoryId}`,
          {
            headers: {
              Accept: 'application/json',
              'x-api-key': process.env.NEXT_PUBLIC_API_KEY ?? '',
            },
            signal,
          }
        )

        if (!response.ok) {
          throw new Error('Failed to fetch courses')
        }

        const json: ApiResponse = await response.json()
        return [discipline.key, json.data?.course ?? []] as const
      })

      const settled = await Promise.allSettled(requests)

      let allFailed = true
      const entries: [string, ApiCourse[]][] = []

      for (const result of settled) {
        if (result.status === 'fulfilled') {
          allFailed = false
          entries.push([...result.value] as [string, ApiCourse[]])
        }
      }

      if (allFailed) {
        const firstRejected = settled.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined
        const err = firstRejected?.reason as Error | undefined
        if (err?.name === 'AbortError') return
        setError('Unable to load courses right now. Please try again later.')
      } else {
        setCoursesByDiscipline(Object.fromEntries(entries))
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        return
      }
      console.error(err)
      setError('Unable to load courses right now. Please try again later.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchCourses(activeTab, controller.signal)
    return () => controller.abort()
  }, [activeTab, fetchCourses])

  const placeholderCards = useMemo<(ApiCourse | null)[]>(
    () => Array.from({ length: 3 }, () => null),
    []
  )

  return (
    <section className="w-full px-5 md:px-10 lg:px-20 pt-10 pb-16 md:pb-20 lg:pb-24 bg-[var(--Primary-Blue-50,#F5F8FF)]">
      {/* Header */}
      <div className="max-w-[1280px] mx-auto flex flex-col items-center gap-4">
        {/* Title - Figma: 36px Bold */}
        <h2 className="font-montserrat font-bold text-[36px] leading-[44px] text-[#050c0d] text-center">
          Choose Your<span className="text-[#ff7f24]"> Engineering Path</span>
        </h2>
        {/* Subtitle - Figma exact text */}
        <p className="font-montserrat font-normal text-[18px] leading-[28px] text-[#4a5568] text-center max-w-[830px]">
          Structured learning paths across core engineering fields — designed to match industry expectations, not textbooks.
        </p>
      </div>

      {/* Filter Buttons - Figma: design & supervision */}
      <div className="max-w-[1280px] mx-auto flex items-center justify-center mb-8 md:mb-12">
        <div className="bg-[var(--Primary-Blue-50,#F5F8FF)] flex gap-[6px] items-center p-[4px] py-[var(--unit-12,48px)] relative rounded-[37px] w-full justify-center">
          {TABS.map((tab) => {
            const isActive = tab.key === activeTab
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-[10px] px-[20px] py-[12px] rounded-[31px] transition-all duration-200 ${
                  isActive ? 'bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.03)]' : 'bg-transparent'
                }`}
                aria-pressed={isActive}
              >
                <div className={`w-6 h-6 relative ${isActive ? '' : 'opacity-70'}`}>
                  <Image src={tab.icon} alt={tab.label} width={24} height={24} className="object-contain" />
                </div>
                <span
                  className={`font-heebo font-normal text-[16px] capitalize ${
                    isActive ? 'text-black' : 'text-[#5a5a5a]'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="max-w-[1280px] mx-auto mb-6 rounded-[12px] border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Discipline Grid */}
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
        {DISCIPLINES.map((discipline) => {
          const courses = coursesByDiscipline[discipline.key] ?? []
          const cards = courses.slice(0, 3)
          const displayCards: (ApiCourse | null)[] =
            isLoading && cards.length === 0 ? placeholderCards : cards

          return (
            <div
              key={discipline.key}
              className="bg-[#edf2ff] border-[#0b51ff] border-solid border-t-2 flex flex-col gap-[24px] items-center justify-center pb-[24px] pt-[50px] px-[24px] relative rounded-[24px] w-full"
            >
            <div className="absolute bg-[#0037d6] border-0 border-[#edf2ff] border-solid left-[21px] rounded-[24px] top-[-26px] w-[197px]">
              <div className="flex gap-[8px] items-center px-[20px] py-[10px] relative w-full">
                <div className="relative shrink-0 size-[32px]">
                  <Image
                    src={discipline.icon}
                    alt={discipline.title}
                    width={32}
                    height={32}
                    className="object-contain"
                  />
                </div>
                <p className="font-montserrat font-semibold leading-[28px] relative shrink-0 text-[18px] text-center text-white">
                  {discipline.title}
                </p>
              </div>
            </div>
            <div className="relative rounded-bl-[6px] rounded-tl-[6px] shrink-0 w-[254.5px]">
              <div className="flex flex-col gap-[12px] items-start relative w-full">
                <div className="flex flex-col gap-[12px] items-start relative shrink-0 w-full">
                  {displayCards.map((course, index) => (
                    <div
                      key={course?.id ?? `placeholder-${discipline.key}-${index}`}
                      className="bg-white flex items-center p-[18px] relative rounded-[10px] shadow-[0px_4px_6px_0px_rgba(0,0,0,0.1),0px_2px_4px_0px_rgba(0,0,0,0.1)] w-full"
                    >
                      <div className="flex-[1_0_0] min-h-px min-w-px relative">
                        <div className="flex gap-[14px] items-center relative w-full">
                          <div className="flex items-center justify-center p-[12px] relative rounded-[9px] shrink-0 size-[70px] border border-gray-200">
                            {course ? (
                              <Image
                                src={formatImageUrl(course.image)}
                                alt={course.title}
                                width={48}
                                height={48}
                                className="object-contain"
                              />
                            ) : (
                              <div className="size-[48px] animate-pulse rounded-full bg-[#d7dce9]" />
                            )}
                          </div>
                          <div className="flex flex-row items-center self-stretch">
                            <div className="flex flex-[1_0_0] flex-col h-full items-start justify-between min-h-px min-w-px relative shrink-0">
                              <p className="font-montserrat font-semibold leading-[24px] relative text-[#101828] text-[16px] whitespace-pre-wrap">
                                {course ? course.title : 'Loading...'}
                              </p>
                              <div className="flex gap-[4px] items-center relative shrink-0 w-full">
                                <div className="relative shrink-0 size-[16px] text-[#4a5568]">
                                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-inherit">
                                    <path
                                      d="M8 1.5C4.41 1.5 1.5 4.41 1.5 8C1.5 11.59 4.41 14.5 8 14.5C11.59 14.5 14.5 11.59 14.5 8C14.5 4.41 11.59 1.5 8 1.5ZM8 13.5C4.96 13.5 2.5 11.04 2.5 8C2.5 4.96 4.96 2.5 8 2.5C11.04 2.5 13.5 4.96 13.5 8C13.5 11.04 11.04 13.5 8 13.5Z"
                                      fill="currentColor"
                                    />
                                    <path
                                      d="M8 4.5C7.72 4.5 7.5 4.72 7.5 5V7.5H5C4.72 7.5 4.5 7.72 4.5 8C4.5 8.28 4.72 8.5 5 8.5H8C8.28 8.5 8.5 8.28 8.5 8V5C8.5 4.72 8.28 4.5 8 4.5Z"
                                      fill="currentColor"
                                    />
                                  </svg>
                                </div>
                                <p className="font-montserrat font-medium leading-[20px] relative shrink-0 text-[#4a5568] text-[14px]">
                                  {course ? `${getTotalTopics(course.chapters)} topics` : '—'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!isLoading && cards.length === 0 && (
                    <div className="w-full rounded-[10px] border border-dashed border-[#c8d2f1] bg-white/60 p-4 text-center text-sm text-[#4a5568]">
                      No courses available yet for this track.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          )
        })}
      </div>
    </section>
  )
}

export default ChooseSection
