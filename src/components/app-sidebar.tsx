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
      <SidebarHeader className="bg-white shadow-md rounded-t-md ">
        <div className="relative flex justify-center">
          <Image src="/images/logo.png" alt="Logo" width={150} height={150} />
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-white shadow-md">
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarFooter className="bg-white shadow-md rounded-b-md">
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
