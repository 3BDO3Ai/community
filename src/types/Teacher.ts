import { Badge } from "./Badge";
import { MeetingData } from "./MeetingData";

export interface Teacher {
  id: number;
  full_name: string;
  role_name: string;
  bio: string;
  description: string;
  email: string;
  mobile: string;

  avatar: string;
  rate: number;
  reviews_count?: number;

  verified: number;
  status: 'active' | string;

  offline: number;
  offline_message: string | null;

  meeting_status: 'available' | 'unavailable' | string;
  meeting_data: MeetingData;

  badges: Badge[];
  user_group: null;

  address: string;

  courses_count: number;
  students_count: number;
  followers_count: number;
  total_hours: string;
}
