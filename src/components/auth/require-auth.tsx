"use client"

import * as React from "react"
import { usePathname, useRouter, useParams } from "next/navigation"
import { FullPageLoader } from "@/components/shared/layout/FullPageLoader"

// Decode JWT payload (no verification; for role/UI gating only)
function tryParseJwt(token: string): any | null {
  try {
    const base64 = token.split(".")[1]
    if (!base64) return null
    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"))
    return JSON.parse(decodeURIComponent(escape(json)))
  } catch {
    return null
  }
}
function getCookie(name: string) {
  if (typeof document === "undefined") return null
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`))
  return match ? decodeURIComponent(match[2]) : null
}

function getClientToken(): string | null {
  // Your app stores it here:
  return getCookie("token")
}

type RequireAuthProps = {
  children: React.ReactNode
  requiredRoles?: string[] // optional
}

export default function RequireAuth({
  children,
  requiredRoles
}: RequireAuthProps) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams<{ locale: string }>()
  const locale = params?.locale ?? "en"

  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    const token = getClientToken()

    if (!token) {
      router.replace(`/${locale}/login?next=${encodeURIComponent(pathname)}`)
      return
    }

    // Optional role check (works if token is JWT & has roles)
    if (requiredRoles?.length) {
      const payload = tryParseJwt(token)
      const roleClaim =
        payload?.role ||
        payload?.roles ||
        payload?.[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ]

      const roles: string[] = Array.isArray(roleClaim)
        ? roleClaim
        : roleClaim
          ? [String(roleClaim)]
          : []

      const ok = roles.some((r) => requiredRoles.includes(r))
      if (!ok) {
        router.replace(`/${locale}`) // or `/${locale}/403`
        return
      }
    }

    setReady(true)
  }, [locale, pathname, requiredRoles, router])

  if (!ready) return <FullPageLoader />

  return <>{children}</>
}
