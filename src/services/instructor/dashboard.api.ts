import { api } from "../api/auth.api";
import type {
  DashboardCoursesResponse,
  DashboardCourseDetailsResponse,
  RevenueChartResponse,
  ReviewsAnalytics,
  StudentsResponse,
} from "@/types/admin/dashboard.types";

export const getDashboardCourses =
  async (): Promise<DashboardCoursesResponse> => {
    const res = await api.get("/instructor/courses");
    return res.data.data;
  };


export const getDashboardCourseDetails = async (
  courseId: number | string
): Promise<DashboardCourseDetailsResponse> => {
  const res = await api.get(`/instructor/courses/${courseId}`);
  return res.data.data;
};


const calculateDateRange = (interval: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
  const now = new Date();
  const to = now.toISOString().split('T')[0]; 
  let from: string;
  
  switch (interval) {
    case 'daily': {
      const dailyDate = new Date(now);
      dailyDate.setDate(dailyDate.getDate() - 30);
      from = dailyDate.toISOString().split('T')[0];
      break;
    }
    case 'weekly': {
      const weeklyDate = new Date(now);
      weeklyDate.setDate(weeklyDate.getDate() - (12 * 7));
      from = weeklyDate.toISOString().split('T')[0];
      break;
    }
    case 'monthly': {
      const monthlyDate = new Date(now);
      monthlyDate.setMonth(monthlyDate.getMonth() - 12);
      from = monthlyDate.toISOString().split('T')[0];
      break;
    }
    case 'yearly': {
      const yearlyDate = new Date(now);
      yearlyDate.setFullYear(yearlyDate.getFullYear() - 5);
      from = yearlyDate.toISOString().split('T')[0];
      break;
    }
    default: {
      const defaultDate = new Date(now);
      defaultDate.setMonth(defaultDate.getMonth() - 12);
      from = defaultDate.toISOString().split('T')[0];
    }
  }
  
  return { from, to };
};


export const getRevenueChart = async (
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly'
): Promise<RevenueChartResponse> => {
  const { from, to } = calculateDateRange(period);
  
  const intervalMap: Record<string, string> = {
    daily: 'day',
    weekly: 'week',
    monthly: 'month',
    yearly: 'year'
  };
  
  const interval = intervalMap[period] || 'month';
  
  const res = await api.get(
    `/instructor/finance/revenue-chart?from=${from}&to=${to}&interval=${interval}`
  );
  return res.data.data;
};


export const getReviewsAnalytics = async (
  _period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'weekly'
): Promise<ReviewsAnalytics> => {
  const res = await api.get(`/instructor/reviews`);
  const apiData = res.data.data;
  
  const ratingDistribution = apiData.summary?.rating_distribution ? {
    five_star: apiData.summary.rating_distribution["5"] || 0,
    four_star: apiData.summary.rating_distribution["4"] || 0,
    three_star: apiData.summary.rating_distribution["3"] || 0,
    two_star: apiData.summary.rating_distribution["2"] || 0,
    one_star: apiData.summary.rating_distribution["1"] || 0,
  } : undefined;
  
  return {
    average_rating: apiData.summary?.average_rating || 0,
    total_reviews: apiData.summary?.total_reviews || 0,
    rating_distribution: ratingDistribution,
    review_trends: apiData.review_trends,
    top_rated_courses: apiData.top_rated_courses,
    most_reviewed_courses: apiData.most_reviewed_courses,
  };
};


export const getStudents = async (
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'weekly'
): Promise<StudentsResponse> => {
  const { from, to } = calculateDateRange(period);
  
    const intervalMap: Record<string, string> = {
    daily: 'day',
    weekly: 'week',
    monthly: 'month',
    yearly: 'year'
  };
  
  const interval = intervalMap[period] || 'week';
  
  const res = await api.get(
    `/instructor/students?from=${from}&to=${to}&interval=${interval}`
  );
  return res.data.data;
};
