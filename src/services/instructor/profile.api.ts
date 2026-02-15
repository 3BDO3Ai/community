import { api } from '../api/auth.api';

export interface InstructorProfile {
  id?: number;
  full_name?: string;
  name?: string;
  email?: string;
  mobile?: string;
  avatar?: string;
  bio?: string;
  title?: string;
  expertise?: string[];
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  github?: string;
  website?: string;
}

export async function getInstructorProfile(): Promise<InstructorProfile> {
  const response = await api.get('/instructor/profile');

  if (response.data?.data) {
    return response.data.data;
  }

  return response.data;
}

export async function updateInstructorProfile(data: Partial<InstructorProfile>): Promise<InstructorProfile> {
  const response = await api.put('/instructor/profile', data);

  if (response.data?.data) {
    return response.data.data;
  }

  return response.data;
}

export async function changePassword(data: { current_password: string; new_password: string; new_password_confirmation: string }) {
  const response = await api.post('/instructor/profile/change-password', data);

  if (response.data?.data) {
    return response.data.data;
  }

  return response.data;
}

export async function updateSocialLinks(data: {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  github?: string;
  website?: string;
}): Promise<InstructorProfile> {
  const response = await api.put('/instructor/profile/social-links', data);

  if (response.data?.data) {
    return response.data.data;
  }

  return response.data;
}
