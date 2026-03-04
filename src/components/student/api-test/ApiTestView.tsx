"use client";

import { useMemo, useState, useEffect } from "react";
import Cookies from "js-cookie";
import { api } from "@/services/api/auth.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type EndpointMethod = "GET" | "PUT";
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
};

type EndpointResult = {
  loading: boolean;
  status?: number;
  ok?: boolean;
  durationMs?: number;
  data?: unknown;
  error?: string;
};

const ENDPOINTS: EndpointConfig[] = [
  // ── GET endpoints ────────────────────────────────────────────────────
  {
    id: "analytics",
    name: "1. Dashboard Analytics",
    method: "GET",
    path: "/panel/dashboard/analytics",
    bodyType: "none",
  },
  {
    id: "courses-all",
    name: "2. Enrolled Courses (All Status)",
    method: "GET",
    path: "/panel/dashboard/courses",
    bodyType: "none",
    paginated: true,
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
  },
  {
    id: "quizzes",
    name: "3. Student Quizzes",
    method: "GET",
    path: "/panel/dashboard/quizzes",
    bodyType: "none",
    paginated: true,
  },
  {
    id: "certificates",
    name: "4. Student Certificates",
    method: "GET",
    path: "/panel/dashboard/certificates",
    bodyType: "none",
    paginated: true,
  },
  {
    id: "financial",
    name: "5. Financial Information",
    method: "GET",
    path: "/panel/dashboard/financial",
    bodyType: "none",
  },
  {
    id: "assignments",
    name: "6. Student Assignments",
    method: "GET",
    path: "/panel/dashboard/assignments",
    bodyType: "none",
    paginated: true,
  },
  {
    id: "academic-records",
    name: "7. Academic Records",
    method: "GET",
    path: "/panel/dashboard/academic-records",
    bodyType: "none",
  },
  {
    id: "wishlist",
    name: "8. Wishlist (Favorites)",
    method: "GET",
    path: "/panel/dashboard/wishlist",
    bodyType: "none",
    paginated: true,
  },
  {
    id: "profile-get",
    name: "9. Get Profile",
    method: "GET",
    path: "/panel/dashboard/profile",
    bodyType: "none",
  },
  // ── PUT endpoints ────────────────────────────────────────────────────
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
  },
  {
    id: "profile-update-form",
    name: "10. Update Profile (With Images)",
    method: "PUT",
    path: "/panel/dashboard/profile",
    bodyType: "form-data",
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
  },
  // ── Student Content Access endpoints ────────────────────────────────
  {
    id: "course-content",
    name: "13. Get Course Content (with access check)",
    method: "GET",
    path: "/panel/student-content/courses/{courseId}",
    bodyType: "none",
  },
  {
    id: "topic-content",
    name: "14. Get Topic Content (with access check)",
    method: "GET",
    path: "/panel/student-content/courses/{courseId}/topics/{topicId}",
    bodyType: "none",
  },
  {
    id: "task-content",
    name: "15. Get Task Content (with access check)",
    method: "GET",
    path: "/panel/student-content/courses/{courseId}/tasks/{taskId}",
    bodyType: "none",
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
      for (const endpoint of ENDPOINTS) {
        // eslint-disable-next-line no-await-in-loop
        await runEndpoint(endpoint);
      }
    } finally {
      setRunningAll(false);
    }
  };

  const clearResults = () => setResults({});

  const hasResults = useMemo(() => Object.keys(results).length > 0, [results]);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5]">
            Student Dashboard API Test
          </h2>
          <p className="font-montserrat text-sm text-[#666]">
            Run all student dashboard endpoints and inspect their responses in one place.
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
            {runningAll ? "Running..." : "Run All"}
          </Button>
          <Button onClick={clearResults} variant="outline" className="h-10 px-5">
            Clear
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {ENDPOINTS.map((endpoint) => {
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

      {!hasResults && (
        <p className="font-montserrat text-sm text-[#666]">
          No responses yet. Click <span className="font-semibold">Run All</span> or run endpoints one by one.
        </p>
      )}
    </div>
  );
}
