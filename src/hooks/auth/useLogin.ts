// 'use client';

// import { useMutation } from '@tanstack/react-query';
// import { loginRequest, LoginPayload } from '@/services/auth/login.api';
// import Cookies from 'js-cookie';
// import { toast } from 'sonner';
// import { useRouter } from '@/i18n/routing';

// export const useLogin = () => {
//   const router = useRouter();

//   return useMutation({
//     mutationFn: loginRequest,

//     onSuccess: (data) => {
//       Cookies.set('token', data.data.token, {
//         expires: 7,
//         secure: true,
//         sameSite: 'strict',
//       });
//        localStorage.setItem('userRole', data.data.usertype);

//       toast.success(data.message || 'Login successful');
//       router.push('/');
//     },

//     onError: (error: any) => {
//       const message =
//         error?.data?.errors?.password?.[0] ||
//         error?.message ||
//         'Login failed';

//       toast.error(message);
//     },
//   });
// };

"use client"

import { useMutation } from "@tanstack/react-query"
import { loginRequest } from "@/services/auth/login.api"
import Cookies from "js-cookie"
import { toast } from "sonner"
import { useRouter } from "@/i18n/routing"
import { useDispatch } from "react-redux"
import { setUser } from "@/store/slices/auth.slice"

export const useLogin = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  return useMutation({
    mutationFn: loginRequest,

    onSuccess: (data) => {
      const token = data.data.token
      const role = data.data.usertype
      const user = data.data // لو موجود

      // 1️⃣ Cookies
      Cookies.set("token", token, {
        expires: 7,
        secure: process.env.NODE_ENV === "production", // Only secure in production (HTTPS)
        sameSite: "strict"
      })

      // 2️⃣ LocalStorage (اختياري)
      localStorage.setItem("userRole", role || "teacher")

      // 3️⃣ Redux
      dispatch(
        setUser({
          user: user ?? null,
          role
        })
      )

      toast.success(data.message || "Login successful")

      // 4️⃣ Redirect (locale-aware)
      router.push("/")
    },

    onError: (error: any) => {
      const message =
        error?.data?.errors?.password?.[0] || error?.message || "Login failed"

      toast.error(message)
    }
  })
}
