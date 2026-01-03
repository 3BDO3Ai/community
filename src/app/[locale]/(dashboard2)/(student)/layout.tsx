'use client'

import { useEffect } from 'react'
import Cookies from 'js-cookie'
import { useRouter } from '@/i18n/routing'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { studentSidebar } from '@/components/dashboard/nav-config'

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const token = Cookies.get('token')
    const role = localStorage.getItem('userRole')

    if (!token || role !== 'student') {
      router.replace('/login')
    }
  }, [])

  return <><DashboardLayout sidebarData={studentSidebar}>
        {children}
      </DashboardLayout></>
}
