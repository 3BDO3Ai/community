"use client";

import { useMemo, useState } from "react";
import { Wallet, TrendingUp, Users, Star } from "lucide-react";
import {
  DashboardStatCard,
  TopPerformingCourses,
  RevenueChart,
  StudentEnrollmentChart,
  RatingTrendsChart,
} from "@/components/admin/shared";
import {
  useDashboardCourses,
  useRevenueChart,
  useReviewsAnalytics,
  useStudents,
} from "@/hooks/instructor/useDashboard";
import { Skeleton } from "@/components/ui/skeleton";
import type { CoursePerformance } from "@/types/admin/dashboard.types";
import { useTranslations } from "next-intl";

export default function InstructorDashboard() {
  const t = useTranslations("adminInstructorShell.dashboard-content");
  const [revenuePeriod, setRevenuePeriod] = useState("weekly");
  const [studentPeriod, setStudentPeriod] = useState("weekly");
  const [ratingPeriod, setRatingPeriod] = useState("weekly");

  const { data: coursesData, isLoading: coursesLoading } = useDashboardCourses();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart(revenuePeriod as any);
  const { data: reviewsData, isLoading: reviewsLoading } = useReviewsAnalytics(ratingPeriod as any);
  const { data: studentsData, isLoading: studentsLoading } = useStudents(studentPeriod as any);

  const isInitialLoading = coursesLoading && !coursesData;

  const summary = coursesData?.summary;
  const courses = useMemo(() => coursesData?.courses ?? [], [coursesData?.courses]);

  const topCourses: CoursePerformance[] = useMemo(() => {
    return courses
      .filter((c) => c.total_sales > 0 || c.students_count > 0)
      .sort((a, b) => b.total_sales - a.total_sales)
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        title: c.title,
        sales_count: c.total_sales,
        revenue: c.total_sales_amount,
        students_count: c.students_count,
        rating: c.average_rating,
      }));
  }, [courses]);

  const revenueChartData = useMemo(() => {
    if (!revenueData?.series || revenueData.series.length === 0) {
      return [];
    }
    
    return revenueData.series.map((point: any) => ({
      date: new Date(point.x).toISOString(),
      revenue: point.y,
      label: point.label,
    }));
  }, [revenueData]);

  if (isInitialLoading) {
    return (
      <div className="w-full px-0 py-4 sm:py-6 space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[120px] sm:h-[129px] rounded-lg sm:rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
          <Skeleton className="h-[300px] sm:h-[466px] rounded-lg sm:rounded-2xl" />
          <Skeleton className="h-[300px] sm:h-[466px] rounded-lg sm:rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
          <Skeleton className="h-[300px] sm:h-[407px] rounded-lg sm:rounded-xl" />
          <Skeleton className="h-[300px] sm:h-[407px] rounded-lg sm:rounded-xl" />
        </div>
      </div>
    );
  }

  const totalCourses = summary?.total_courses ?? 0;
  const totalStudents = summary?.total_students ?? 0;
  const totalSalesAmount = summary?.total_sales_amount ?? 0;
  const averageRating = summary?.average_rating ?? 0;
  const totalSales = courses.reduce((sum, c) => sum + c.total_sales, 0);
  const totalReviews = reviewsData?.total_reviews ?? courses.reduce((sum, c) => sum + c.reviews_count, 0);

  return (
    <div className="w-full px-0 py-4 sm:py-6 space-y-3 sm:space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        <DashboardStatCard
          icon={Wallet}
          value={`$${totalSalesAmount.toLocaleString()}`}
          title={t("totalRevenue")}
          trend={{
            value: `${totalCourses} ${t("courses")}`,
            isPositive: true,
          }}
        />
        <DashboardStatCard
          icon={TrendingUp}
          value={`${totalSales}`}
          title={t("totalSales")}
          subtitle={`${totalSales} ${t("salesAcrossCourses")}`}
        />
        <DashboardStatCard
          icon={Users}
          value={totalStudents}
          title={t("students")}
          trend={{
            value: `${totalStudents} ${t("enrolled")}`,
            isPositive: true,
          }}
        />
        <DashboardStatCard
          icon={Star}
          value={averageRating.toFixed(1)}
          title={t("reviewsCard")}
          subtitle={`${totalReviews} ${t("total")}`}
        />
      </div>

      {/* Charts Row 1 - Student Enrollment & Top Performing Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
        {/* Student Enrollment Chart */}
        {!studentsData && studentsLoading ? (
          <Skeleton className="h-[300px] sm:h-[466px] rounded-lg sm:rounded-2xl" />
        ) : studentsData ? (
          <StudentEnrollmentChart 
            data={studentsData} 
            period={studentPeriod}
            onPeriodChange={setStudentPeriod}
          />
        ) : (
          <div className="bg-white rounded-lg sm:rounded-2xl p-3 sm:p-4 h-[300px] sm:h-[466px] flex items-center justify-center border border-gray-100">
            <div className="text-center text-gray-500">
              <p className="text-base sm:text-lg font-semibold">{t("studentEnrollment")}</p>
              <p className="text-xs sm:text-sm mt-1">{t("noStudentData")}</p>
            </div>
          </div>
        )}

        {/* Top Performing Courses */}
        {topCourses.length > 0 ? (
          <TopPerformingCourses courses={topCourses} />
        ) : (
          <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 h-[300px] sm:h-[466px] flex items-center justify-center border border-gray-100">
            <div className="text-center text-gray-500">
              <p className="text-base sm:text-lg font-semibold">{t("topPerformingCourses")}</p>
              <p className="text-xs sm:text-sm mt-1">{t("noCourseData")}</p>
            </div>
          </div>
        )}
      </div>

      {/* Charts Row 2 - Revenue & Rating Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
        {/* Revenue Chart */}
        {!revenueData && revenueLoading ? (
          <Skeleton className="h-[300px] sm:h-[407px] rounded-lg sm:rounded-xl" />
        ) : (
          <RevenueChart
            data={revenueChartData}
            title={t("revenue")}
            period={revenuePeriod}
            onPeriodChange={setRevenuePeriod}
          />
        )}

        {/* Rating Trends Chart */}
        {!reviewsData && reviewsLoading ? (
          <Skeleton className="h-[300px] sm:h-[407px] rounded-lg sm:rounded-xl" />
        ) : reviewsData ? (
          <RatingTrendsChart 
            data={reviewsData}
            period={ratingPeriod}
            onPeriodChange={setRatingPeriod}
          />
        ) : (
          <div className="bg-white rounded-lg sm:rounded-2xl p-3 sm:p-4 h-[300px] sm:h-[466px] flex items-center justify-center border border-gray-100">
            <div className="text-center text-gray-500">
              <p className="text-base sm:text-lg font-semibold">{t("ratingTrends")}</p>
              <p className="text-xs sm:text-sm mt-1">{t("noReviewData")}</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
