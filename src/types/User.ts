export interface UserResponse {
  data: User;
}

export interface User {
  id: number;
  full_name: string;
  email: string;
  mobile: string;
  avatar: string;
  bio: string;
  about: string;
  headline: string;
  verified: boolean;
  status: "active" | "inactive";
  language: string;
  timezone: string;
  created_at: number; // Unix timestamp
  role_name: string;
  role: Role;
}

export interface Role {
  id: number;
  name: string;
  caption: string;
  is_admin: boolean;
  is_teacher: boolean;
  is_organization: boolean;
  is_user: boolean;
}
