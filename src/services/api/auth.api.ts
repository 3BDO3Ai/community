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
  const fullUrl = config.baseURL ? config.baseURL + config.url : config.url
  console.log("[API Request]", {
    method: config.method?.toUpperCase(),
    url: fullUrl,
    token: token ? `${token.substring(0, 20)}...` : "MISSING",
    apiKey: process.env.NEXT_PUBLIC_API_KEY ? "present" : "MISSING",
  })

  config.headers = config.headers ?? {}
  
  // Force headers inside interceptor
  if (process.env.NEXT_PUBLIC_API_KEY) {
      (config.headers as any)["x-api-key"] = process.env.NEXT_PUBLIC_API_KEY;
  }

  if (token) {
    ;(config.headers as any).Authorization = `Bearer ${token}`
    console.log("[API] Token added to Authorization header")
  } else {
    console.warn("[API] ⚠️ NO TOKEN FOUND IN COOKIES!")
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

  console.log("[API] Final headers:", config.headers)

  return config
})

api.interceptors.response.use(
  (response) => {
    console.log("[API Response] Success:", response.status, response.config.url)
    return response
  },
  (error) => {
    console.error("[API Response] Error:", {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      data: error.response?.data,
      message: error.message,
    })
    
    if (error.response?.status === 401) {
      console.error("[API] 401 Unauthorized - clearing auth data")
      clearAuthData()
      if (typeof window !== "undefined") {
        const locale = window.location.pathname.split("/")[1] || "en"
        window.location.href = `/${locale}/login`
      }
    }
    return Promise.reject(error)
  }
)
