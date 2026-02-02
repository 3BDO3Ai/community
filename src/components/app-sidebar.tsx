"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar
} from "@/components/ui/sidebar"

import type { LucideIcon } from "lucide-react"

export type AppNavItem = {
  key: string
  label: string
  href: (locale: string) => string
  icon?: LucideIcon
}

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  navItems: AppNavItem[]
  teams?: any[] // replace with your real Team type if you have it
  user?: any // replace with your real User type if you have it
}

function SidebarLogo() {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"
  const params = useParams<{ locale: string }>()
  const locale = params?.locale ?? "en"

  return (
    <Link
      href={`/${locale}/admin/instructor`}
      className="flex items-center justify-center px-1 py-2 overflow-hidden transition-all duration-200"
    >
      <Image
        src="/images/logo.png"
        alt="Delveng - Delve into engineering"
        width={150}
        height={40}
        className={
          isCollapsed
            ? "h-6 w-auto object-contain scale-100"
            : "h-10 w-auto object-contain"
        }
        style={{
          transition: "all 0.2s ease-in-out"
        }}
      />
    </Link>
  )
}

export function AppSidebar({
  side,
  navItems,
  teams,
  user,
  ...props
}: AppSidebarProps) {
  const pathname = usePathname()
  const params = useParams<{ locale: string }>()
  const locale = params?.locale ?? "en"

  const items = React.useMemo(
    () =>
      navItems.map((x) => {
        const url = x.href(locale)
        const isActive =
          x.key === "dashboard"
            ? pathname === url
            : pathname === url || pathname.startsWith(url + "/")

        return {
          title: x.label,
          url,
          icon: x.icon,
          isActive
        }
      }),
    [navItems, locale, pathname]
  )

  return (
    <Sidebar className="border-none" side={side} collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarLogo />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={items} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
