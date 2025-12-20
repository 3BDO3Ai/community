'use client';

import { useMutation } from '@tanstack/react-query';
import { loginRequest, LoginPayload } from '@/services/auth/login.api';
import Cookies from 'js-cookie';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/routing';

export const useLogin = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: loginRequest,

    onSuccess: (data) => {
      Cookies.set('token', data.data.token, {
        expires: 7,
        secure: true,
        sameSite: 'strict',
      });

      toast.success(data.message || 'Login successful');
      router.push('/');
    },

    onError: (error: any) => {
      const message =
        error?.data?.errors?.password?.[0] ||
        error?.message ||
        'Login failed';

      toast.error(message);
    },
  });
};

