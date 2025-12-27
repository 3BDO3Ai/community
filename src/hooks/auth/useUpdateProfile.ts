// hooks/profile/useUpdateProfile.ts
"use client";
import { useMutation } from '@tanstack/react-query';
import { updateProfileRequest } from '@/services/auth/profile.api';
import { toast } from 'sonner';

export const useUpdateProfile = () => {
  return useMutation({
    mutationFn: updateProfileRequest,
    onSuccess: () => {
      toast.success('Profile updated successfully');
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });
};
