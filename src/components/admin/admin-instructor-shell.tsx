"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"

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
import { cn } from "@/lib/utils"
import { create } from "node:domain"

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
    key: "quizzes",
    label: "quizzes",
    href: (l) => `/${l}/admin/instructor/quizzes`,
    icon: NotebookPen
  },
  {
    key: "students",
    label: "students",
    href: (l) => `/${l}/admin/instructor/students`,
    icon: Users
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
  quizzes: { en: "Quizzes", ar: "الاختبارات" },
  students: { en: "Students", ar: "الطلاب" },
  reviews: { en: "Reviews", ar: "المراجعات" },
  certification: { en: "Certification", ar: "الشهادات" },
  finance: { en: "Finance", ar: "المالية" },
  create: { en: "Create new course", ar: "إنشاء دورة جديدة" }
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

  const breadcrumbs = React.useMemo(() => {
    const parts = pathname.split("/").filter(Boolean)
    const withoutLocale = parts[0] === locale ? parts.slice(1) : parts

    // Special case: /{locale}/admin/instructor -> show Admin / Dashboard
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
        user={{
          name: "Ahmed",
          email: "ahmed@example.com",
          image: "https://i.pravatar.cc/150?img=3"
        }}
      />

      <SidebarInset className="min-h-svh flex flex-col">
        <header className="w-full bg-transparent">
          {/* padding instead of mx on the full-width box */}
          <div className="px-2">
            <div
              className={cn(
                "mt-2 w-full min-w-0 rounded-lg bg-white px-3 py-2",
                "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3",
                "overflow-hidden" // important: prevents any child from forcing overflow
              )}
            >
              {/* Row 1 (mobile) / Left area (sm+) */}
              <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
                <SidebarTrigger className="-ml-1 shrink-0" />

                <div className="ms-auto flex shrink-0 items-center gap-2 sm:ms-0">
                  <LocaleSwitcher />
                </div>

                <Separator
                  orientation="vertical"
                  className="hidden sm:block mx-2 h-4"
                />
              </div>

              {/* Breadcrumb */}
              <div
                dir={dir}
                className={cn(
                  "w-full min-w-0 sm:flex-1",
                  dir === "rtl" && "sm:justify-end"
                )}
              >
                <div className="w-full min-w-0 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                  <Breadcrumb className="min-w-0">
                    {/* scroll INSIDE, never overflow outside */}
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

        <main className="flex-1 overflow-auto p-2">{children}</main>
        <footer className="mt-auto sticky bottom-0 z-50 bg-transparent p-2">
          <div className="text-xs text-muted-foreground bg-white shadow-md rounded-lg p-2 text-center">
            © {new Date().getFullYear()} - Delveng. All rights reserved
          </div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  )
}
