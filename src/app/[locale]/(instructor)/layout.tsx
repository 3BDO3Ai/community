'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'

export default function InstructorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const token = Cookies.get('token')
    const role = Cookies.get('role')

    if (!token || role !== 'instructor') {
      router.replace('/login')
    }
  }, [])

  return <>{children}</>
}
