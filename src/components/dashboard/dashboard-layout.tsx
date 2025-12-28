'use client'

import { AppSidebar } from "@/components/app-sidebar"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { SidebarData } from "@/types/sidebar"

type DashboardLayoutProps = {
  children: React.ReactNode
  sidebarData: SidebarData
}

export default function DashboardLayout({
  children,
  sidebarData,
}: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar data={sidebarData} />
      <SidebarInset>
        <DashboardHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
