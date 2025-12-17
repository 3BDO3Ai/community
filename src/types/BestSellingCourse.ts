import { Badge } from "./Badge";
import { CoursePermissions } from "./CoursePermissions";
import { CourseRateType } from "./CourseRateType";
import { CourseSales } from "./CourseSales";
import { Teacher } from "./Teacher";

export interface BestSellingCourse {
  id: number;
  title: string;
  label: string;
  type: 'course' | string;
  status: 'active' | 'inactive' | string;

  image: string;
  link: string;

  description: string;
  main_category: string;
  subcategory: string;
  category: string;

  auth: boolean;
  auth_has_bought: boolean;
  is_favorite: boolean;
  isPrivate: number;

  can: CoursePermissions;
  can_view_error: string[] | null;

  price: number;
  price_string: string | null;
  price_with_discount: number;
  best_ticket_price: number;
  best_ticket_string: string | null;
  discount_percent: number;
  discount_amount: number;
  tax: number;
  tax_with_discount: number;
  course_page_tax: number;
  active_special_offer: null;

  sales: CourseSales;
  sales_count_number: number | null;

  duration: number | null;
  access_days: number | null;
  capacity: number | null;

  students_count: number;
  studentsEnrolled: number;
  reviews_count: number;
  rate: number;
  rate_type: CourseRateType;

  professionalCertificate: boolean;
  userGuide: null;

  created_at: number;
  start_date: number | null;
  purchased_at: number | null;

  progress: number | null;
  points: number | null;

  live_webinar_status: string | null;
  forum: number;

  teacher: Teacher;
  badges: Badge[];
}
