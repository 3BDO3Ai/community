"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getDashboardCourses,
  getDashboardCourseDetails,
  getRevenueChart,
  getReviewsAnalytics,
  getStudents,
} from "@/services/instructor/dashboard.api";

export const DASHBOARD_QUERY_KEYS = {
  courses: ["instructor", "dashboard", "courses"] as const,
  courseDetails: (courseId: number | string) =>
    ["instructor", "dashboard", "course-details", courseId] as const,
  revenueChart: (period: string) =>
    ["instructor", "dashboard", "revenue-chart", period] as const,
  reviewsAnalytics: (period: string) =>
    ["instructor", "dashboard", "reviews-analytics", period] as const,
  students: (period: string) =>
    ["instructor", "dashboard", "students", period] as const,
};

/**
 * Fetch all instructor courses + summary stats from GET /instructor/courses
 */
export const useDashboardCourses = () => {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.courses,
    queryFn: getDashboardCourses,
  });
};

/**
 * Fetch detailed course info (students, reviews, charts) from GET /instructor/courses/:courseId
 */
export const useDashboardCourseDetails = (courseId: number | string) => {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.courseDetails(courseId),
    queryFn: () => getDashboardCourseDetails(courseId),
    enabled: !!courseId,
  });
};

/**
 * Fetch revenue chart data with period filter from GET /instructor/finance/revenue-chart
 */
export const useRevenueChart = (
  period: "daily" | "weekly" | "monthly" | "yearly" = "monthly"
) => {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.revenueChart(period),
    queryFn: () => getRevenueChart(period),
  });
};

/**
 * Fetch reviews analytics from GET /instructor/reviews/analytics
 */
export const useReviewsAnalytics = (
  period: "daily" | "weekly" | "monthly" | "yearly" = "weekly"
) => {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.reviewsAnalytics(period),
    queryFn: () => getReviewsAnalytics(period),
  });
};

/**
 * Fetch all students from GET /instructor/students
 */
export const useStudents = (
  period: "daily" | "weekly" | "monthly" | "yearly" = "weekly"
) => {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.students(period),
    queryFn: () => getStudents(period),
  });
};
