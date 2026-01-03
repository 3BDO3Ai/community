"use client"

import * as React from "react"
import { useParams, usePathname } from "next/navigation"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail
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
        const isActive = pathname === url || pathname.startsWith(url + "/")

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
    <Sidebar
      className="border-none shadow-md"
      side={side}
      collapsible="icon"
      {...props}
    >
      <SidebarHeader>
        {/* keep or remove depending on your admin needs */}
        {/* <TeamSwitcher teams={teams} /> */}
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
