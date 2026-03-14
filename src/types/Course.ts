interface Teacher {
  id: number;
  full_name: string;
  avatar: string;
  rate: number;
  role_name: string;
}

export interface Lesson {
  id: number;
  type: string;
  title: string;
  duration: number;
  order: number;
  accessibility: 'free' | 'paid';
  summary: string | null;
  can_view?: boolean;
}

export interface CurrentTaskRef {
  id: number;
  type: string;
}

export interface Chapter {
  id: number;
  title: string;
  order: number;
  duration: number;
  topics_count: number;
  user_has_bought: boolean;
  user_has_full_course: boolean;
  lessons: Lesson[];
  price: number | null;
  can_be_sold_separately: boolean;
}

export interface Course {
  id: number;
  title: string;
  slug: string;
  image: string | null;
  status: string;
  type: string;
  auth_has_bought: boolean;
  link: string;
  price: number;
  price_with_discount: number;
  best_ticket: number;
  active_special_offer: boolean;
  duration: number | null;
  students_count: number;
  rate: number;
  reviews_count: number;
  created_at: number;
  start_date: number | null;
  capacity: number | null;
  teacher: Teacher;
  category: { id: number; title: string } | string;
  main_category: string;
  thumbnail: string | null;
  subcategory: string | null;
  chapters_info: {
    total_chapters: number;
    cheapest_chapter: number | null;
    purchasable_chapters: number;
    most_expensive_chapter: number | null;
    user_owned_chapters: number;
  };
  current_topic?: number | null;
  current_task?: CurrentTaskRef | null;
  chapters: Chapter[];
  description: string;
  certificate: number;
  support: boolean;
  downloadable: boolean;
}
