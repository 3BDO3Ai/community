"use client";

import { useMemo, useState, useEffect } from "react";
import Cookies from "js-cookie";
import { api } from "@/services/api/auth.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type EndpointMethod = "GET" | "PUT" | "POST" | "DELETE";
type BodyType = "none" | "json" | "form-data";
type QueryParamPrimitive = string | number | boolean;
type QueryParamValue = QueryParamPrimitive | QueryParamPrimitive[];

type EndpointConfig = {
  id: string;
  name: string;
  method: EndpointMethod;
  path: string;
  baseUrlType?: "api" | "root";
  bodyType: BodyType;
  defaultBody?: Record<string, unknown>;
  params?: Record<string, QueryParamValue>;
  /** When true, appends ?page=N to the request */
  paginated?: boolean;
  /** Top-level tab label */
  tab?: string;
  /** Category for grouping endpoints */
  category?: string;
  description?: string;
};

type EndpointResult = {
  loading: boolean;
  status?: number;
  ok?: boolean;
  durationMs?: number;
  data?: unknown;
  error?: string;
};

const CORE_TAB = "Core API Tests";
const GAMIFICATION_TAB = "Gamification & Coin Conversion";
const COMMUNITY_TAB = "Community Collection API";

const ENDPOINTS: EndpointConfig[] = [
  // ── Dashboard & Profile Endpoints ────────────────────────────────────
  {
    id: "analytics",
    name: "1. Dashboard Analytics",
    method: "GET",
    path: "/panel/dashboard/analytics",
    bodyType: "none",
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "courses-all",
    name: "2. Enrolled Courses (All Status)",
    method: "GET",
    path: "/panel/dashboard/courses",
    bodyType: "none",
    paginated: true,
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "courses-active",
    name: "2.1 Enrolled Courses (Active)",
    method: "GET",
    path: "/panel/dashboard/courses",
    bodyType: "none",
    paginated: true,
    params: {
      is_completed: 0,
      is_compeleted: 0,
    },
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "courses-completed",
    name: "2.2 Enrolled Courses (Completed)",
    method: "GET",
    path: "/panel/dashboard/courses",
    bodyType: "none",
    paginated: true,
    params: {
      is_completed: 1,
      is_compeleted: 1,
    },
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "quizzes",
    name: "3. Student Quizzes",
    method: "GET",
    path: "/panel/dashboard/quizzes",
    bodyType: "none",
    paginated: true,
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "certificates",
    name: "4. Student Certificates",
    method: "GET",
    path: "/panel/dashboard/certificates",
    bodyType: "none",
    paginated: true,
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "financial",
    name: "5. Financial Information",
    method: "GET",
    path: "/panel/dashboard/financial",
    bodyType: "none",
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "assignments",
    name: "6. Student Assignments",
    method: "GET",
    path: "/panel/dashboard/assignments",
    bodyType: "none",
    paginated: true,
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "academic-records",
    name: "7. Academic Records",
    method: "GET",
    path: "/panel/dashboard/academic-records",
    bodyType: "none",
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "leaderboard",
    name: "8. Leaderboard",
    method: "GET",
    path: "/panel/dashboard/leaderboard",
    bodyType: "none",
    category: "Dashboard & Profile",
    tab: CORE_TAB,
    description: "Returns the student leaderboard with rankings, coins, badges, and completed courses.",
  },
  {
    id: "profile-get",
    name: "9. Get Profile",
    method: "GET",
    path: "/panel/dashboard/profile",
    bodyType: "none",
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "profile-update-json",
    name: "10. Update Profile (JSON)",
    method: "PUT",
    path: "/panel/dashboard/profile",
    bodyType: "json",
    defaultBody: {
      full_name: "Ahmed Hassan Updated",
      mobile: "+201234567890",
      bio: "Updated bio text - Medical student passionate about radiology",
      about:
        "I am a final year medical student with special interest in diagnostic imaging and ultrasound technology. Currently preparing for FRCR examination.",
      headline: "Senior Medical Student | Radiology Enthusiast",
      address: "456 New Medical Street, Cairo",
      country_id: 64,
      province_id: 128,
      city_id: 256,
      district_id: 512,
      location: "Cairo, Egypt",
      level_of_training: "Senior Medical Student",
      language: "en",
      timezone: "Africa/Cairo",
    },
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "profile-update-form",
    name: "10. Update Profile (With Images)",
    method: "PUT",
    path: "/panel/dashboard/profile",
    bodyType: "form-data",
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "change-password",
    name: "11. Change Password",
    method: "PUT",
    path: "/panel/dashboard/change-password",
    bodyType: "json",
    defaultBody: {
      current_password: "oldPassword123",
      new_password: "newSecurePassword456",
      new_password_confirmation: "newSecurePassword456",
    },
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  {
    id: "settings",
    name: "12. Update Settings (Username/Email)",
    method: "PUT",
    path: "/panel/dashboard/settings",
    bodyType: "json",
    defaultBody: {
      username: "new_username123",
      email: "newemail@example.com",
      password_confirmation: "currentPassword123",
    },
    category: "Dashboard & Profile",
    tab: CORE_TAB,
  },
  // ── Student Content Access ────────────────────────────────────────────
  {
    id: "course-content",
    name: "13. Get Course Content (with access check)",
    method: "GET",
    path: "/panel/student-content/courses/{courseId}",
    bodyType: "none",
    category: "Student Content",
    tab: CORE_TAB,
  },
  {
    id: "topic-content",
    name: "14. Get Topic Content (with access check)",
    method: "GET",
    path: "/panel/student-content/courses/{courseId}/topics/{topicId}",
    bodyType: "none",
    category: "Student Content",
    tab: CORE_TAB,
  },
  {
    id: "task-content",
    name: "15. Get Task Content (with access check)",
    method: "GET",
    path: "/panel/student-content/courses/{courseId}/tasks/{taskId}",
    bodyType: "none",
    category: "Student Content",
    tab: CORE_TAB,
  },
  // ── Points System CRUD ────────────────────────────────────────────────
  {
    id: "points-get",
    name: "16. Get Student Points",
    method: "GET",
    path: "/panel/student-content/points",
    bodyType: "none",
    category: "Points System",
    tab: CORE_TAB,
  },
  {
    id: "points-add",
    name: "17. Add Points to Student",
    method: "POST",
    path: "/panel/student-content/points",
    bodyType: "json",
    defaultBody: {
      points: 100,
    },
    category: "Points System",
    tab: CORE_TAB,
  },
  {
    id: "points-update",
    name: "18. Update/Override Student Points",
    method: "PUT",
    path: "/panel/student-content/points",
    bodyType: "json",
    defaultBody: {
      points: 50,
    },
    category: "Points System",
    tab: CORE_TAB,
  },
  {
    id: "points-delete",
    name: "19. Reset Student Points to Zero",
    method: "DELETE",
    path: "/panel/student-content/points",
    bodyType: "none",
    category: "Points System",
    tab: CORE_TAB,
  },
  // ── Streak System CRUD ────────────────────────────────────────────────
  {
    id: "streak-get",
    name: "20. Get Student Login Streak",
    method: "GET",
    path: "/panel/student-content/streak",
    bodyType: "none",
    category: "Streak System",
    tab: CORE_TAB,
  },
  {
    id: "streak-increment",
    name: "21. Increment Student Streak",
    method: "POST",
    path: "/panel/student-content/streak",
    bodyType: "none",
    category: "Streak System",
    tab: CORE_TAB,
  },
  {
    id: "streak-delete",
    name: "22. Reset Student Streak to Zero",
    method: "DELETE",
    path: "/panel/student-content/streak",
    bodyType: "none",
    category: "Streak System",
    tab: CORE_TAB,
  },
  // ── Stars System ──────────────────────────────────────────────────────
  {
    id: "stars-get",
    name: "23. Get Student Stars",
    method: "GET",
    path: "/panel/student-content/stars",
    bodyType: "none",
    category: "Stars System",
    tab: CORE_TAB,
  },
  {
    id: "stars-add",
    name: "24. Add Star to Student (+1)",
    method: "POST",
    path: "/panel/student-content/add-star",
    bodyType: "none",
    category: "Stars System",
    tab: CORE_TAB,
  },
  {
    id: "stars-delete",
    name: "25. Reset Student Stars to Zero",
    method: "DELETE",
    path: "/panel/student-content/stars",
    bodyType: "none",
    category: "Stars System",
    tab: CORE_TAB,
  },
  // ── Gamification & Coin Conversion ───────────────────────────────────
  {
    id: "game-streak-info",
    name: "1. Get Streak Information",
    method: "GET",
    path: "/panel/dashboard/streak",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Gamification",
    description: "Returns current streak, longest streak, and recent activity (last 7 days).",
  },
  {
    id: "game-coins-history",
    name: "2. Get Coins & Tickets History",
    method: "GET",
    path: "/panel/dashboard/coins-tickets-history",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Gamification",
    description: "Returns coin and ticket balance with transaction history.",
  },
  {
    id: "game-convert-coins",
    name: "3. Convert Coins to Tickets",
    method: "POST",
    path: "/panel/dashboard/convert-coins",
    bodyType: "json",
    defaultBody: {
      coins_amount: 100,
    },
    tab: GAMIFICATION_TAB,
    category: "Gamification",
    description: "Converts coins to tickets based on the configured exchange rate.",
  },
  {
    id: "game-stars-history",
    name: "4. Get Stars History",
    method: "GET",
    path: "/panel/dashboard/stars-history",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Gamification",
    description: "Returns total stars earned and star transaction history.",
  },
  {
    id: "game-badges",
    name: "5. Get Badges",
    method: "GET",
    path: "/panel/dashboard/badges",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Gamification",
    description: "Returns earned badges, locked badges, and the next badge to unlock.",
  },
  {
    id: "battery-courses",
    name: "6. Get Enrolled Courses with Battery Progress",
    method: "GET",
    path: "/panel/dashboard/courses",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Battery Gamification",
    description: "Returns enrolled courses with battery progress data in each course object.",
  },
  {
    id: "battery-progress-course",
    name: "7. Get Battery Progress for Specific Course",
    method: "GET",
    path: "/panel/dashboard/battery-progress/{courseId}",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Battery Gamification",
    description: "Returns detailed battery progress for a specific course by difficulty level.",
  },
  {
    id: "battery-stats-overall",
    name: "8. Get Overall Battery Statistics",
    method: "GET",
    path: "/panel/dashboard/battery-stats",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Battery Gamification",
    description: "Returns aggregated battery statistics across all enrolled courses.",
  },
  {
    id: "content-points-get",
    name: "9. Get Points",
    method: "GET",
    path: "/panel/student-content/points",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Student Content Gamification",
    description: "Gets the student's current points state.",
  },
  {
    id: "content-points-add",
    name: "10. Add Points",
    method: "POST",
    path: "/panel/student-content/points",
    bodyType: "json",
    defaultBody: {
      points: 10,
      reason: "Course completion",
    },
    tab: GAMIFICATION_TAB,
    category: "Student Content Gamification",
    description: "Adds points to the student account.",
  },
  {
    id: "content-streak-get",
    name: "11. Get Streak",
    method: "GET",
    path: "/panel/student-content/streak",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Student Content Gamification",
    description: "Gets student streak information.",
  },
  {
    id: "content-streak-increment",
    name: "12. Increment Streak",
    method: "POST",
    path: "/panel/student-content/streak",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Student Content Gamification",
    description: "Increments the student's streak.",
  },
  {
    id: "content-add-star",
    name: "13. Add Star",
    method: "POST",
    path: "/panel/student-content/add-star",
    bodyType: "json",
    defaultBody: {
      course_id: 123,
      reason: "Excellent performance",
    },
    tab: GAMIFICATION_TAB,
    category: "Student Content Gamification",
    description: "Adds a star to the student's achievement record.",
  },
  {
    id: "game-leaderboard",
    name: "14. Leaderboard",
    method: "GET",
    path: "/panel/dashboard/leaderboard",
    bodyType: "none",
    tab: GAMIFICATION_TAB,
    category: "Gamification",
    description: "Returns the student leaderboard with rankings, coins, badges, and completed courses.",
  },
  // ── Community Collection API ────────────────────────────────────────
  {
    id: "community-feed",
    name: "1. Get Community Feed",
    method: "GET",
    path: "/api/development/panel/community/feed",
    baseUrlType: "root",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Feed & Discovery",
    params: {
      sort: "most_helpful",
      per_page: 15,
    },
    paginated: true,
    description: "Get community homepage feed with filtering options. Default sort uses most_helpful because recent/popular/answered/unanswered currently fail on backend in this environment.",
  },
  {
    id: "community-featured-channels",
    name: "2. Get Featured Channels",
    method: "GET",
    path: "/panel/community/featured-channels",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Feed & Discovery",
    description: "Get featured channels for sidebar display.",
  },
  {
    id: "community-list-channels",
    name: "3. List All Channels",
    method: "GET",
    path: "/panel/community/channels",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    params: {
      per_page: 12,
    },
    paginated: true,
    description: "List all available channels. Add discipline or search filters only after confirming real values from the response.",
  },
  {
    id: "community-channel-details",
    name: "4. Get Channel Details",
    method: "GET",
    path: "/panel/community/channels/{channelSlug}",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    description: "Get channel details including tracks, topics, and statistics. Use a real channel slug from the channels list response.",
  },
  {
    id: "community-channel-posts",
    name: "5. Get Channel Posts",
    method: "GET",
    path: "/panel/community/channels/{channelSlug}/posts",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    params: {
      sort: "recent",
      per_page: 15,
    },
    paginated: true,
    description: "Get posts within a specific channel with filters.",
  },
  {
    id: "community-join-channel",
    name: "6. Join Channel",
    method: "POST",
    path: "/panel/community/channels/{channelId}/join",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    description: "Join a channel using a real numeric channel id.",
  },
  {
    id: "community-leave-channel",
    name: "7. Leave Channel",
    method: "POST",
    path: "/panel/community/channels/{channelId}/leave",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    description: "Leave a channel using a real numeric channel id.",
  },
  {
    id: "community-channel-members",
    name: "8. Get Channel Members",
    method: "GET",
    path: "/panel/community/channels/{channelSlug}/members",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    params: {
      sort: "recent_joins",
      per_page: 20,
    },
    paginated: true,
    description: "Get channel members list.",
  },
  {
    id: "community-top-contributors",
    name: "9. Get Top Contributors",
    method: "GET",
    path: "/panel/community/channels/{channelSlug}/top-contributors",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    description: "Get top 5 contributors for a channel.",
  },
  {
    id: "community-channel-activity",
    name: "10. Get Channel Activity",
    method: "GET",
    path: "/panel/community/channels/{channelSlug}/activity",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Channels",
    description: "Get channel activity statistics.",
  },
  {
    id: "community-post-details",
    name: "11. Get Post Details",
    method: "GET",
    path: "/panel/community/posts/{postId}",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Posts",
    description: "Get single post details with all comments.",
  },
  {
    id: "community-create-post",
    name: "12. Create Post",
    method: "POST",
    path: "/panel/community/posts",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Posts",
    defaultBody: {
      title: "Best practices for FEA mesh convergence",
      description:
        "I'm working on my final year project and need help with mesh convergence in ANSYS. What are the best practices to ensure accurate results?",
      channel_id: 5,
      type: "question",
      tags: ["FEA", "ANSYS", "Mesh"],
      attachments: [],
    },
    description: "Create a new community post.",
  },
  {
    id: "community-update-post",
    name: "13. Update Post",
    method: "PUT",
    path: "/panel/community/posts/{postId}",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Posts",
    defaultBody: {
      title: "Updated: Best practices for FEA mesh convergence",
      description:
        "I'm working on my final year project and need help with mesh convergence in ANSYS. What are the best practices to ensure accurate results? I've tried several approaches but still getting inconsistent results.",
      tags: ["FEA", "ANSYS", "Mesh", "Convergence"],
    },
    description: "Update own post.",
  },
  {
    id: "community-delete-post",
    name: "14. Delete Post",
    method: "DELETE",
    path: "/panel/community/posts/{postId}",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Posts",
    description: "Delete own post (or admin can delete any).",
  },
  {
    id: "community-like-post",
    name: "15. Like Post",
    method: "POST",
    path: "/panel/community/posts/{postId}/like",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Posts",
    description: "Toggle like on a post.",
  },
  {
    id: "community-bookmark-post",
    name: "16. Bookmark Post",
    method: "POST",
    path: "/panel/community/posts/{postId}/bookmark",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Posts",
    description: "Toggle bookmark on a post.",
  },
  {
    id: "community-report-post",
    name: "17. Report Post",
    method: "POST",
    path: "/panel/community/posts/{postId}/report",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Posts",
    defaultBody: {
      reason: "spam",
      description: "This post appears to be promotional spam content",
    },
    description: "Report a post for moderation.",
  },
  {
    id: "community-add-comment",
    name: "18. Add Comment",
    method: "POST",
    path: "/panel/community/posts/{postId}/comments",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Comments",
    defaultBody: {
      description:
        "Have you tried using adaptive meshing? It can significantly improve convergence. Also, make sure to check the mesh quality metrics before running the analysis.",
      parent_id: null,
      attach: null,
    },
    description: "Add a comment or answer to a post.",
  },
  {
    id: "community-update-comment",
    name: "19. Update Comment",
    method: "PUT",
    path: "/panel/community/comments/{commentId}",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Comments",
    defaultBody: {
      description:
        "Have you tried using adaptive meshing? It can significantly improve convergence. Also, make sure to check the mesh quality metrics before running the analysis. I recommend starting with a coarse mesh and gradually refining.\n\nAdditional tips:\n- Use hexahedral elements when possible\n- Check aspect ratios\n- Verify boundary conditions",
    },
    description: "Update own comment.",
  },
  {
    id: "community-delete-comment",
    name: "20. Delete Comment",
    method: "DELETE",
    path: "/panel/community/comments/{commentId}",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Comments",
    description: "Delete own comment.",
  },
  {
    id: "community-like-comment",
    name: "21. Like Comment",
    method: "POST",
    path: "/panel/community/comments/{commentId}/like",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Comments",
    description: "Toggle like on a comment.",
  },
  {
    id: "community-mark-solution",
    name: "22. Mark as Solution",
    method: "POST",
    path: "/panel/community/comments/{commentId}/mark-solution",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Comments",
    description: "Mark comment as solution (post author only, questions only).",
  },
  {
    id: "community-pin-comment",
    name: "23. Pin Comment",
    method: "POST",
    path: "/panel/community/comments/{commentId}/pin",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Comments",
    description: "Pin or unpin a comment (post author or admin).",
  },
  {
    id: "community-global-search",
    name: "24. Global Search",
    method: "GET",
    path: "/panel/community/search",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Search & Discovery",
    params: {
      query: "FEA",
      type: "all",
      per_page: 15,
    },
    paginated: true,
    description: "Global search across posts and channels.",
  },
  {
    id: "community-get-tags",
    name: "25. Get Tags",
    method: "GET",
    path: "/panel/community/tags",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Search & Discovery",
    description: "Get available tags with post counts.",
  },
  {
    id: "community-my-posts",
    name: "26. Get My Posts",
    method: "GET",
    path: "/panel/community/my-posts",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Search & Discovery",
    params: {
      status: "all",
      per_page: 15,
    },
    paginated: true,
    description: "Get logged-in panel's posts.",
  },
  {
    id: "community-my-bookmarks",
    name: "27. Get My Bookmarks",
    method: "GET",
    path: "/panel/community/my-bookmarks",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Search & Discovery",
    params: {
      per_page: 15,
    },
    paginated: true,
    description: "Get panel's bookmarked posts.",
  },
  {
    id: "community-notifications",
    name: "28. Get Notifications",
    method: "GET",
    path: "/panel/community/notifications",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Notifications",
    params: {
      type: "all",
      unread: false,
      per_page: 20,
    },
    paginated: true,
    description: "Get community notifications.",
  },
  {
    id: "community-notification-read",
    name: "29. Mark Notification Read",
    method: "POST",
    path: "/panel/community/notifications/{notificationId}/mark-read",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Notifications",
    description: "Mark a notification as read.",
  },
  {
    id: "community-notifications-read-all",
    name: "30. Mark All Read",
    method: "POST",
    path: "/panel/community/notifications/mark-all-read",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Notifications",
    description: "Mark all notifications as read.",
  },
  {
    id: "community-admin-posts",
    name: "31. Get All Posts (Moderation)",
    method: "GET",
    path: "/admin/community/posts",
    baseUrlType: "root",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Admin: Post Moderation",
    params: {
      status: "flagged",
      channel_id: 5,
      reported_only: true,
      per_page: 20,
    },
    paginated: true,
    description: "Get all posts with moderation filters.",
  },
  {
    id: "community-admin-delete-post",
    name: "32. Delete Post (Admin)",
    method: "DELETE",
    path: "/admin/community/posts/{postId}",
    baseUrlType: "root",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Admin: Post Moderation",
    defaultBody: {
      reason: "spam",
      notify_panel: true,
      message:
        "Your post was removed because it violates community guidelines. Please refrain from posting promotional content.",
    },
    description: "Remove a post (admin only).",
  },
  {
    id: "community-admin-delete-comment",
    name: "33. Delete Comment (Admin)",
    method: "DELETE",
    path: "/admin/community/comments/{commentId}",
    baseUrlType: "root",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Admin: Post Moderation",
    defaultBody: {
      reason: "inappropriate_content",
      notify_panel: true,
    },
    description: "Remove a comment (admin only).",
  },
  {
    id: "community-admin-flag-post",
    name: "34. Flag Post",
    method: "POST",
    path: "/admin/community/posts/{postId}/flag",
    baseUrlType: "root",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Admin: Post Moderation",
    defaultBody: {
      reason: "needs_review",
      notes: "Multiple panel reports received for this post",
    },
    description: "Flag a post for review (admin only).",
  },
  {
    id: "community-admin-unflag-post",
    name: "35. Unflag Post",
    method: "POST",
    path: "/admin/community/posts/{postId}/unflag",
    baseUrlType: "root",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Admin: Post Moderation",
    defaultBody: {
      notes: "Reviewed and approved - no violations found",
    },
    description: "Remove flag from a post (admin only).",
  },
  {
    id: "community-admin-reports",
    name: "36. Get Reports",
    method: "GET",
    path: "/admin/community/reports",
    baseUrlType: "root",
    bodyType: "none",
    tab: COMMUNITY_TAB,
    category: "Admin: Report Management",
    params: {
      status: "pending",
      type: "post",
      per_page: 20,
    },
    paginated: true,
    description: "Get all panel-submitted reports.",
  },
  {
    id: "community-admin-resolve-report",
    name: "37. Resolve Report",
    method: "PUT",
    path: "/admin/community/reports/{reportId}/resolve",
    baseUrlType: "root",
    bodyType: "json",
    tab: COMMUNITY_TAB,
    category: "Admin: Report Management",
    defaultBody: {
      action: "removed",
      notes: "Post removed for violating spam policy",
    },
    description: "Resolve a report (admin only).",
  },
];

const FORM_DEFAULTS = {
  full_name: "Ahmed Hassan",
  mobile: "+201234567890",
  bio: "Updated bio with image upload",
  headline: "Medical Student",
};

const buildSearchParams = (params: Record<string, QueryParamValue>) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        searchParams.append(key, String(item));
      });
      return;
    }

    searchParams.append(key, String(value));
  });

  return searchParams.toString();
};

const toRecord = (value: unknown): Record<string, unknown> | null => {
  if (typeof value === "object" && value !== null) {
    return value as Record<string, unknown>;
  }
  return null;
};

const toItemsArray = (value: unknown): Record<string, unknown>[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => toRecord(item))
    .filter((item): item is Record<string, unknown> => item !== null);
};

const readString = (record: Record<string, unknown>, key: string): string | null => {
  const value = record[key];
  return typeof value === "string" && value.trim() ? value : null;
};

const readNumberish = (record: Record<string, unknown>, key: string): string | null => {
  const value = record[key];
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return null;
};

const toFiniteNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
};

const toTrimmedString = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
};

const normalizeCreatePostPayload = (
  payload: unknown,
  fallbackBody: Record<string, unknown> | undefined,
  channelIdValue: string
): Record<string, unknown> => {
  const payloadRecord = toRecord(payload) ?? {};
  const fallbackRecord = fallbackBody ?? {};

  const title =
    toTrimmedString(payloadRecord.title) ??
    toTrimmedString(fallbackRecord.title) ??
    "Best practices for FEA mesh convergence";

  const description =
    toTrimmedString(payloadRecord.description) ??
    toTrimmedString(fallbackRecord.description) ??
    "I am working on my final year project and need help with mesh convergence in ANSYS.";

  const resolvedChannelId =
    toFiniteNumber(payloadRecord.channel_id) ??
    toFiniteNumber(channelIdValue) ??
    toFiniteNumber(fallbackRecord.channel_id) ??
    1;

  const type =
    toTrimmedString(payloadRecord.type) ??
    toTrimmedString(fallbackRecord.type) ??
    "question";

  const tagsSource = Array.isArray(payloadRecord.tags)
    ? payloadRecord.tags
    : Array.isArray(fallbackRecord.tags)
      ? fallbackRecord.tags
      : [];
  const tags = tagsSource.filter((tag): tag is string => typeof tag === "string" && tag.trim().length > 0);

  const attachmentsSource = Array.isArray(payloadRecord.attachments)
    ? payloadRecord.attachments
    : Array.isArray(fallbackRecord.attachments)
      ? fallbackRecord.attachments
      : [];

  return {
    ...fallbackRecord,
    ...payloadRecord,
    title,
    description,
    channel_id: resolvedChannelId,
    type,
    tags,
    attachments: attachmentsSource,
  };
};

const normalizeUpdatePostPayload = (
  payload: unknown,
  fallbackBody: Record<string, unknown> | undefined
): Record<string, unknown> => {
  const payloadRecord = toRecord(payload) ?? {};
  const fallbackRecord = fallbackBody ?? {};

  const title =
    toTrimmedString(payloadRecord.title) ??
    toTrimmedString(fallbackRecord.title) ??
    "Updated: Best practices for FEA mesh convergence";

  const description =
    toTrimmedString(payloadRecord.description) ??
    toTrimmedString(fallbackRecord.description) ??
    "Updated post content.";

  const tagsSource = Array.isArray(payloadRecord.tags)
    ? payloadRecord.tags
    : Array.isArray(fallbackRecord.tags)
      ? fallbackRecord.tags
      : [];
  const tags = tagsSource.filter((tag): tag is string => typeof tag === "string" && tag.trim().length > 0);

  return {
    ...fallbackRecord,
    ...payloadRecord,
    title,
    description,
    tags,
  };
};

const withNoTrailingSlash = (value: string) => value.replace(/\/+$/, "");
const withLeadingSlash = (value: string) => (value.startsWith("/") ? value : `/${value}`);

const getErrorText = (error: unknown): string => {
  if (typeof error === "object" && error !== null) {
    const maybeError = error as {
      message?: string;
      response?: { data?: unknown; status?: number };
    };

    if (maybeError.response?.data) {
      try {
        return JSON.stringify(maybeError.response.data, null, 2);
      } catch {
        return "Request failed with a server error";
      }
    }

    if (maybeError.message) {
      return maybeError.message;
    }
  }

  return "Unknown request error";
};

const normalizeApiErrorPayload = (payload: unknown) => {
  const record = toRecord(payload);
  if (!record) {
    return payload;
  }

  const normalized: Record<string, unknown> = {};

  if (typeof record.message === "string") {
    normalized.message = record.message;
  }
  if (typeof record.error === "string") {
    normalized.error = record.error;
  }
  if (record.errors) {
    normalized.errors = record.errors;
  }
  if (typeof record.file === "string") {
    normalized.file = record.file;
  }
  if (typeof record.line === "number") {
    normalized.line = record.line;
  }

  const message = typeof record.message === "string" ? record.message : "";
  if (message.includes("Attempt to read property \"id\" on null")) {
    normalized.hint =
      "Backend error: authenticated user resolved as null in this endpoint. Frontend request is valid, backend controller or auth guard mapping needs null-safe handling.";
  }

  if (message.includes("Call to undefined function") && message.includes("timeDifference")) {
    normalized.hint =
      "Backend error: feed sorting calls a missing helper function timeDifference(). Use sort=most_helpful until backend fix is deployed.";
  }

  return Object.keys(normalized).length ? normalized : payload;
};

export default function ApiTestView() {
  const [activeTab, setActiveTab] = useState(CORE_TAB);
  const [page, setPage] = useState("1");
  const [token, setToken] = useState("");
  const [tokenSource, setTokenSource] = useState<"cookie" | "manual" | "none">("none");
  const [courseId, setCourseId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [taskId, setTaskId] = useState("");
  const [channelSlug, setChannelSlug] = useState("");
  const [channelId, setChannelId] = useState("");
  const [postId, setPostId] = useState("");
  const [commentId, setCommentId] = useState("");
  const [notificationId, setNotificationId] = useState("");
  const [reportId, setReportId] = useState("");
  const [jsonBodies, setJsonBodies] = useState<Record<string, string>>(() => {
    const entries = ENDPOINTS.filter((endpoint) => endpoint.bodyType === "json").map((endpoint) => [
      endpoint.id,
      JSON.stringify(endpoint.defaultBody ?? {}, null, 2),
    ]);
    return Object.fromEntries(entries);
  });

  const [formFields, setFormFields] = useState(FORM_DEFAULTS);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [results, setResults] = useState<Record<string, EndpointResult>>({});
  const [runningAll, setRunningAll] = useState(false);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_ENDPOINT ?? "https://admin.delveng.com/api/development";
  const rootBaseUrl = useMemo(() => {
    if (/\/api\/development\/?$/i.test(apiBaseUrl)) {
      return apiBaseUrl.replace(/\/api\/development\/?$/i, "");
    }

    if (/\/api\/?$/i.test(apiBaseUrl)) {
      return apiBaseUrl.replace(/\/api\/?$/i, "");
    }

    return apiBaseUrl;
  }, [apiBaseUrl]);

  const getEndpointFullUrl = (endpoint: EndpointConfig, path: string, query: string) => {
    const base = endpoint.baseUrlType === "root" ? rootBaseUrl : apiBaseUrl;
    const normalized = `${withNoTrailingSlash(base)}${withLeadingSlash(path)}`;
    return query ? `${normalized}?${query}` : normalized;
  };

  const hydrateDynamicFields = (endpointId: string, payload: unknown) => {
    const root = toRecord(payload);
    if (!root) {
      return;
    }

    const dataItems = toItemsArray(root.data);

    if (endpointId === "community-list-channels" || endpointId === "community-featured-channels") {
      const firstChannel = dataItems[0];
      if (firstChannel) {
        const slug = readString(firstChannel, "slug");
        const id = readNumberish(firstChannel, "id");
        if (slug) setChannelSlug(slug);
        if (id) setChannelId(id);
      }
      return;
    }

    if (endpointId === "community-feed" || endpointId === "community-channel-posts" || endpointId === "community-my-posts") {
      const firstPost = dataItems[0];
      if (firstPost) {
        const id = readNumberish(firstPost, "id");
        if (id) setPostId(id);
      }
      return;
    }

    if (endpointId === "community-post-details") {
      const postWrapper = toRecord(root.data);
      if (!postWrapper) {
        return;
      }

      const post = toRecord(postWrapper.post) ?? postWrapper;
      const postIdFromResponse = readNumberish(post, "id");
      if (postIdFromResponse) {
        setPostId(postIdFromResponse);
      }

      const comments = toItemsArray(postWrapper.comments ?? post.comments);
      const firstComment = comments[0];
      if (firstComment) {
        const cid = readNumberish(firstComment, "id");
        if (cid) setCommentId(cid);
      }
      return;
    }

    if (endpointId === "community-notifications") {
      const firstNotification = dataItems[0];
      if (firstNotification) {
        const id = readNumberish(firstNotification, "id");
        if (id) setNotificationId(id);
      }
      return;
    }

    if (endpointId === "community-admin-reports") {
      const firstReport = dataItems[0];
      if (firstReport) {
        const id = readNumberish(firstReport, "id");
        if (id) setReportId(id);
      }
    }
  };

  const endpointsByTab = useMemo(() => {
    const grouped: Record<string, Record<string, EndpointConfig[]>> = {};

    ENDPOINTS.forEach((endpoint) => {
      const tab = endpoint.tab || CORE_TAB;
      const category = endpoint.category || "Other";

      if (!grouped[tab]) {
        grouped[tab] = {};
      }

      if (!grouped[tab][category]) {
        grouped[tab][category] = [];
      }

      grouped[tab][category].push(endpoint);
    });

    return grouped;
  }, []);

  const tabLabels = useMemo(() => Object.keys(endpointsByTab), [endpointsByTab]);

  const activeTabEndpoints = useMemo(
    () => Object.values(endpointsByTab[activeTab] || {}).flat(),
    [activeTab, endpointsByTab]
  );

  useEffect(() => {
    const cookieToken = Cookies.get("token");
    if (cookieToken) {
      setToken(cookieToken);
      setTokenSource("cookie");
    } else {
      setTokenSource("none");
    }
  }, []);

  const runEndpoint = async (endpoint: EndpointConfig) => {
    const startedAt = performance.now();
    setResults((prev) => ({
      ...prev,
      [endpoint.id]: {
        ...(prev[endpoint.id] ?? {}),
        loading: true,
        error: undefined,
      },
    }));

    try {
      let endpointPath = endpoint.path;

      // Replace dynamic parameters in the path
      if (endpointPath.includes("{courseId}")) {
        if (!courseId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "courseId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{courseId}", courseId);
      }

      if (endpointPath.includes("{topicId}")) {
        if (!topicId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "topicId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{topicId}", topicId);
      }

      if (endpointPath.includes("{taskId}")) {
        if (!taskId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "taskId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{taskId}", taskId);
      }

      if (endpointPath.includes("{channelSlug}")) {
        if (!channelSlug) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "channelSlug is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{channelSlug}", channelSlug);
      }

      if (endpointPath.includes("{channelId}")) {
        if (!channelId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "channelId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{channelId}", channelId);
      }

      if (endpointPath.includes("{postId}")) {
        if (!postId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "postId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{postId}", postId);
      }

      if (endpointPath.includes("{commentId}")) {
        if (!commentId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "commentId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{commentId}", commentId);
      }

      if (endpointPath.includes("{notificationId}")) {
        if (!notificationId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "notificationId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{notificationId}", notificationId);
      }

      if (endpointPath.includes("{reportId}")) {
        if (!reportId) {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "reportId is required for this endpoint",
            },
          }));
          return;
        }
        endpointPath = endpointPath.replace("{reportId}", reportId);
      }

      const requestConfig: {
        method: EndpointMethod;
        url: string;
        params?: Record<string, QueryParamValue>;
        data?: unknown;
        headers?: Record<string, string>;
      } = {
        method: endpoint.method,
        url:
          endpoint.baseUrlType === "root"
            ? `${withNoTrailingSlash(rootBaseUrl)}${withLeadingSlash(endpointPath)}`
            : endpointPath,
        // The api interceptor already injects the cookie token + x-api-key automatically.
        // Only override Authorization when the user has manually entered a different token.
        headers: tokenSource === "manual" && token ? { Authorization: `Bearer ${token}` } : {},
      };

      if (endpoint.paginated) {
        requestConfig.params = {
          ...(endpoint.params ?? {}),
          page: Number(page) || 1,
        };
      } else if (endpoint.params) {
        requestConfig.params = endpoint.params;
      }

      if (endpoint.bodyType === "json") {
        try {
          const parsedJsonBody = JSON.parse(jsonBodies[endpoint.id] ?? "{}");
          requestConfig.data =
            endpoint.id === "community-create-post"
              ? normalizeCreatePostPayload(parsedJsonBody, endpoint.defaultBody, channelId)
              : endpoint.id === "community-update-post"
                ? normalizeUpdatePostPayload(parsedJsonBody, endpoint.defaultBody)
                : parsedJsonBody;
        } catch {
          setResults((prev) => ({
            ...prev,
            [endpoint.id]: {
              loading: false,
              ok: false,
              error: "Invalid JSON body. Fix the payload and retry.",
            },
          }));
          return;
        }
      }

      if (endpoint.bodyType === "form-data") {
        const formData = new FormData();
        formData.append("full_name", formFields.full_name);
        formData.append("mobile", formFields.mobile);
        formData.append("bio", formFields.bio);
        formData.append("headline", formFields.headline);
        if (avatarFile) formData.append("avatar", avatarFile);
        if (coverFile) formData.append("cover_img", coverFile);
        requestConfig.data = formData;
      }

      const response = await api.request(requestConfig);
      const endedAt = performance.now();

      // If the backend returns HTML it's a 404 / not-implemented endpoint
      const isHtml = typeof response.data === "string" && response.data.trimStart().startsWith("<!DOCTYPE");
      const displayData = isHtml
        ? { error: "Endpoint returned HTML — likely 404 or not yet implemented on the backend." }
        : response.data;

      if (!isHtml) {
        hydrateDynamicFields(endpoint.id, response.data);
      }

      setResults((prev) => ({
        ...prev,
        [endpoint.id]: {
          loading: false,
          ok: !isHtml && response.status < 400,
          status: response.status,
          durationMs: Math.round(endedAt - startedAt),
          data: displayData,
        },
      }));
    } catch (error) {
      const endedAt = performance.now();
      const maybeResponse =
        typeof error === "object" && error !== null
          ? (error as { response?: { status?: number; data?: unknown } }).response
          : undefined;

      setResults((prev) => ({
        ...prev,
        [endpoint.id]: {
          loading: false,
          ok: false,
          status: maybeResponse?.status,
          durationMs: Math.round(endedAt - startedAt),
          data: normalizeApiErrorPayload(maybeResponse?.data),
          error: getErrorText(error),
        },
      }));
    }
  };

  const runAll = async () => {
    setRunningAll(true);
    try {
      for (const endpoint of activeTabEndpoints) {
        // eslint-disable-next-line no-await-in-loop
        await runEndpoint(endpoint);
      }
    } finally {
      setRunningAll(false);
    }
  };

  const clearResults = () => setResults({});

  const hasResults = useMemo(() => Object.keys(results).length > 0, [results]);
  const activeTabHasResults = useMemo(
    () => activeTabEndpoints.some((endpoint) => Boolean(results[endpoint.id])),
    [activeTabEndpoints, results]
  );

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5]">
            Student Dashboard API Test
          </h2>
          <p className="font-montserrat text-sm text-[#666]">
            Run student dashboard requests by tab and inspect their responses in one place.
          </p>
          <p className="font-montserrat text-xs text-[#999] mt-2">
            API Base URL: {apiBaseUrl}
          </p>
          <p className="font-montserrat text-xs text-[#999] mt-1">
            Admin Base URL: {rootBaseUrl}
          </p>
        </div>

        {/* Token Section */}
        <div className="w-full border border-[#e6e6e6] rounded-xl bg-white p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-montserrat font-semibold text-sm text-[#0d0d0d]">Auth Token</span>
            {tokenSource === "cookie" && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#eafbf2] text-[#138a4f] font-semibold">Auto-detected from cookie</span>
            )}
            {tokenSource === "manual" && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#fff3e0] text-[#e65100] font-semibold">Manual</span>
            )}
            {tokenSource === "none" && !token && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#ffecef] text-[#b42318] font-semibold">No token — requests will fail</span>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                setTokenSource(e.target.value ? "manual" : "none");
              }}
              placeholder="Paste your Bearer token here (or log in to auto-detect)"
              className="font-mono text-xs"
            />
            <Button
              variant="outline"
              className="shrink-0"
              onClick={() => {
                const cookieToken = Cookies.get("token");
                if (cookieToken) {
                  setToken(cookieToken);
                  setTokenSource("cookie");
                } else {
                  setToken("");
                  setTokenSource("none");
                }
              }}
            >
              Refresh
            </Button>
          </div>
          {!token && (
            <p className="text-xs text-[#b42318] font-montserrat">
              ⚠️ You are not logged in. Log in at <a href="/en/login" className="underline">/login</a> first, or paste a valid Bearer token above.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="w-[120px]">
            <Input
              value={page}
              onChange={(e) => setPage(e.target.value)}
              type="number"
              min={1}
              placeholder="Page"
            />
          </div>
          <div className="w-[140px]">
            <Input
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              type="number"
              placeholder="courseId"
            />
          </div>
          <div className="w-[120px]">
            <Input
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              type="number"
              placeholder="topicId"
            />
          </div>
          <div className="w-[120px]">
            <Input
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              type="number"
              placeholder="taskId"
            />
          </div>
          <div className="w-[160px]">
            <Input
              value={channelSlug}
              onChange={(e) => setChannelSlug(e.target.value)}
              placeholder="channelSlug"
            />
          </div>
          <div className="w-[140px]">
            <Input
              value={channelId}
              onChange={(e) => setChannelId(e.target.value)}
              type="number"
              placeholder="channelId"
            />
          </div>
          <div className="w-[120px]">
            <Input
              value={postId}
              onChange={(e) => setPostId(e.target.value)}
              type="number"
              placeholder="postId"
            />
          </div>
          <div className="w-[120px]">
            <Input
              value={commentId}
              onChange={(e) => setCommentId(e.target.value)}
              type="number"
              placeholder="commentId"
            />
          </div>
          <div className="w-[140px]">
            <Input
              value={notificationId}
              onChange={(e) => setNotificationId(e.target.value)}
              type="number"
              placeholder="notificationId"
            />
          </div>
          <div className="w-[120px]">
            <Input
              value={reportId}
              onChange={(e) => setReportId(e.target.value)}
              type="number"
              placeholder="reportId"
            />
          </div>
          <Button onClick={runAll} disabled={runningAll} className="h-10 px-5">
            {runningAll ? "Running..." : `Run ${activeTab}`}
          </Button>
          <Button onClick={clearResults} variant="outline" className="h-10 px-5">
            Clear
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="h-auto w-full flex-wrap justify-start rounded-[16px] bg-white p-1.5">
          {tabLabels.map((tabLabel) => (
            <TabsTrigger
              key={tabLabel}
              value={tabLabel}
              className="h-11 rounded-[12px] border-0 bg-transparent px-4 py-2 text-sm font-semibold text-[#666] shadow-none transition-none hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:bg-[#fff3e8] data-[state=active]:text-[#f97316] data-[state=active]:shadow-none"
            >
              {tabLabel}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabLabels.map((tabLabel) => (
          <TabsContent key={tabLabel} value={tabLabel} className="space-y-4">
            {Object.entries(endpointsByTab[tabLabel] || {}).map(([category, endpoints]) => (
              <div key={category} className="space-y-4">
                <div className="sticky top-0 z-10 bg-gradient-to-r from-[#f5f5f5] to-[#ffffff] px-4 py-3 rounded-lg border-l-4 border-[#4f46e5] mt-6 first:mt-0">
                  <h3 className="font-montserrat font-bold text-[16px] text-[#0d0d0d]">{category}</h3>
                </div>

                {endpoints.map((endpoint) => {
                const endpointResult = results[endpoint.id];
                
                // Resolve dynamic parameters in the path
                let resolvedPath = endpoint.path;
                if (endpoint.path.includes("{courseId}")) {
                  resolvedPath = resolvedPath.replace("{courseId}", courseId || "{courseId}");
                }
                if (endpoint.path.includes("{topicId}")) {
                  resolvedPath = resolvedPath.replace("{topicId}", topicId || "{topicId}");
                }
                if (endpoint.path.includes("{taskId}")) {
                  resolvedPath = resolvedPath.replace("{taskId}", taskId || "{taskId}");
                }
                if (endpoint.path.includes("{channelSlug}")) {
                  resolvedPath = resolvedPath.replace("{channelSlug}", channelSlug || "{channelSlug}");
                }
                if (endpoint.path.includes("{channelId}")) {
                  resolvedPath = resolvedPath.replace("{channelId}", channelId || "{channelId}");
                }
                if (endpoint.path.includes("{postId}")) {
                  resolvedPath = resolvedPath.replace("{postId}", postId || "{postId}");
                }
                if (endpoint.path.includes("{commentId}")) {
                  resolvedPath = resolvedPath.replace("{commentId}", commentId || "{commentId}");
                }
                if (endpoint.path.includes("{notificationId}")) {
                  resolvedPath = resolvedPath.replace("{notificationId}", notificationId || "{notificationId}");
                }
                if (endpoint.path.includes("{reportId}")) {
                  resolvedPath = resolvedPath.replace("{reportId}", reportId || "{reportId}");
                }

                const displayParams: Record<string, QueryParamValue> = {
                  ...(endpoint.params ?? {}),
                  ...(endpoint.paginated ? { page: Number(page) || 1 } : {}),
                };
                const paramsQuery = buildSearchParams(displayParams);
                const displayPath = paramsQuery ? `${resolvedPath}?${paramsQuery}` : resolvedPath;

                return (
                  <div key={endpoint.id} className="rounded-xl border border-[#e6e6e6] bg-white p-5 space-y-4">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div>
                        <p className="font-montserrat font-semibold text-[#0d0d0d]">{endpoint.name}</p>
                        <p className="font-montserrat text-sm text-[#666]">
                          <span className="font-semibold">{endpoint.method}</span> {displayPath}
                        </p>
                        {endpoint.description && (
                          <p className="font-montserrat text-xs text-[#777] mt-1">{endpoint.description}</p>
                        )}
                        <p className="font-montserrat text-xs text-[#999] mt-1">
                          Full URL: {getEndpointFullUrl(endpoint, resolvedPath, paramsQuery)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {endpointResult && (
                          <span
                            className={`rounded-full px-3 h-8 inline-flex items-center font-montserrat text-xs font-semibold ${
                              endpointResult.ok
                                ? "bg-[#eafbf2] text-[#138a4f]"
                                : "bg-[#ffecef] text-[#b42318]"
                            }`}
                          >
                            {endpointResult.loading
                              ? "Loading..."
                              : `Status ${endpointResult.status ?? "ERR"} • ${endpointResult.durationMs ?? 0}ms`}
                          </span>
                        )}

                        <Button
                          onClick={() => runEndpoint(endpoint)}
                          disabled={endpointResult?.loading || runningAll}
                          className="h-9"
                        >
                          {endpointResult?.loading ? "Running..." : "Run"}
                        </Button>
                      </div>
                    </div>

                    {(endpoint.path.includes("{courseId}") ||
                      endpoint.path.includes("{topicId}") ||
                      endpoint.path.includes("{taskId}") ||
                      endpoint.path.includes("{channelSlug}") ||
                      endpoint.path.includes("{channelId}") ||
                      endpoint.path.includes("{postId}") ||
                      endpoint.path.includes("{commentId}") ||
                      endpoint.path.includes("{notificationId}") ||
                      endpoint.path.includes("{reportId}")) && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#f9f9f9] p-4 rounded-lg border border-[#e6e6e6]">
                        {endpoint.path.includes("{courseId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">courseId</label>
                            <Input
                              value={courseId}
                              onChange={(e) => setCourseId(e.target.value)}
                              type="number"
                              placeholder="Enter course ID"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{topicId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">topicId</label>
                            <Input
                              value={topicId}
                              onChange={(e) => setTopicId(e.target.value)}
                              type="number"
                              placeholder="Enter topic ID"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{taskId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">taskId</label>
                            <Input
                              value={taskId}
                              onChange={(e) => setTaskId(e.target.value)}
                              type="number"
                              placeholder="Enter task ID"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{channelSlug}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">channelSlug</label>
                            <Input
                              value={channelSlug}
                              onChange={(e) => setChannelSlug(e.target.value)}
                              placeholder="Enter channel slug"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{channelId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">channelId</label>
                            <Input
                              value={channelId}
                              onChange={(e) => setChannelId(e.target.value)}
                              type="number"
                              placeholder="Enter channel ID"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{postId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">postId</label>
                            <Input
                              value={postId}
                              onChange={(e) => setPostId(e.target.value)}
                              type="number"
                              placeholder="Enter post ID"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{commentId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">commentId</label>
                            <Input
                              value={commentId}
                              onChange={(e) => setCommentId(e.target.value)}
                              type="number"
                              placeholder="Enter comment ID"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{notificationId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">notificationId</label>
                            <Input
                              value={notificationId}
                              onChange={(e) => setNotificationId(e.target.value)}
                              type="number"
                              placeholder="Enter notification ID"
                            />
                          </div>
                        )}
                        {endpoint.path.includes("{reportId}") && (
                          <div className="space-y-1">
                            <label className="font-montserrat text-xs font-semibold text-[#0d0d0d]">reportId</label>
                            <Input
                              value={reportId}
                              onChange={(e) => setReportId(e.target.value)}
                              type="number"
                              placeholder="Enter report ID"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {endpoint.bodyType === "json" && (
                      <Textarea
                        rows={8}
                        value={jsonBodies[endpoint.id] ?? "{}"}
                        onChange={(event) =>
                          setJsonBodies((prev) => ({
                            ...prev,
                            [endpoint.id]: event.target.value,
                          }))
                        }
                        className="font-mono text-xs"
                      />
                    )}

                    {endpoint.bodyType === "form-data" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input
                          value={formFields.full_name}
                          onChange={(e) => setFormFields((prev) => ({ ...prev, full_name: e.target.value }))}
                          placeholder="full_name"
                        />
                        <Input
                          value={formFields.mobile}
                          onChange={(e) => setFormFields((prev) => ({ ...prev, mobile: e.target.value }))}
                          placeholder="mobile"
                        />
                        <Input
                          value={formFields.headline}
                          onChange={(e) => setFormFields((prev) => ({ ...prev, headline: e.target.value }))}
                          placeholder="headline"
                        />
                        <Input
                          value={formFields.bio}
                          onChange={(e) => setFormFields((prev) => ({ ...prev, bio: e.target.value }))}
                          placeholder="bio"
                        />
                        <div className="space-y-1">
                          <p className="font-montserrat text-xs text-[#666]">avatar (jpeg/png/jpg/gif, max 2 MB)</p>
                          <Input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)} />
                        </div>
                        <div className="space-y-1">
                          <p className="font-montserrat text-xs text-[#666]">cover_img (jpeg/png/jpg/gif, max 2 MB)</p>
                          <Input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)} />
                        </div>
                      </div>
                    )}

                    {endpointResult && !endpointResult.loading && (
                      <div className="space-y-2">
                        {endpointResult.ok ? (
                          <pre className="bg-[#0d1117] text-[#e6edf3] rounded-lg p-4 overflow-auto text-xs leading-5 max-h-[400px]">
                            {JSON.stringify(endpointResult.data, null, 2)}
                          </pre>
                        ) : (
                          <div className="bg-[#ffecef] border border-[#ffb3ba] text-[#b42318] p-4 rounded-lg">
                            <p className="font-montserrat font-semibold mb-2">Error</p>
                            <pre className="font-mono text-xs overflow-auto max-h-[200px] whitespace-pre-wrap break-words">
                              {typeof endpointResult.data === "object"
                                ? JSON.stringify(endpointResult.data, null, 2)
                                : String(endpointResult.data || endpointResult.error || "Unknown error")}
                            </pre>
                            <p className="font-montserrat text-xs mt-3 text-[#666]">
                              💡 Tip: If you see HTML (starts with &lt;!DOCTYPE&gt;), the endpoint doesn&apos;t exist on the backend yet.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
                })}
              </div>
            ))}
          </TabsContent>
        ))}
      </Tabs>

      {!activeTabHasResults && !hasResults && (
        <p className="font-montserrat text-sm text-[#666]">
          No responses yet in this tab. Click <span className="font-semibold">Run {activeTab}</span> or run endpoints one by one.
        </p>
      )}
    </div>
  );
}
