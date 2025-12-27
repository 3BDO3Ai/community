// hooks/profile/useProfile.ts
"use client";
import { useQuery } from '@tanstack/react-query';
import { getProfileRequest } from '@/services/auth/profile.api';

export const useProfile = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: getProfileRequest,
  });
};
