export interface ApiResponse<T> {
  success: boolean
  status: string
  message: string
  data: T
}

export interface Teacher {
  full_name: string
  avatar: string
  rate: number
}

export interface SpecialOffer {
  id: number
  name: string
  percent: number
  start_date: number
  end_date: number
}

export interface ChaptersInfo {
  total_chapters: number
  purchasable_chapters: number
  cheapest_chapter: number
  most_expensive_chapter: number
  user_owned_chapters: number
}

export interface PurchasableChapter {
  id: number
  title: string
  order: number
  price: number
  duration: number
  topics_count: number
  user_has_bought: boolean
  user_has_full_course: boolean
}

export interface Course {
  auth: boolean
  id: number
  status: string
  title: string
  type: string
  live_webinar_status: boolean
  auth_has_bought: boolean
  price: number
  price_with_discount: string | false
  active_special_offer: SpecialOffer | null
  duration: number
  teacher: Teacher
  rate: number
  discount: number
  created_at: number
  start_date: number | null
  progress: number | null
  category: string
  subcategory?: string
  chapters_info: ChaptersInfo
  purchasable_chapters: PurchasableChapter[]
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
