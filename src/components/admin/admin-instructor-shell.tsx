"use client"

import * as React from "react"
import { Separator } from "@/components/ui/separator"
import LocaleSwitcher from "@/components/shared/LocaleSwitcher"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger
} from "@/components/ui/sidebar"
import { AppSidebar, type AppNavItem } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb"

import {
  LayoutDashboard,
  BookOpen,
  NotebookPen,
  Users,
  Star,
  BadgeCheck,
  Wallet
} from "lucide-react"
import { useParams } from "next/navigation"

const navItems: AppNavItem[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: (l) => `/${l}/admin/instructor`,
    icon: LayoutDashboard
  },
  {
    key: "courses",
    label: "Courses",
    href: (l) => `/${l}/admin/instructor/courses`,
    icon: BookOpen
  },
  {
    key: "quizzes",
    label: "Quizzes",
    href: (l) => `/${l}/admin/instructor/quizzes`,
    icon: NotebookPen
  },
  {
    key: "students",
    label: "Students",
    href: (l) => `/${l}/admin/instructor/students`,
    icon: Users
  },
  {
    key: "reviews",
    label: "Reviews",
    href: (l) => `/${l}/admin/instructor/reviews`,
    icon: Star
  },
  {
    key: "certification",
    label: "Certification",
    href: (l) => `/${l}/admin/instructor/certification`,
    icon: BadgeCheck
  },
  {
    key: "finance",
    label: "Finance",
    href: (l) => `/${l}/admin/instructor/finance`,
    icon: Wallet
  }
]

export default function AdminInstructorShell({
  children
}: {
  children: React.ReactNode
}) {
  const params = useParams<{ locale: string }>()
  const locale = params?.locale ?? "en"

  const side: "left" | "right" = locale === "ar" ? "right" : "left"
  return (
    <SidebarProvider>
      <AppSidebar
        navItems={navItems}
        side={side}
        user={{
          name: "Ahmed",
          email: "ahmed@example.com",
          image: "https://i.pravatar.cc/150?img=3"
        }}
      />

      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background">
          <div className="flex w-full items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />

            <div className="ms-auto flex items-center gap-2">
              <LocaleSwitcher />
            </div>

            <Separator orientation="vertical" className="mx-2 h-4" />

            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="#">Admin</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Instructor</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        {/* ✅ IMPORTANT: render children, not placeholder blocks */}
        <main className="p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
