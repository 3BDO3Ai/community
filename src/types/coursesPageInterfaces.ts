export interface ApiResponse<T> {
  success: boolean
  status: string
  message: string
  data: T
}

export interface Teacher {
  id: number
  full_name: string
  avatar: string
  rate: number
  role_name: string
}

export interface ChaptersInfo {
  total_chapters: number
  purchasable_chapters: number
  cheapest_chapter: number | null
  most_expensive_chapter: number | null
  user_owned_chapters: number
}

export interface ChapterLesson {
  id: number
  type: string
  title: string
  duration: number
  order: number
  accessibility: string
  summary: string | null
}

export interface PurchasableChapter {
  id: number
  title: string
  order: number
  price: number | null
  duration: number
  topics_count: number
  user_has_bought: boolean
  user_has_full_course: boolean
  can_be_sold_separately: boolean
  lessons: ChapterLesson[]
}

export interface Course {
  id: number
  title: string
  slug: string
  image: string | null
  status: string
  type: string
  auth_has_bought: boolean
  link: string
  price: number
  price_with_discount: number | false
  active_special_offer: boolean
  best_ticket: number
  duration: number | null
  capacity: number | null
  students_count: number
  rate: number
  reviews_count: number
  created_at: number
  start_date: number | null
  teacher: Teacher
  category: string
  main_category: string
  subcategory: string | null
  chapters_info: ChaptersInfo
  purchasable_chapters?: PurchasableChapter[]
  chapters: PurchasableChapter[]
  description: string
  certificate: number
  support: boolean
  downloadable: boolean
}

export interface CoursesApiResponse {
  success: number
  code: string
  message: string
  data: {
    count: number
    webinars: Course[]
  }
}
export interface FilterState {
  priceRange: [number, number] | null
  durationRange: [number, number] | null
}
export interface CoursesQueryParams {
  category_id?: number
  subcategory?: string

  min_price?: number
  max_price?: number

  min_duration?: number
  max_duration?: number

  sort?: "popular" | "rating" | "newest" | "price_low"
}
