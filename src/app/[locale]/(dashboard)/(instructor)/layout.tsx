"use client"

import { useEffect } from "react"
import Cookies from "js-cookie"
import { useRouter } from "@/i18n/routing"
import DashboardLayout from "@/components/dashboard/dashboard-layout"
import { instructorSidebar } from "@/components/dashboard/nav-config"

export default function InstructorLayout({
  children
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  useEffect(() => {
    const token = Cookies.get("token")
    const role = localStorage.getItem("userRole")

    if (!token || role !== "teacher") {
      router.replace("/login")
    }
  }, [])

  return (
    <>
      <DashboardLayout sidebarData={instructorSidebar}>
        {children}
      </DashboardLayout>
    </>
  )
}
