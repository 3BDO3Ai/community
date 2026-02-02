"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { logoutRequest } from "@/services/auth/logout.api"
import { clearAuthData } from "@/services/api/auth.utils"
import { toast } from "sonner"
import { useRouter } from "@/i18n/routing"
import { useDispatch } from "react-redux"
import { logout as logoutAction } from "@/store/slices/auth.slice"

export const useLogout = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const queryClient = useQueryClient()

  const performLogout = () => {
    clearAuthData()
    queryClient.clear()
    dispatch(logoutAction())
  }

  return useMutation({
    mutationFn: logoutRequest,

    onSuccess: () => {
      performLogout()
      toast.success("Logged out successfully")
      router.push("/login")
    },

    onError: () => {
      performLogout()
      toast.success("Logged out successfully")
      router.push("/login")
    }
  })
}
