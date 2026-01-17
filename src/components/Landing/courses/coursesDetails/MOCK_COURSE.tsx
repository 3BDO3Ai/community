import { Course } from "@/types/Course"

export const MOCK_COURSE: Course = {
  id: 3070,
  title: "test",
  slug: "test",
  image: "",
  status: "active",
  type: "course",
  auth_has_bought: false,
  link: "https://admin.delveng.com/course/test",
  price: 0,
  price_with_discount: 0,
  active_special_offer: false,
  best_ticket: 0,
  duration: null,
  capacity: null,
  students_count: 0,
  rate: 0,
  reviews_count: 0,
  created_at: 1768330554,
  start_date: null,
  teacher: {
    id: 1015,
    full_name: "Rober",
    avatar: "/store/1015/avatar/617a4f2fb8a6d.png",
    rate: 0,
    role_name: "teacher"
  },
  category: "Mechanical",
  main_category: "Mechanical",
  subcategory: null,
  chapters_info: {
    total_chapters: 2,
    purchasable_chapters: 0,
    cheapest_chapter: null,
    most_expensive_chapter: null,
    user_owned_chapters: 0
  },
  chapters: [
    {
      id: 178,
      title: "topic 1",
      order: 1,
      duration: 0,
      topics_count: 2,
      user_has_bought: false,
      user_has_full_course: false,
      lessons: [
        {
          id: 86,
          type: "slide_lesson",
          title: "task 1",
          duration: 0,
          order: 1,
          accessibility: "paid",
          summary: null
        },
        {
          id: 87,
          type: "slide_lesson",
          title: "task 2",
          duration: 0,
          order: 2,
          accessibility: "paid",
          summary: null
        }
      ],
      price: null,
      can_be_sold_separately: false
    },
    {
      id: 179,
      title: "topic 2",
      order: 2,
      duration: 0,
      topics_count: 1,
      user_has_bought: false,
      user_has_full_course: false,
      lessons: [
        {
          id: 88,
          type: "slide_lesson",
          title: "task 1",
          duration: 0,
          order: 1,
          accessibility: "paid",
          summary: null
        }
      ],
      price: null,
      can_be_sold_separately: false
    }
  ],
  description: "",
  certificate: 0,
  support: false,
  downloadable: false
}
