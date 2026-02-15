export interface DashboardCourse {
  id: number;
  title: string;
  status: string;
  type: string;
  image: string;
  description: string;
  price: string;
  best_ticket_price: number | null;
  discount_percent: number;
  total_sales: number;
  total_sales_amount: number;
  students_count: number;
  comments_count: number;
  reviews_count: number;
  average_rating: number;
  duration: number;
  language: string;
  category: string;
  level: string | null;
  capacity: number | null;
  created_at: number;
  updated_at: number;
  url: string;
}

export interface DashboardSummary {
  total_courses: number;
  total_students: number;
  total_sales_amount: number;
  average_rating: number;
}

export interface DashboardPagination {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
  from: number;
  to: number;
}

export interface DashboardCoursesResponse {
  courses: DashboardCourse[];
  summary: DashboardSummary;
  pagination: DashboardPagination;
}

// ==========================================
// GET /instructor/courses/:courseId response types
// ==========================================

export interface CourseInstructor {
  id: number;
  full_name: string;
  email: string;
  avatar: string;
  bio: string;
  role: string;
}

export interface CourseStudent {
  id: number;
  full_name: string | null;
  avatar: string;
  email: string;
  enrolled_at: number;
  amount_paid: string;
}

export interface CourseReview {
  id: number;
  user: {
    id: number;
    full_name: string | null;
    avatar: string;
  };
  rates: string;
  description: string;
  created_at: number;
}

export interface SalesChartPoint {
  month: string;
  enrollments: number;
  revenue: number;
}

export interface ProgressChart {
  not_started: number;
  in_progress_low: number;
  in_progress_medium: number;
  in_progress_high: number;
  completed: number;
}

export interface WeeklyEngagement {
  name: string;
  date: string;
  views: number;
  comments: number;
  enrollments: number;
}

export interface DashboardCourseDetailsResponse {
  id: number;
  title: string;
  description: string;
  status: string;
  type: string;
  image: string;
  video_demo: string | null;
  price: string;
  best_ticket_price: number | null;
  discount_percent: number;
  duration: number;
  language: string;
  category: string;
  level: string | null;
  capacity: number | null;
  total_sales: number;
  total_sales_amount: number;
  students_count: number;
  comments_count: number;
  reviews_count: number;
  average_rating: number;
  quizzes_count: number;
  certified_students_count: number;
  instructor: CourseInstructor;
  students: CourseStudent[];
  reviews: CourseReview[];
  sales_chart: SalesChartPoint[];
  progress_chart: ProgressChart;
  weekly_engagement: WeeklyEngagement[];
  created_at: number;
  updated_at: number;
  url: string;
}

export interface FinanceOverview {
  total_revenue: number;
  current_balance: number;
  ready_to_pay: number;
  pending_amount: number;
  currency: string;
}

export interface RevenueChartDataPoint {
  date: string;
  revenue: number;
  label: string;
}

export interface RevenueChartResponse {
  series: Array<{
    x: number;
    y: number;
    sales_count: number;
    label: string;
  }>;
  interval: string;
  currency: string;
  last_updated: string;
}

export interface CoursePerformance {
  id: number;
  title: string;
  sales_count: number;
  revenue: number;
  students_count: number;
  rating: number;
}

export interface CoursePerformanceResponse {
  courses: CoursePerformance[];
  total_courses: number;
}

export interface QuizAnalytics {
  total_quizzes: number;
  total_attempts: number;
  average_score: number;
  pass_rate: number;
}

export interface ReviewsAnalytics {
  average_rating: number;
  total_reviews: number;
  rating_distribution?: {
    five_star: number;
    four_star: number;
    three_star: number;
    two_star: number;
    one_star: number;
  };
  review_trends?: Array<{
    month: string | null;
    review_count: number;
    average_rating: number;
  }>;
  top_rated_courses?: Array<{
    id: number;
    title: string;
    image: string;
    reviews_count: number;
    average_rating: number;
    url: string;
  }>;
  most_reviewed_courses?: Array<{
    id: number;
    title: string;
    image: string;
    reviews_count: number;
    average_rating: number;
    url: string;
  }>;
}

export interface CertificationsAnalytics {
  total_issued: number;
  pending: number;
  this_month: number;
}

export interface StudentsOverview {
  total_students: number;
  new_enrollments: number;
  active_students: number;
  completion_rate: number;
}

export interface DashboardStats {
  finance: FinanceOverview;
  students: StudentsOverview;
  reviews: ReviewsAnalytics;
  quizzes: QuizAnalytics;
}

export interface EnrollmentDataPoint {
  category: string;
  students_enrolled: number;
  courses_count: number;
}

export interface EnrollmentChartResponse {
  data: EnrollmentDataPoint[];
  total_enrolled: number;
  change_percentage: number;
  last_updated: string;
}

export interface StudentCourse {
  id: number;
  title: string;
  image: string;
  progress_percent: number;
  enrollment_date: string;
  status: string;
  url: string;
}

export interface StudentData {
  id: number;
  full_name: string | null;
  email: string;
  avatar: string;
  mobile: string | null;
  country: string | null;
  total_courses: number;
  completed_courses: number;
  average_progress: number;
  total_spent: number;
  first_enrollment: string;
  last_enrollment: string;
  courses: StudentCourse[];
  registered_at: number;
}

export interface StudentsSummary {
  total_students: number;
  total_enrollments: number;
  completed_courses: number;
  average_progress: number;
  total_revenue: number;
}

export interface StudentsResponse {
  students: StudentData[];
  summary: StudentsSummary;
}
