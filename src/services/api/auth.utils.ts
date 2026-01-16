import Cookies from "js-cookie"

export const clearAuthData = () => {
  Cookies.remove("token")
  if (typeof window !== "undefined") {
    localStorage.removeItem("userRole")
  }
}
