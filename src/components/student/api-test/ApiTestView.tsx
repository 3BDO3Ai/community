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
type QueryParamValue = string | number | boolean;

type EndpointConfig = {
  id: string;
  name: string;
  method: EndpointMethod;
  path: string;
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
];

const FORM_DEFAULTS = {
  full_name: "Ahmed Hassan",
  mobile: "+201234567890",
  bio: "Updated bio with image upload",
  headline: "Medical Student",
};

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

export default function ApiTestView() {
  const [activeTab, setActiveTab] = useState(CORE_TAB);
  const [page, setPage] = useState("1");
  const [token, setToken] = useState("");
  const [tokenSource, setTokenSource] = useState<"cookie" | "manual" | "none">("none");
  const [courseId, setCourseId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [taskId, setTaskId] = useState("");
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

      const requestConfig: {
        method: EndpointMethod;
        url: string;
        params?: Record<string, QueryParamValue>;
        data?: unknown;
        headers?: Record<string, string>;
      } = {
        method: endpoint.method,
        url: endpointPath,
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
          requestConfig.data = JSON.parse(jsonBodies[endpoint.id] ?? "{}");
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
          data: maybeResponse?.data,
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
            Base URL: {`${process.env.NEXT_PUBLIC_API_ENDPOINT || "https://admin.delveng.com/api/development"}`}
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

                const displayParams: Record<string, QueryParamValue> = {
                  ...(endpoint.params ?? {}),
                  ...(endpoint.paginated ? { page: Number(page) || 1 } : {}),
                };
                const paramsQuery = new URLSearchParams(
                  Object.entries(displayParams).map(([key, value]) => [key, String(value)])
                ).toString();
                const displayPath = paramsQuery ? `${resolvedPath}?${paramsQuery}` : resolvedPath;

                return (
                  <div key={endpoint.id} className="rounded-xl border border-[#e6e6e6] bg-white p-5 space-y-4">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div>
                        <p className="font-montserrat font-semibold text-[#0d0d0d]">{endpoint.name}</p>
                        <p className="font-montserrat text-sm text-[#666]">
                          <span className="font-semibold">{endpoint.method}</span> {resolvedPath}
                        </p>
                        {endpoint.description && (
                          <p className="font-montserrat text-xs text-[#777] mt-1">{endpoint.description}</p>
                        )}
                        <p className="font-montserrat text-xs text-[#999] mt-1">
                          Full URL: {`${process.env.NEXT_PUBLIC_API_ENDPOINT ?? ""}${displayPath}`}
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
                      endpoint.path.includes("{taskId}")) && (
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
