'use client';

import { useMutation } from '@tanstack/react-query';
import { logoutRequest } from '@/services/auth/logout.api';
import { clearAuthData } from '@/services/api/auth.utils';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/routing';

export const useLogout = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: logoutRequest,

    onSuccess: () => {
      clearAuthData();

      toast.success('Logged out successfully');
      router.push('/login');
    },

    onError: () => {
      // حتى لو API فشل، نعمل logout محلي
      clearAuthData();

      toast.success('Logged out successfully');
      router.push('/login');
    },
  });
};
