"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getStudentAnalytics,
  getStudentCourses,
  getStudentQuizzes,
  getStudentCertificates,
  getStudentFinancial,
  getStudentAssignments,
  getAcademicRecords,
  getStudentWishlist,
  getStudentProfile,
  updateStudentProfile,
  updateStudentProfileWithImages,
  changeStudentPassword,
  updateStudentSettings,
  getStudentCheckout,
  getStudentWebCheckoutLink,
  getLeaderboard,
  getStudentBadges,
} from "@/services/student/dashboard.api";
import type {
  UpdateProfilePayload,
  ChangePasswordPayload,
  UpdateSettingsPayload,
  AnalyticsTimeFilter,
} from "@/types/student/dashboard.types";
import { toast } from "sonner";

export const STUDENT_QUERY_KEYS = {
  analytics: (timeFilter: AnalyticsTimeFilter) =>
    ["student", "dashboard", "analytics", timeFilter] as const,
  courses: (page: number) =>
    ["student", "dashboard", "courses", page] as const,
  quizzes: (page: number) =>
    ["student", "dashboard", "quizzes", page] as const,
  certificates: (page: number) =>
    ["student", "dashboard", "certificates", page] as const,
  financial: ["student", "dashboard", "financial"] as const,
  assignments: (page: number) =>
    ["student", "dashboard", "assignments", page] as const,
  academicRecords: ["student", "dashboard", "academic-records"] as const,
  wishlist: (page: number) =>
    ["student", "dashboard", "wishlist", page] as const,
  profile: ["student", "dashboard", "profile"] as const,
  checkout: (discountId?: number) =>
    ["student", "dashboard", "checkout", discountId ?? "none"] as const,
  leaderboard: ["student", "dashboard", "leaderboard"] as const,
  badges: ["student", "dashboard", "badges"] as const,
};

export const useStudentAnalytics = (timeFilter: AnalyticsTimeFilter = "month") => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.analytics(timeFilter),
    queryFn: () => getStudentAnalytics(timeFilter),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  });
};

export const useStudentCourses = (page = 1) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.courses(page),
    queryFn: () => getStudentCourses(page),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  });
};

export const useStudentQuizzes = (page = 1) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.quizzes(page),
    queryFn: () => getStudentQuizzes(page),
    retry: 1,
  });
};

export const useStudentCertificates = (page = 1) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.certificates(page),
    queryFn: () => getStudentCertificates(page),
    retry: 1,
  });
};

export const useStudentFinancial = () => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.financial,
    queryFn: getStudentFinancial,
    retry: 1,
  });
};

export const useStudentAssignments = (page = 1) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.assignments(page),
    queryFn: () => getStudentAssignments(page),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  });
};

export const useAcademicRecords = () => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.academicRecords,
    queryFn: getAcademicRecords,
    staleTime: 5 * 60 * 1000,
  });
};

export const useStudentWishlist = (page = 1) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.wishlist(page),
    queryFn: () => getStudentWishlist(page),
  });
};

export const useStudentProfile = () => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.profile,
    queryFn: getStudentProfile,
    staleTime: 5 * 60 * 1000,
  });
};

export const useStudentCheckout = (discountId?: number) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.checkout(discountId),
    queryFn: () => getStudentCheckout(discountId),
    retry: 1,
  });
};

export const useStudentWebCheckout = () => {
  return useMutation({
    mutationFn: (discountId?: number) => getStudentWebCheckoutLink(discountId),
  });
};

export const useUpdateStudentProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      updateStudentProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: STUDENT_QUERY_KEYS.profile,
      });
      toast.success("Profile updated successfully");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });
};

export const useUpdateStudentProfileWithImages = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) =>
      updateStudentProfileWithImages(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: STUDENT_QUERY_KEYS.profile,
      });
      toast.success("Profile updated successfully");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      changeStudentPassword(payload),
    onSuccess: () => {
      toast.success("Password changed successfully");
    },
    onError: () => {
      toast.error("Failed to change password");
    },
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateSettingsPayload) =>
      updateStudentSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: STUDENT_QUERY_KEYS.profile,
      });
      toast.success("Settings updated successfully");
    },
    onError: () => {
      toast.error("Failed to update settings");
    },
  });
};

export const useStudentLeaderboard = () => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.leaderboard,
    queryFn: getLeaderboard,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 1,
  });
};

export const useStudentBadges = () => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.badges,
    queryFn: getStudentBadges,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  });
};
