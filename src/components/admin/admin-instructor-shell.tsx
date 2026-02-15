"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"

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
  Star,
  BadgeCheck,
  Wallet
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useInstructorProfile } from "@/hooks/instructor/useInstructorProfile"

const navItems: AppNavItem[] = [
  {
    key: "dashboard",
    label: "dashboard",
    href: (l) => `/${l}/admin/instructor`,
    icon: LayoutDashboard
  },
  {
    key: "courses",
    label: "courses",
    href: (l) => `/${l}/admin/instructor/courses`,
    icon: BookOpen
  },
  {
    key: "reviews",
    label: "reviews",
    href: (l) => `/${l}/admin/instructor/reviews`,
    icon: Star
  },
  {
    key: "certification",
    label: "certification",
    href: (l) => `/${l}/admin/instructor/certification`,
    icon: BadgeCheck
  },
  {
    key: "finance",
    label: "finance",
    href: (l) => `/${l}/admin/instructor/finance`,
    icon: Wallet
  }
]

const CRUMB_LABELS: Record<string, { en: string; ar: string }> = {
  admin: { en: "Admin", ar: "الإدارة" },
  instructor: { en: "Instructor", ar: "المدرّس" },
  dashboard: { en: "Dashboard", ar: "لوحة التحكم" },
  courses: { en: "Courses", ar: "الدورات" },
  reviews: { en: "Reviews", ar: "المراجعات" },
  certification: { en: "Certification", ar: "الشهادات" },
  finance: { en: "Finance", ar: "المالية" },
  profile: { en: "Profile", ar: "الملف الشخصي" },
  create: { en: "Create new course", ar: "إنشاء دورة جديدة" },
  map: { en: "Map", ar: "الخريطة" },
  preview: { en: "Preview", ar: "المعاينة" },
  edit: { en: "Edit", ar: "تعديل" },
  "dashboard-content": {
    en: "Dashboard Content",
    ar: "محتوى لوحة التحكم"
  },
  "topPerformingCourses": {
    en: "Top Performing Courses",
    ar: "الدورات الأفضل أداءً"
  },
  "sales": {
    en: "Sales",
    ar: "المبيعات"
  },
  "course": {
    en: "Course",
    ar: "الدورة"
  }
}

function getCrumbLabel(seg: string, locale: string) {
  const entry = CRUMB_LABELS[seg]
  if (entry) return locale === "ar" ? entry.ar : entry.en
  return seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function AdminInstructorShell({
  children
}: {
  children: React.ReactNode
}) {
  const params = useParams<{ locale: string }>()
  const locale = params?.locale ?? "en"
  const dir: "ltr" | "rtl" = locale === "ar" ? "rtl" : "ltr"
  const side: "left" | "right" = locale === "ar" ? "right" : "left"

  const pathname = usePathname()

  const { data: profileData } = useInstructorProfile()

  const userData = React.useMemo(() => {
    if (!profileData) {
      return {
        name: "User",
        email: "",
        avatar: ""
      }
    }
    
    const user = {
      name: profileData.full_name || profileData.name || "User",
      email: profileData.email || "",
      avatar: profileData.avatar || ""
    };
    return user;
  }, [profileData])

  const breadcrumbs = React.useMemo(() => {
    const parts = pathname.split("/").filter(Boolean)
    const withoutLocale = parts[0] === locale ? parts.slice(1) : parts

    if (withoutLocale.join("/") === "admin/instructor") {
      return [
        {
          label: getCrumbLabel("admin", locale),
          href: `/${locale}/admin`,
          isLast: false
        },
        {
          label: getCrumbLabel("dashboard", locale),
          href: `/${locale}/admin/instructor`,
          isLast: true
        }
      ]
    }

    return withoutLocale.map((seg, idx) => {
      const href = `/${locale}/${withoutLocale.slice(0, idx + 1).join("/")}`
      return {
        label: getCrumbLabel(seg, locale),
        href,
        isLast: idx === withoutLocale.length - 1
      }
    })
  }, [pathname, locale])

  return (
    <SidebarProvider>
      <AppSidebar
        navItems={navItems}
        side={side}
        user={userData}
      />

      <SidebarInset className="min-h-svh flex flex-col bg-gray-50/50 md:bg-white">
        <header
          className={cn(
            "sticky top-0 z-10 w-full",
            "bg-background/80 backdrop-blur"
          )}
        >
          <div className="px-2 sm:px-3 md:px-4">
            <div
              className={cn(
                "mt-2 sm:mt-3 w-full min-w-0 rounded-lg bg-white px-2 sm:px-3 md:px-4 py-2.5 sm:py-3",
                "flex flex-col gap-2 sm:gap-3",
                "overflow-hidden shadow-sm"
              )}
            >
              <div className="flex w-full min-w-0 items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <SidebarTrigger className="-ml-1 shrink-0 h-8 w-8" />

                  <div className="text-xs sm:text-sm font-medium text-muted-foreground truncate md:hidden">
                    Menu
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 ml-auto">
                  <LocaleSwitcher />
                </div>
              </div>

              {/* Breadcrumb - Hidden on mobile, shown on sm and up */}
              <div
                dir={dir}
                className={cn(
                  "w-full min-w-0 hidden md:flex",
                  dir === "rtl" && "md:justify-end"
                )}
              >
                <div className="w-full min-w-0 rounded-md bg-muted px-2 py-1.5 text-xs sm:text-sm text-muted-foreground">
                  <Breadcrumb className="min-w-0">
                    <BreadcrumbList className="flex min-w-0 items-center gap-1 whitespace-nowrap overflow-x-auto">
                      {breadcrumbs.length ? (
                        breadcrumbs.map((c) => (
                          <React.Fragment key={c.href}>
                            <BreadcrumbItem className="min-w-0">
                              {c.isLast ? (
                                <BreadcrumbPage className="truncate text-foreground">
                                  {c.label}
                                </BreadcrumbPage>
                              ) : (
                                <BreadcrumbLink asChild>
                                  <Link href={c.href} className="truncate">
                                    {c.label}
                                  </Link>
                                </BreadcrumbLink>
                              )}
                            </BreadcrumbItem>
                            {!c.isLast ? <BreadcrumbSeparator /> : null}
                          </React.Fragment>
                        ))
                      ) : (
                        <BreadcrumbItem className="min-w-0">
                          <BreadcrumbPage className="truncate text-foreground">
                            {getCrumbLabel("dashboard", locale)}
                          </BreadcrumbPage>
                        </BreadcrumbItem>
                      )}
                    </BreadcrumbList>
                  </Breadcrumb>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-1.5 sm:p-2 md:p-4 bg-white md:bg-gray-50/50">
          <div className="w-full">
            {children}
          </div>
        </main>

        <footer className="mt-auto sticky bottom-0 z-10 px-2 sm:px-3 md:px-4 pb-2 sm:pb-3">
          <div className="text-xs sm:text-sm text-muted-foreground bg-white shadow-md rounded-lg p-2 sm:p-3 text-center border border-gray-100">
            © {new Date().getFullYear()} - Delveng. All rights reserved
          </div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  )
}
