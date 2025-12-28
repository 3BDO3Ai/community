// 'use client';

// import { useMutation } from '@tanstack/react-query';
// import { logoutRequest } from '@/services/auth/logout.api';
// import { clearAuthData } from '@/services/api/auth.utils';
// import { toast } from 'sonner';
// import { useRouter } from '@/i18n/routing';

// export const useLogout = () => {
//   const router = useRouter();

//   return useMutation({
//     mutationFn: logoutRequest,

//     onSuccess: () => {
//       clearAuthData();

//       toast.success('Logged out successfully');
//       router.push('/login');
//     },

//     onError: () => {
//       // حتى لو API فشل، نعمل logout محلي
//       clearAuthData();

//       toast.success('Logged out successfully');
//       router.push('/login');
//     },
//   });
// };

'use client'

import { useMutation } from '@tanstack/react-query'
import { logoutRequest } from '@/services/auth/logout.api'
import { clearAuthData } from '@/services/api/auth.utils'
import { toast } from 'sonner'
import { useRouter } from '@/i18n/routing'
import { useDispatch } from 'react-redux'
import { logout as logoutAction } from '@/store/slices/auth.slice'

export const useLogout = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  return useMutation({
    mutationFn: logoutRequest,

    onSuccess: () => {
      // 1️⃣ Clear storage
      clearAuthData()

      // 2️⃣ Redux
      dispatch(logoutAction())

      toast.success('Logged out successfully')

      router.push('/login')
    },

    onError: () => {
      // حتى لو API فشل
      clearAuthData()
      dispatch(logoutAction())

      toast.success('Logged out successfully')
      router.push('/login')
    },
  })
}
