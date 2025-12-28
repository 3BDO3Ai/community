"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail
} from "@/components/ui/sidebar"
import Image from "next/image"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"

import { SidebarData } from "@/types/sidebar"
import { useSelector } from "react-redux"

type AppSidebarProps = {
  data: SidebarData
}

export function AppSidebar({ data }: AppSidebarProps) {
  const user = useSelector((state: any) => state.auth.user)
console.log(user)
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="relative flex justify-center">
          <Image src="/images/logo.png" alt="Logo" width={150} height={150} />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
