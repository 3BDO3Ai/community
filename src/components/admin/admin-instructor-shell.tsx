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
  finance: { en: "Finance", ar: "المالية" }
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
        <header className="flex shrink-0 items-center gap-2 bg-transparent">
          <div className="flex mt-2 w-full items-center gap-2 px-4 bg-white mx-2 rounded-lg py-1">
            <SidebarTrigger className="-ml-1" />

            <div className="ms-auto flex items-center gap-2">
              <LocaleSwitcher />
            </div>

            <Separator orientation="vertical" className="mx-2 h-4" />

            {/* Styled breadcrumb pill (like your React snippet) */}
            <div
              dir={dir}
              className={cn(
                "flex lg:flex-1 lg:items-center gap-3 w-full",
                dir === "rtl" && "justify-end"
              )}
            >
              <div className="flex w-full items-center gap-2 bg-muted text-xs text-muted-foreground">
                <Breadcrumb className="flex-1">
                  <BreadcrumbList className="flex flex-nowrap items-center gap-1 overflow-hidden text-ellipsis whitespace-nowrap">
                    {breadcrumbs.length ? (
                      breadcrumbs.map((c, idx) => (
                        <React.Fragment key={c.href}>
                          <BreadcrumbItem>
                            {c.isLast ? (
                              <BreadcrumbPage className="text-foreground truncate">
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
                      <BreadcrumbItem>
                        <BreadcrumbPage className="text-foreground">
                          {getCrumbLabel("dashboard", locale)}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    )}
                  </BreadcrumbList>
                </Breadcrumb>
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
