export interface Review {
  id: number;
  webinar: {
    id: number;
    title: string;
    image: string;
  };
  student: {
    id: number;
    full_name: string | null;
    avatar: string;
  };
  rating: string;
  title: string | null;
  description: string;
  status: string;
  helpful_count: number;
  comments_count: number;
  comments: any[];
  created_at: number;
  updated_at: number | null;
}

export interface ReviewsAnalytics {
  total_reviews: number;
  average_rating: number;
  rating_distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface ReviewsSummary {
  total_reviews: number;
  average_rating: number;
  rating_distribution: {
    '1': number;
    '2': number;
    '3': number;
    '4': number;
    '5': number;
  };
  recent_reviews: Review[];
}

export interface ReviewsData {
  reviews: Review[];
  summary: ReviewsSummary;
}
