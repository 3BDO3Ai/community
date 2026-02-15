import { api } from '../api/auth.api';
import { Review, ReviewsData, ReviewsAnalytics } from '@/types/Review';

export interface ReviewsResponse {
  success: boolean;
  status: string;
  message: string;
  data: ReviewsData;
}

export interface ReviewsAnalyticsResponse {
  success: boolean;
  status: string;
  message: string;
  data: ReviewsAnalytics;
}

export const getReviews = async (): Promise<Review[]> => {
  const response = await api.get<ReviewsResponse>('/instructor/reviews');
  return response.data.data.reviews;
};


export const getReviewsAnalytics = async (): Promise<ReviewsAnalytics> => {
  const response = await api.get<ReviewsAnalyticsResponse>('/instructor/reviews/analytics');
  return response.data.data;
};


export const getReviewsData = async (): Promise<ReviewsData> => {
  const response = await api.get<ReviewsResponse>('/instructor/reviews');
  return response.data.data;
};
