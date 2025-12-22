export interface Course {
  // Basic Info
  id?: number
  title: string
  description: string
  publish_date?: string | any
  type?: string

  // Category
  category_id: number

  // Media Assets
  seo_meta_description?: string
  thumbnail?: string
  image_cover?: string
  video_demo?: string

  // Pricing
  price?: number
  enable_subscribe?: boolean
  access_days?: number

  // Extra Info
  capacity?: number
  start_date?: number
  duration?: number
  time_zone?: string
  course_forum?: boolean
  support?: boolean
  completion_certificate?: boolean
  downloadable?: boolean
  partner_instructor?: boolean
  tags?: string[]

  // Content
  chapters: Topic[]
}
export interface Choice {
  text: string
  image?: string | null // Can be URL or null
}

export interface Slide {
  id?: string | number
  title: string
  description?: string
  order: number

  // Defines type of slide: image, video, question
  slide_type:
    | "image_1"
    | "image_2"
    | "image_3"
    | "video_1"
    | "question"
    | "solution"
  variant_type?: "solution" | "normal"

  // For image slides
  image_1?: string
  image_1_description?: string
  image_2?: string
  image_2_description?: string
  image_3?: string
  image_3_description?: string

  // For video slides
  video_url?: string
  video_transcription?: string | null

  // For question slides
  question_title?: string
  choices?: Choice[]
  correct_choice?: number
  explanation?: string
  study_time?: number // Auto-calculated based on content

  //for solution slides
  solution_type?: string
  solution_content?: string
}
export interface SlideGroup {
  group_type: "normal" | "ai"
  slides: Slide[]
}
// Step interface for Task Processing milestone
export interface Step {
  id: any
  title: string
  custom_title?: string
  order: number
  step_type?: string
  slides?: Slide[]
  slide_groups: SlideGroup[]
  project_image?: string
  project_id?: number
  project_number?: string
  project_description?: string
}

export interface Milestone {
  id: string
  title: string
  description?: string
  order: number
  milestone_type: string
  slides_count: number
  slides: Slide[]
  steps?: Step[] // Optional steps for Task Processing milestone
  study_time?: number
  expanded?: boolean
}

export interface Task {
  id: any
  type: "slide_lesson"
  title: string
  description: string
  active: boolean
  goals: string[]
  study_time: number // minutes
  accessibility: "free" | "paid"
  level: "beginner" | "intermediate" | "advanced"
  milestones: Milestone[]
}

export interface Topic {
  id: string
  title: string
  description?: string
  order: number
  active: boolean
  // passAllTests: boolean;
  // studyTime?: number;
  // accessibility?: 'free' | 'paid';
  lessons: Task[]
  // milestones: Milestone[];
  expanded?: boolean
}
export interface Subcategory {
  id: number;
  title: string;
  icon: string;
  courses_count: number;
  courses: Course[];
}

export interface Category {
  id: number;
  title: string;
  icon: string;
  color: string;
  subcategories: Subcategory[];
}
