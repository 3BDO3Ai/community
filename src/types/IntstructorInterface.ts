import { Badge } from "./Badge";
import { Course } from "./CourseInterface";

export type instructors = {
  id: number;
  name: string;
  full_name: string;
  image: string;
  avatar: string;
  email: string;
  phone?: string;
  mobile: string;
  bio: string;
  description?: string;
  address: string;
  category_id?: string;
  courses_count?: number;
  courses?: Course[];
  average_rate?: number;
  rate: number;
  role_name: string;
  status: string;
  meeting_status: string;
  offline: number;
  offline_message: string;
  followers_count?: number;
  students_count?: number;
  total_hours?: number;
  badges?: Badge[];
  user_group: {
    id: number;
    name: string;
    status: string;
    commission: number | null;
    discount: number;
  };
};