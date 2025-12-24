"use client"
import { getSurveyAPI } from '@/services/public/survey.api';
import { useQuery } from '@tanstack/react-query'
export function useSurveyQuery() {
  return useQuery({
    queryKey: ['survey'],
    queryFn: async () => await getSurveyAPI(),
  });
}