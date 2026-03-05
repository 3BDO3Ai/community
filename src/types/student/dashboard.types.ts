export interface StudentAnalytics {
  enrolled_courses_count: number;
  active_courses_count: number;
  completed_courses_count: number;
  course_instructors_count: number;
  support_messages_count: number;
  learned_hours: number;
  learning_statistics: LearningStatistics;
  quiz_analytics: QuizAnalytics;
  last_quiz_performance: LastQuizPerformance | null;
  hours_spent_chart: HoursSpentChartItem[];
  assignments_chart: AssignmentChartItem[];
  performance: PerformanceChartItem[];
}

export type AnalyticsTimeFilter = "week" | "month" | "year";

export interface LearningStatistics {
  total_enrolled: number;
  total_completed: number;
  completion_rate: number;
  in_progress: number;
}

export interface QuizAnalytics {
  total_quizzes_taken: number;
  average_grade: number;
  passed_quizzes: number;
  failed_quizzes: number;
}

export interface LastQuizPerformance {
  quiz_id: number;
  quiz_title: string;
  course_title: string;
  user_grade: number;
  total_grade: number;
  percentage: number;
  status: string;
  created_at: number;
}

export interface HoursSpentChartItem {
  month: string;
  month_full: string;
  year: string;
  study_hours: number;
  online_test_hours: number;
  total_hours: number;
}

export interface AssignmentChartItem {
  period: string;
  period_start: string;
  period_end: string;
  tasks_completed: number;
  tasks_pending: number;
  avg_completion_time_hours: number;
  on_time_rate: number;
}

export interface PerformanceChartItem {
  period: string;
  period_start: string;
  period_end: string;
  active_days: number;
  learning_sessions: number;
  avg_session_duration_minutes: number;
  content_items_completed: number;
}

/** @deprecated Use HoursSpentChartItem instead */
export interface MonthlyHoursSpent {
  month: string;
  weekly: number;
  online_test: number;
}

export interface StudentCourse {
  id: number;
  title: string;
  slug: string;
  image: string;
  teacher: {
    name: string;
    image: string;
  };
  category: string;
  duration: number | null;
  price: number;
  rating: number;
  students_count: number;
  completion_percentage: number;
  is_completed: boolean;
  progress_status: string;
  resume_url: string | null;
  details_url?: string | null;
  next_lesson_id: number | null;
  next_lesson_type: string | null;
  user_guide: string | null;
  has_certificate: boolean;
  certificate_url: string;
  created_at: number;
  // Computed/mapped properties for backward compatibility
  progress_percent?: number;
  completion_status?: "active" | "completed" | "not_started";
  instructor?: CourseInstructor;
  description?: string;
  reviews_count?: number;
  certificate_available?: boolean;
  enrolled_at?: string;
  updated_at?: string;
}

export interface CourseInstructor {
  id: number;
  full_name: string;
  avatar: string;
  title: string | null;
}

export interface StudentCoursesResponse {
  courses: StudentCourse[];
  pagination: Pagination;
}

export interface StudentQuiz {
  id: number;
  title: string;
  course_id: number;
  course_title: string;
  grade: number;
  total_marks: number;
  status: "passed" | "failed" | "pending";
  attempts: number;
  max_attempts: number;
  completed_at: string | null;
}

export interface StudentQuizzesResponse {
  quizzes: StudentQuiz[];
  pagination: Pagination;
}

export interface StudentCertificate {
  id: number;
  course_id: number;
  course_title: string;
  grade: number;
  certificate_image: string;
  download_url: string;
  verified_by: string;
  verification_code: string;
  issued_at: string;
}

export interface StudentCertificatesResponse {
  certificates: StudentCertificate[];
  pagination: Pagination;
}

export interface StudentFinancial {
  wallet_balance: number;
  currency: string;
  purchase_history: PurchaseTransaction[];
}

export interface PurchaseTransaction {
  id: number;
  date: string;
  courses_count: number;
  total_amount: number;
  currency: string;
  payment_method: string;
  card_last_four: string | null;
  card_holder: string | null;
  card_expiry: string | null;
  courses: PurchasedCourse[];
}

export interface PurchasedCourse {
  id: number;
  title: string;
  image: string;
  price: number;
  instructor: string;
  rating: number;
  reviews_count: number;
}

export interface StudentAssignment {
  id: number;
  title: string;
  course_id: number;
  course_title: string;
  submission_status: "submitted" | "pending" | "overdue" | "graded";
  due_date: string;
  grade: number | null;
  total_marks: number;
  attempts: number;
  max_attempts: number;
  progress_percent: number;
}

export interface StudentAssignmentsResponse {
  assignments: StudentAssignment[];
  pagination: Pagination;
}

export interface AcademicRecords {
  academic_records: AcademicRecord[];
  summary: AcademicSummary;
}

export interface AcademicRecord {
  course_id: number;
  course_title: string;
  course_slug: string;
  course_image: string;
  teacher: {
    name: string;
    image: string;
  };
  category: string;
  completion_percentage: number;
  is_completed: boolean;
  enrollment_date: number;
  has_certificates: boolean;
  certificates: AcademicCertificate[];
  quiz_records: QuizRecord[];
}

export interface AcademicSummary {
  overall_gpa: number;
  total_credits_earned: number;
  total_completed_courses: number;
  total_quiz_attempts: number;
}

export interface AcademicCertificate {
  type: string;
  id: number;
  title: string;
  certificate_image_url: string;
  download_url: string;
  issued_date: number;
}

export interface QuizRecord {
  quiz_id: number;
  quiz_title: string;
  score: number;
  total: number;
  status: "passed" | "failed" | "pending";
  date: number;
}

export interface AcademicCourse {
  id: number;
  title: string;
  slug: string;
  image: string;
  description: string;
  category: string;
  rating: number;
  progress_percent: number;
  completion_status: "active" | "completed" | "not_started";
  grade: number | null;
  credits: number;
  certificate_available: boolean;
  instructor: CourseInstructor;
}

export interface WishlistCourse {
  id: number;
  title: string;
  slug: string;
  image: string;
  description: string;
  category: string;
  rating: number;
  reviews_count: number;
  price: number;
  original_price: number;
  discount_percent: number;
  instructor: CourseInstructor;
}

export interface WishlistResponse {
  courses: WishlistCourse[];
  pagination: Pagination;
}

export interface StudentProfile {
  id: number;
  full_name: string;
  username: string;
  email: string;
  mobile: string | null;
  avatar: string | null;
  cover_img: string | null;
  bio: string | null;
  about: string | null;
  headline: string | null;
  address: string | null;
  country_id: number | null;
  province_id: number | null;
  city_id: number | null;
  district_id: number | null;
  location: string | null;
  level_of_training: string | null;
  language: string;
  timezone: string | null;
  badges_count: number;
  certificates_count: number;
  coins: number;
}

// ─── Leaderboard ────────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  user_id: number;
  full_name: string;
  avatar: string | null;
  rank: number;
  coins: number;
  badges_count: number;
  completed_courses: number;
  is_current_user: boolean;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  current_user_rank: number | null;
  total_students: number;
}

// ─── Badges / Achievements ───────────────────────────────────────────────────

export interface BadgeEntry {
  id: number;
  title: string;
  type: string;
  description: string;
  image: string;
  unlocked_at?: string | null;
}

export interface BadgesResponse {
  unlocked: BadgeEntry[];
  locked: BadgeEntry[];
}

export interface UpdateProfilePayload {
  full_name?: string;
  mobile?: string;
  bio?: string;
  about?: string;
  headline?: string;
  address?: string;
  country_id?: number;
  province_id?: number;
  city_id?: number;
  district_id?: number;
  location?: string;
  level_of_training?: string;
  language?: string;
  timezone?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

export interface UpdateSettingsPayload {
  username?: string;
  email?: string;
  password_confirmation: string;
}

export interface Pagination {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
}

export interface CheckoutPaymentChannel {
  id: number | string;
  code: string;
  name: string;
  type: string | null;
  is_default: boolean;
}

export interface CheckoutOrderItem {
  id: number;
  title: string;
  image: string;
  price: number;
  instructor_name: string | null;
}

export interface CheckoutOrderDetails {
  items: CheckoutOrderItem[];
  items_count: number;
}

export interface CheckoutPricingBreakdown {
  subtotal: number;
  discount_amount: number;
  discount_percent: number;
  total: number;
  currency: string;
}

export interface StudentCheckoutData {
  payment_channels: CheckoutPaymentChannel[];
  order: CheckoutOrderDetails;
  pricing: CheckoutPricingBreakdown;
}

export interface WebCheckoutData {
  checkout_url: string;
}
