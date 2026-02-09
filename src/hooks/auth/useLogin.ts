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

    onSuccess: (response) => {
      const token = response.data?.token
      const role = response.data?.type
      const roleName = response.data?.role_name
      const user = response.data?.user

      if (!token) {
        toast.error("Login failed: No token received")
        return
      }

      Cookies.set("token", token, {
        expires: 7,
        secure: process.env.NODE_ENV === "production", // Only secure in production (HTTPS)
        sameSite: "strict"
      })

      localStorage.setItem("userRole", role || "teacher")

      dispatch(
        setUser({
          user: user ?? null,
          role
        })
      )

      toast.success(response.message || "Login successful")

      console.log("Login role_name:", roleName)
      console.log("Login role:", role)

      // Redirect based on user role_name
      if (user?.role_name?.toLowerCase() === "teacher" || user?.role_name?.toLowerCase() === "supervisor" || user?.role_name?.toLowerCase() === "instructor") {
        console.log("Redirecting to courses page")
        router.push("/admin/instructor/courses")
      } else {
        console.log("Redirecting to home page")
        router.push("/")
      }
    },

    onError: (error: any) => {
      const message =
        error?.data?.errors?.password?.[0] || error?.message || "Login failed"

      toast.error(message)
    }
  })
}
