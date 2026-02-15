'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Separator } from '@/components/ui/separator';
import LocaleSwitcher from '@/components/shared/LocaleSwitcher';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { cn } from '@/lib/utils';

const CRUMB_LABELS: Record<string, { en: string; ar: string }> = {
  admin: { en: 'Admin', ar: 'الإدارة' },
  instructor: { en: 'Instructor', ar: 'المدرّس' },
  dashboard: { en: 'Dashboard', ar: 'لوحة التحكم' },
  courses: { en: 'Courses', ar: 'الدورات' },
  quizzes: { en: 'Quizzes', ar: 'الاختبارات' },
  students: { en: 'Students', ar: 'الطلاب' },
  reviews: { en: 'Reviews', ar: 'المراجعات' },
  certification: { en: 'Certification', ar: 'الشهادات' },
  finance: { en: 'Finance', ar: 'المالية' },
  create: { en: 'Create new course', ar: 'إنشاء دورة جديدة' },
  map: { en: 'Map', ar: 'الخريطة' },
  preview: { en: 'Preview', ar: 'المعاينة' },
  edit: { en: 'Edit', ar: 'تعديل' },
  profile: { en: 'Profile', ar: 'الملف الشخصي' },
};

function getCrumbLabel(seg: string, locale: string) {
  const entry = CRUMB_LABELS[seg];
  if (entry) return locale === 'ar' ? entry.ar : entry.en;
  return seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function InstructorTopBar() {
  const pathname = usePathname();

  const parts = pathname.split('/').filter(Boolean);
  const locale = parts[0] === 'en' || parts[0] === 'ar' ? parts[0] : 'en';
  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr';
  const withoutLocale = parts[0] === locale ? parts.slice(1) : parts;

  const breadcrumbs = React.useMemo(() => {
    if (withoutLocale.join('/') === 'admin/instructor') {
      return [
        {
          label: getCrumbLabel('admin', locale),
          href: `/${locale}/admin/instructor`,
          isLast: false,
          key: 'admin',
        },
        {
          label: getCrumbLabel('dashboard', locale),
          href: `/${locale}/admin/instructor`,
          isLast: true,
          key: 'dashboard',
        },
      ];
    }

    return withoutLocale.map((seg, idx) => {
      const href = seg === 'admin'
        ? `/${locale}/admin/instructor`
        : `/${locale}/${withoutLocale.slice(0, idx + 1).join('/')}`;
      return {
        label: getCrumbLabel(seg, locale),
        href,
        isLast: idx === withoutLocale.length - 1,
        key: seg + '-' + idx,
      };
    });
  }, [locale, withoutLocale]);

  return (
    <header className={cn('sticky top-0 z-10 w-full', 'bg-background/80 backdrop-blur')}>
      <div className="px-2">
        <div
          className={cn(
            'mt-2 w-full min-w-0 rounded-lg bg-white px-3 py-2',
            'flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3',
            'overflow-hidden shadow-sm'
          )}
        >
          <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
            <div className="ms-auto flex shrink-0 items-center gap-2 sm:ms-0">
              <LocaleSwitcher />
            </div>

            <Separator orientation="vertical" className="hidden sm:block mx-2 h-4" />
          </div>

          {/* Breadcrumb */}
          <div
            dir={dir}
            className={cn('w-full min-w-0 sm:flex-1 hidden md:flex', dir === 'rtl' && 'sm:justify-end')}
          >
            <div className="w-full min-w-0 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
              <Breadcrumb className="min-w-0">
                <BreadcrumbList className="flex min-w-0 items-center gap-1 whitespace-nowrap overflow-x-auto">
                  {breadcrumbs.length ? (
                    breadcrumbs.map((c) => (
                      <React.Fragment key={c.key || c.href}>
                        <BreadcrumbItem className="min-w-0">
                          {c.isLast ? (
                            <BreadcrumbPage className="truncate text-foreground">{c.label}</BreadcrumbPage>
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
                        {getCrumbLabel('dashboard', locale)}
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
  );
}
