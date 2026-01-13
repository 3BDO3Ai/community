import axios from "axios"
import Cookies from "js-cookie"

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_ENDPOINT,
  headers: {
    Accept: "application/json",
    "x-api-key": process.env.NEXT_PUBLIC_API_KEY || ""
  }
})

api.interceptors.request.use((config) => {
  const token = Cookies.get("token")

  config.headers = config.headers ?? {}

  if (token) {
    ;(config.headers as any).Authorization = `Bearer ${token}`
  }

  if (config.data instanceof FormData) {
    delete (config.headers as any)["Content-Type"]
  } else {
    ;(config.headers as any)["Content-Type"] = "application/json"
  }

  return config
})
