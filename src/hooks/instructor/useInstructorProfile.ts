"use client"

import { useQuery } from "@tanstack/react-query"
import { getInstructorProfile } from "@/services/instructor/profile.api"

export const useInstructorProfile = () => {
  return useQuery({
    queryKey: ["instructor-profile"],
    queryFn: getInstructorProfile,
    staleTime: 5 * 60 * 1000, 
    refetchOnMount: "always",
    refetchOnWindowFocus: false
  })
}
