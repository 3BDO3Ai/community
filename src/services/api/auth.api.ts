import axios from "axios"
import Cookies from "js-cookie"
import { clearAuthData } from "./auth.utils"

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_ENDPOINT,
  headers: {
     "Content-Type": "application/json",
    Accept: "application/json",
    "x-api-key": process.env.NEXT_PUBLIC_API_KEY || ""
  }
})

api.interceptors.request.use((config) => {
  const token = Cookies.get("token")

  // DEBUG LOGS
  console.log("Interceptor running for URL:", config.baseURL ? config.baseURL + config.url : config.url)
  console.log("Token from cookies:", token ? "Found" : "Missing")
  console.log("API Key present:", !!process.env.NEXT_PUBLIC_API_KEY)


  config.headers = config.headers ?? {}
  
  // Force headers inside interceptor
  if (process.env.NEXT_PUBLIC_API_KEY) {
      (config.headers as any)["x-api-key"] = process.env.NEXT_PUBLIC_API_KEY;
  }

  if (token) {
    ;(config.headers as any).Authorization = `Bearer ${token}`
  }

  if (config.data instanceof FormData) {
    delete (config.headers as any)["Content-Type"]
  } else {
    ;(config.headers as any)["Content-Type"] = "application/json"
  }

  if (typeof window !== "undefined") {
    const locale = window.location.pathname.split("/")[1] || "en"
    ;(config.headers as any)["Accept-Language"] = locale
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthData()
      if (typeof window !== "undefined") {
        const locale = window.location.pathname.split("/")[1] || "en"
        window.location.href = `/${locale}/login`
      }
    }
    return Promise.reject(error)
  }
)
