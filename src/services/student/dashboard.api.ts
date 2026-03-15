import { api } from "../api/auth.api";
import { AxiosError } from "axios";
import type {
  StudentAnalytics,
  StudentCourse,
  StudentCoursesResponse,
  StudentQuizzesResponse,
  StudentCertificatesResponse,
  StudentFinancial,
  StudentAssignmentsResponse,
  StudentAssignment,
  AcademicRecords,
  StudentProfile,
  UpdateProfilePayload,
  ChangePasswordPayload,
  UpdateSettingsPayload,
  StudentCheckoutData,
  WebCheckoutData,
  CheckoutPaymentChannel,
  CheckoutOrderItem,
  AnalyticsTimeFilter,
  LeaderboardResponse,
  BadgesResponse,
  StudentBatteryStatus,
  StudentStreak,
  StudentPointsState,
  StudentContentStreakState,
  CoinsTicketsHistory,
  StarsHistory,
  ConvertCoinsPayload,
  ConvertCoinsResponse,
  StudentDollarValue,
  AchievementsSummary,
} from "@/types/student/dashboard.types";
import type {
  BatteryParallelStats,
  BatteryLevelStats,
} from "@/types/student/dashboard.types";

const BASE = "/panel/dashboard";
const CONTENT_BASE = "/panel/student-content";

/**
 * The backend sometimes returns a `/getDefaultAvatar` URL that the Next.js
 * image optimizer cannot process (500 upstream error). Strip these and let
 * components use their local fallback image instead.
 */
function sanitizeAvatarUrl(url: string): string {
  return url.includes("getDefaultAvatar") ? "" : url;
}

const CART_BASE = "/cart";

type RawFinancialPurchase = {
  id: number;
  item_id: number | null;
  item_name: string;
  item_type: string;
  amount: string | number | null;
  payment_method: string | null;
  purchase_date: number | string | null;
  status: string;
};

type RawFinancialPayload = {
  wallet_balance?: number | string | null;
  currency?: string | null;
  purchase_history?: RawFinancialPurchase[];
};

const toNumber = (value: string | number | null | undefined): number => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const toIsoDate = (value: number | string | null | undefined): string => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Date(value * 1000).toISOString();
  }

  if (typeof value === "string" && value.trim()) {
    const asNumber = Number(value);
    if (Number.isFinite(asNumber) && value.trim().match(/^\d+$/)) {
      return new Date(asNumber * 1000).toISOString();
    }

    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }

  return new Date(0).toISOString();
};

const mapStudentFinancial = (payload: RawFinancialPayload): StudentFinancial => {
  const walletBalance = toNumber(payload.wallet_balance);
  const currency = payload.currency || "USD";
  const purchaseHistory = (payload.purchase_history || []).map((purchase) => ({
    id: purchase.id,
    date: toIsoDate(purchase.purchase_date),
    courses_count: purchase.item_type === "course" && purchase.item_id ? 1 : 0,
    total_amount: toNumber(purchase.amount),
    currency,
    payment_method: purchase.payment_method || "unknown",
    card_last_four: null,
    card_holder: null,
    card_expiry: null,
    courses:
      purchase.item_type === "course" && purchase.item_id
        ? [
            {
              id: purchase.item_id,
              title: purchase.item_name || "Course",
              image: "",
              price: toNumber(purchase.amount),
              instructor: "",
              rating: 0,
              reviews_count: 0,
            },
          ]
        : [],
  }));

  return {
    wallet_balance: walletBalance,
    currency,
    purchase_history: purchaseHistory,
  };
};

const asRecord = (value: unknown): Record<string, unknown> => {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
};

const asString = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
};

const asBoolean = (value: unknown): boolean => value === true;

const readNumber = (value: unknown): number => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const extractCountValue = (payload: unknown, keys: string[]): number => {
  const root = asRecord(payload);
  for (const key of keys) {
    if (key in root) {
      return readNumber(root[key]);
    }
  }
  return 0;
};

const extractData = <T = unknown>(payload: unknown): T => {
  const root = asRecord(payload);
  return (root.data as T) ?? (payload as T);
};

const shouldFallbackToGet = (error: unknown): boolean => {
  return error instanceof AxiosError && error.response?.status === 405;
};

const shouldFallbackToPost = (error: unknown): boolean => {
  return error instanceof AxiosError && error.response?.status === 405;
};

const normalizePaymentChannels = (payload: unknown): CheckoutPaymentChannel[] => {
  if (!Array.isArray(payload)) return [];
  return payload.map((item, index) => {
    const channel = asRecord(item);
    const id = channel.id as number | string | undefined;
    const code = asString(channel.code || channel.slug || channel.key).toLowerCase();
    const name = asString(channel.name || channel.title || channel.label || code || `Channel ${index + 1}`);
    const type = asString(channel.type || channel.gateway || channel.method) || null;
    const isDefault = asBoolean(channel.is_default) || asBoolean(channel.default);

    return {
      id: id ?? (code || index),
      code: code || `channel_${index + 1}`,
      name,
      type,
      is_default: isDefault,
    };
  });
};

const normalizeOrderItems = (payload: unknown): CheckoutOrderItem[] => {
  if (!Array.isArray(payload)) return [];

  return payload.map((item, index) => {
    const row = asRecord(item);
    const instructor = asRecord(row.instructor);
    return {
      id: readNumber(row.id) || index + 1,
      title: asString(row.title || row.name || row.course_title || `Course ${index + 1}`),
      image: asString(row.image || row.thumbnail || row.cover || ""),
      price: readNumber(row.price || row.final_price || row.amount),
      instructor_name: asString(instructor.full_name || row.instructor_name || row.teacher_name || "") || null,
    };
  });
};

const normalizeCheckoutData = (payload: unknown): StudentCheckoutData => {
  const root = asRecord(payload);
  const orderRoot = asRecord(root.order || root.order_details || root.orderSummary);
  const pricingRoot = asRecord(root.pricing || root.pricing_breakdown || root.prices || root.summary);
  const orderItems = normalizeOrderItems(orderRoot.items || orderRoot.courses || root.items || root.courses);

  return {
    payment_channels: normalizePaymentChannels(root.payment_channels || root.paymentChannels || root.channels),
    order: {
      items: orderItems,
      items_count: readNumber(orderRoot.items_count || orderRoot.count || root.items_count) || orderItems.length,
    },
    pricing: {
      subtotal: readNumber(pricingRoot.subtotal || pricingRoot.sub_total || root.subtotal),
      discount_amount: readNumber(pricingRoot.discount_amount || pricingRoot.discount || root.discount_amount),
      discount_percent: readNumber(pricingRoot.discount_percent || pricingRoot.discount_percentage || root.discount_percent),
      total: readNumber(pricingRoot.total || pricingRoot.total_amount || root.total),
      currency: asString(pricingRoot.currency || root.currency || "USD") || "USD",
    },
  };
};

const normalizeAssignmentsResponse = (payload: unknown): StudentAssignmentsResponse => {
  const root = asRecord(payload);
  const assignmentRoot = asRecord(root.assignments);

  const rowsRaw = Array.isArray(root.assignments)
    ? root.assignments
    : Array.isArray(assignmentRoot.data)
      ? assignmentRoot.data
      : Array.isArray(root.data)
        ? root.data
        : [];

  const assignments: StudentAssignment[] = rowsRaw.map((item, index) => {
    const row = asRecord(item);
    return {
      id: readNumber(row.id) || index + 1,
      title: asString(row.title || row.assignment_title || row.name || `Assignment ${index + 1}`),
      course_id: readNumber(row.course_id || row.courseId),
      course_title: asString(row.course_title || row.course || row.course_name || "Untitled Course"),
      submission_status: (asString(row.submission_status || row.status || "pending") as StudentAssignment["submission_status"]),
      due_date: asString(row.due_date || row.deadline || row.due_at || ""),
      grade: row.grade === null || row.grade === undefined ? null : readNumber(row.grade),
      total_marks: readNumber(row.total_marks || row.total_grade || row.max_marks || 0),
      attempts: readNumber(row.attempts || row.attempt_count || 0),
      max_attempts: readNumber(row.max_attempts || row.max_attempt_count || 0),
      progress_percent: readNumber(row.progress_percent || row.completion_percentage || row.progress || 0),
    };
  });

  const paginationRoot = asRecord(root.pagination || assignmentRoot.pagination);

  return {
    assignments,
    pagination: {
      current_page: readNumber(paginationRoot.current_page || paginationRoot.page || 1) || 1,
      total_pages: readNumber(paginationRoot.total_pages || paginationRoot.last_page || 1) || 1,
      total: readNumber(paginationRoot.total_items || paginationRoot.total || assignments.length),
      per_page: readNumber(paginationRoot.per_page || paginationRoot.limit || assignments.length || 10),
    },
  };
};

const mapStudentCourse = (item: unknown, index: number): StudentCourse => {
  const row = asRecord(item);
  const teacher = asRecord(row.teacher || row.instructor);
  const mapBatteryLevelStats = (lvl: unknown): BatteryLevelStats => {
    const r = asRecord(lvl);
    const bars = asRecord(r.battery_bars);
    return {
      level: asString(r.level || "") as BatteryLevelStats["level"],
      percentage: readNumber(r.percentage ?? 0),
      completed_tasks: readNumber(r.completed_tasks ?? 0),
      total_tasks: readNumber(r.total_tasks ?? 0),
      tasks_remaining: readNumber(r.tasks_remaining ?? 0),
      battery_bars: { bar_1: readNumber(bars.bar_1 ?? 0), bar_2: readNumber(bars.bar_2 ?? 0) },
    };
  };
  const ratingValue = readNumber(row.rating);
  const completion = readNumber(row.completion_percentage || row.progress_percent || row.progress);
  const isCompleted = asBoolean(row.is_completed) || asBoolean(row.is_compeleted);

  return {
    id: readNumber(row.id) || index + 1,
    title: asString(row.title || row.course_title || `Course ${index + 1}`),
    slug: asString(row.slug || row.course_slug),
    image: asString(row.image || row.course_image),
    teacher: {
      name: asString(teacher.name || teacher.full_name || teacher.title || "Instructor"),
      image: sanitizeAvatarUrl(asString(teacher.image || teacher.avatar || "")),
    },
    category: asString(row.category || row.course_category || "COURSE"),
    duration: row.duration === null || row.duration === undefined ? null : readNumber(row.duration),
    price: readNumber(row.price),
    rating: ratingValue,
    students_count: readNumber(row.students_count || row.enrolled_students || 0),
    completion_percentage: completion,
    is_completed: isCompleted,
    progress_status: asString(row.progress_status || (isCompleted ? "completed" : "in_progress")),
    resume_url: asString(row.resume_url || row.continue_url || row.details_url) || null,
    details_url: asString(row.details_url || row.resume_url || row.continue_url) || null,
    next_lesson_id: row.next_lesson_id === null || row.next_lesson_id === undefined ? null : readNumber(row.next_lesson_id),
    next_lesson_type: asString(row.next_lesson_type) || null,
    user_guide: asString(row.user_guide || row.user_guide_url) || null,
    has_certificate: asBoolean(row.has_certificate) || asBoolean(row.certificate_available),
    certificate_url: asString(row.certificate_url),
    created_at: readNumber(row.created_at || row.enrollment_date || 0),
    progress_percent: completion,
    completion_status: isCompleted ? "completed" : "active",
    instructor: {
      id: readNumber(teacher.id),
      full_name: asString(teacher.full_name || teacher.name || "Instructor"),
      avatar: sanitizeAvatarUrl(asString(teacher.avatar || teacher.image || "")),
      title: asString(teacher.title) || null,
    },
    description: asString(row.description),
    reviews_count: readNumber(row.reviews_count),
    certificate_available: asBoolean(row.certificate_available) || asBoolean(row.has_certificate),
    enrolled_at: asString(row.enrolled_at),
    updated_at: asString(row.updated_at),
    battery_progress: (() => {
      const bp = asRecord(row.battery_progress);
      if (!bp.beginner && !bp.intermediate && !bp.advanced) return undefined;
      return {
        beginner: mapBatteryLevelStats(bp.beginner),
        intermediate: mapBatteryLevelStats(bp.intermediate),
        advanced: mapBatteryLevelStats(bp.advanced),
      };
    })(),
  };
};

const normalizeStudentCoursesResponse = (payload: unknown): StudentCoursesResponse => {
  const root = asRecord(payload);
  const coursesRoot = asRecord(root.courses);

  const rowsRaw = Array.isArray(root.courses)
    ? root.courses
    : Array.isArray(coursesRoot.data)
      ? coursesRoot.data
      : Array.isArray(root.data)
        ? root.data
        : [];

  const courses = rowsRaw.map((item, index) => mapStudentCourse(item, index));
  const paginationRoot = asRecord(root.pagination || coursesRoot.pagination);

  return {
    courses,
    pagination: {
      current_page: readNumber(paginationRoot.current_page || paginationRoot.page || 1) || 1,
      total_pages: readNumber(paginationRoot.total_pages || paginationRoot.last_page || 1) || 1,
      total: readNumber(paginationRoot.total_items || paginationRoot.total || courses.length),
      per_page: readNumber(paginationRoot.per_page || paginationRoot.limit || courses.length || 10),
    },
  };
};

export const getStudentAnalytics = async (
  timeFilter: AnalyticsTimeFilter = "month"
): Promise<StudentAnalytics> => {
  const res = await api.get(`${BASE}/analytics`, {
    params: { time_filter: timeFilter },
  });
  // Handle both response structures: res.data.analytics and res.data.data.analytics
  return res.data.data?.analytics || res.data.analytics || res.data.data;
};

export const getStudentCourses = async (
  page = 1
): Promise<StudentCoursesResponse> => {
  const res = await api.get(`${BASE}/courses`, { params: { page } });
  const payload = extractData(res.data);
  return normalizeStudentCoursesResponse(payload);
};

export const getStudentQuizzes = async (
  page = 1
): Promise<StudentQuizzesResponse> => {
  const res = await api.get(`${BASE}/quizzes`, { params: { page } });
  return res.data.data;
};

export const getStudentCertificates = async (
  page = 1
): Promise<StudentCertificatesResponse> => {
  const res = await api.get(`${BASE}/certificates`, { params: { page } });
  return res.data.data;
};

export const getStudentFinancial = async (): Promise<StudentFinancial> => {
  const res = await api.get(`${BASE}/financial`);
  const financialPayload: RawFinancialPayload =
    res.data?.data?.financial || res.data?.financial || res.data?.data || {};

  return mapStudentFinancial(financialPayload);
};

export const getStudentAssignments = async (
  page = 1
): Promise<StudentAssignmentsResponse> => {
  const res = await api.get(`${BASE}/assignments`, { params: { page } });
  const payload = res.data?.data || res.data;
  return normalizeAssignmentsResponse(payload);
};

export const getAcademicRecords = async (): Promise<AcademicRecords> => {
  const res = await api.get(`${BASE}/academic-records`);
  return res.data.data;
};

export const getStudentProfile = async (): Promise<StudentProfile> => {
  const res = await api.get(`${BASE}/profile`);
  const profile = res.data.data.profile || res.data.data;
  if (profile?.avatar) profile.avatar = sanitizeAvatarUrl(profile.avatar);
  return profile;
};

export const getStudentCheckout = async (
  discountId?: number
): Promise<StudentCheckoutData> => {
  const payload = typeof discountId === "number" ? { discount_id: discountId } : undefined;

  let res;
  try {
    res = await api.get(`${CART_BASE}/checkout`, {
      params: payload,
    });
  } catch (error) {
    if (!shouldFallbackToPost(error)) {
      throw error;
    }
    res = await api.post(`${CART_BASE}/checkout`, payload ?? {});
  }

  const data = extractData<unknown>(res.data);
  return normalizeCheckoutData(data);
};

export const getStudentWebCheckoutLink = async (
  discountId?: number
): Promise<WebCheckoutData> => {
  const payload = typeof discountId === "number" ? { discount_id: discountId } : undefined;

  let res;
  try {
    res = await api.get(`${CART_BASE}/web_checkout`, {
      params: payload,
    });
  } catch (error) {
    if (!shouldFallbackToPost(error)) {
      throw error;
    }
    res = await api.post(`${CART_BASE}/web_checkout`, payload ?? {});
  }

  const data = extractData<unknown>(res.data);
  const root = asRecord(data);

  const checkoutUrl =
    asString(root.checkout_url || root.url || root.signed_url || root.redirect_url || root.payment_url) || "";

  return { checkout_url: checkoutUrl };
};

export const updateStudentProfile = async (
  payload: UpdateProfilePayload
): Promise<StudentProfile> => {
  const res = await api.put(`${BASE}/profile`, payload);
  return res.data.data;
};

export const updateStudentProfileWithImages = async (
  formData: FormData
): Promise<StudentProfile> => {
  const res = await api.put(`${BASE}/profile`, formData);
  return res.data.data;
};

export const changeStudentPassword = async (
  payload: ChangePasswordPayload
): Promise<{ message: string }> => {
  const res = await api.put(`${BASE}/change-password`, payload);
  return res.data;
};

export const updateStudentSettings = async (
  payload: UpdateSettingsPayload
): Promise<{ message: string }> => {
  const res = await api.put(`${BASE}/settings`, payload);
  return res.data;
};

export const getLeaderboard = async (): Promise<LeaderboardResponse> => {
  try {
    const res = await api.get(`${BASE}/leaderboard`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);

    const rawEntries = Array.isArray(root.leaderboard)
      ? root.leaderboard
      : Array.isArray(root.entries)
        ? root.entries
        : Array.isArray(data)
          ? (data as unknown[])
          : [];

    const currentWeek = asRecord(root.current_week);
    const formatWeekDate = (value: unknown): string => {
      const source = asString(value);
      if (!source) return "";

      const date = new Date(source);
      if (Number.isNaN(date.getTime())) return source;

      return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
      });
    };

    const weekStart = formatWeekDate(currentWeek.week_start);
    const weekEnd = formatWeekDate(currentWeek.week_end);
    const dateRange =
      root.date_range && asString(root.date_range)
        ? asString(root.date_range)
        : weekStart && weekEnd
          ? `${weekStart} - ${weekEnd}`
          : null;

    const entries = rawEntries.map((item: unknown, idx: number) => {
      const r = asRecord(item);
      return {
        user_id: Number(r.user_id ?? r.id ?? idx),
        full_name: asString(r.full_name ?? r.name ?? "Student"),
        avatar: sanitizeAvatarUrl(asString(r.avatar ?? r.image ?? "")),
        rank: Number(r.rank ?? idx + 1),
        coins: Number(r.coins ?? r.total_points ?? 0),
        stars: Number(r.stars ?? r.total_stars ?? r.badges_count ?? 0),
        hourly_rate: Number(r.hourly_rate ?? r.dollar_value ?? 0),
        badges_count: Number(r.badges_count ?? r.total_stars ?? 0),
        completed_courses: Number(r.completed_courses ?? r.courses_count ?? 0),
        is_current_user: Boolean(r.is_current_user ?? false),
      };
    });

    return {
      entries,
      current_user_rank:
        root.current_user_rank != null
          ? Number(root.current_user_rank)
          : root.user_rank != null
            ? Number(root.user_rank)
            : null,
      total_students: Number(root.total_students ?? root.total_participants ?? entries.length),
      course_name: root.course_name ? asString(root.course_name) : null,
      date_range: dateRange,
    };
  } catch {
    // Return empty leaderboard on error
    return { entries: [], current_user_rank: null, total_students: 0 };
  }
};

export const getStudentBadges = async (): Promise<BadgesResponse> => {
  try {
    const res = await api.get(`${BASE}/badges`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);

    const mapBadge = (item: unknown) => {
      const r = asRecord(item);
      const condition = asRecord(r.condition);
      const earnedAt = readNumber(r.earned_at);
      const unlockedAtRaw = r.unlocked_at ?? r.earned_at ?? null;
      return {
        id: Number(r.id),
        title: asString(r.title ?? r.name ?? ""),
        type: asString(r.type ?? r.category ?? "General"),
        description: asString(r.description ?? r.condition ?? ""),
        image: asString(r.image ?? r.icon ?? ""),
        score: readNumber(r.score),
        progress: readNumber(r.progress),
        earned_at: earnedAt || null,
        unlocked_at: unlockedAtRaw == null ? null : asString(unlockedAtRaw),
        condition:
          Object.keys(condition).length > 0
            ? {
                from: asString(condition.from ?? ""),
                to: asString(condition.to ?? ""),
              }
            : null,
      };
    };

    const earned = Array.isArray(root.earned_badges)
      ? root.earned_badges.map(mapBadge)
      : Array.isArray(root.unlocked)
        ? root.unlocked.map(mapBadge)
        : [];
    const locked = Array.isArray(root.locked_badges)
      ? root.locked_badges.map(mapBadge)
      : Array.isArray(root.locked)
        ? root.locked.map(mapBadge)
        : [];
    const nextBadge = root.next_badge && typeof root.next_badge === "object" ? mapBadge(root.next_badge) : null;
    const statisticsRoot = asRecord(root.statistics);
    const statistics = {
      total_earned: readNumber(statisticsRoot.total_earned || earned.length),
      total_locked: readNumber(statisticsRoot.total_locked || locked.length),
      total_available: readNumber(
        statisticsRoot.total_available || earned.length + locked.length
      ),
    };

    // Handle flat array response where all badges are returned together
    if (!Array.isArray(root.unlocked) && !Array.isArray(root.locked) && Array.isArray(data)) {
      const all = (data as unknown[]).map(mapBadge);
      const unlocked = all.filter((badge) => badge.unlocked_at || badge.earned_at);
      const locked = all.filter((badge) => !badge.unlocked_at && !badge.earned_at);
      return {
        earned: unlocked,
        unlocked,
        locked,
        next_badge: null,
        statistics: {
          total_earned: unlocked.length,
          total_locked: locked.length,
          total_available: all.length,
        },
      };
    }

    return {
      earned,
      unlocked: earned,
      locked,
      next_badge: nextBadge,
      statistics,
    };
  } catch {
    return {
      earned: [],
      unlocked: [],
      locked: [],
      next_badge: null,
      statistics: {
        total_earned: 0,
        total_locked: 0,
        total_available: 0,
      },
    };
  }
};

// ─── Student Content Points (CRUD) ─────────────────────────────────────────

export const getStudentPoints = async (): Promise<StudentPointsState> => {
  const res = await api.get(`${CONTENT_BASE}/points`);
  const data = extractData<unknown>(res.data);
  const points = extractCountValue(data, [
    "student_points",
    "points",
    "current_points",
    "coin_balance",
    "coins",
  ]);
  return { points };
};

type AddStudentPointsPayload = {
  points: number;
  reason?: string;
};

export const addStudentPoints = async (
  payload: number | AddStudentPointsPayload = 1
): Promise<StudentPointsState> => {
  const body =
    typeof payload === "number"
      ? { points: payload }
      : { points: payload.points, reason: payload.reason };

  const res = await api.post(`${CONTENT_BASE}/points`, body);
  const data = extractData<unknown>(res.data);
  const next = extractCountValue(data, [
    "student_points",
    "points",
    "current_points",
    "coin_balance",
    "coins",
  ]);
  return { points: next };
};

export const updateStudentPoints = async (points: number): Promise<StudentPointsState> => {
  const res = await api.put(`${CONTENT_BASE}/points`, { points });
  const data = extractData<unknown>(res.data);
  const next = extractCountValue(data, [
    "student_points",
    "points",
    "current_points",
    "coin_balance",
    "coins",
  ]);
  return { points: next };
};

export const resetStudentPoints = async (): Promise<StudentPointsState> => {
  await api.delete(`${CONTENT_BASE}/points`);
  return { points: 0 };
};

// ─── Student Content Streak (CRUD) ─────────────────────────────────────────

export const getStudentContentStreak = async (): Promise<StudentContentStreakState> => {
  const res = await api.get(`${CONTENT_BASE}/streak`);
  const data = extractData<unknown>(res.data);
  const streak = extractCountValue(data, ["streak", "current_streak", "login_streak"]);
  return { streak };
};

export const incrementStudentContentStreak = async (): Promise<StudentContentStreakState> => {
  const res = await api.post(`${CONTENT_BASE}/streak`);
  const data = extractData<unknown>(res.data);
  const streak = extractCountValue(data, ["streak", "current_streak", "login_streak"]);
  return { streak };
};

export const resetStudentContentStreak = async (): Promise<StudentContentStreakState> => {
  await api.delete(`${CONTENT_BASE}/streak`);
  return { streak: 0 };
};

// ─── Battery Level Status ────────────────────────────────────────────────────

export const getStudentBatteryStatus = async (): Promise<StudentBatteryStatus> => {
  try {
    const res = await api.get(`${BASE}/battery-status`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);

    const currentLvl = asRecord(root.current_level || root.current);
    const nextLvl = asRecord(root.next_level || root.next);

    return {
      current_level: {
        id: readNumber(currentLvl.id) || 1,
        name: (asString(currentLvl.name) || "beginner") as any,
        min_tasks: readNumber(currentLvl.min_tasks || 0),
        max_tasks: readNumber(currentLvl.max_tasks || 24),
        color: asString(currentLvl.color || "#EA8032"),
        icon: asString(currentLvl.icon || ""),
        description: asString(currentLvl.description || ""),
      },
      next_level: nextLvl && nextLvl.id
        ? {
            id: readNumber(nextLvl.id) || 2,
            name: (asString(nextLvl.name) || "intermediate") as any,
            min_tasks: readNumber(nextLvl.min_tasks || 24),
            max_tasks: readNumber(nextLvl.max_tasks || 60),
            color: asString(nextLvl.color || "#F4BB19"),
            icon: asString(nextLvl.icon || ""),
            description: asString(nextLvl.description || ""),
          }
        : null,
      completed_tasks: readNumber(root.completed_tasks || 0),
      level_progress_percentage: readNumber(root.level_progress_percentage || 0),
      tasks_to_next_level: readNumber(root.tasks_to_next_level || 0),
      unlocked_at: root.unlocked_at ? asString(root.unlocked_at) : null,
    };
  } catch {
    return {
      current_level: {
        id: 1,
        name: "beginner",
        min_tasks: 0,
        max_tasks: 24,
        color: "#EA8032",
        icon: "",
        description: "",
      },
      next_level: null,
      completed_tasks: 0,
      level_progress_percentage: 0,
      tasks_to_next_level: 24,
      unlocked_at: null,
    };
  }
};

// ─── Overall Battery Stats (parallel 3-level) ───────────────────────────────

export const getBatteryStats = async (): Promise<BatteryParallelStats> => {
  const defaultLevel = (level: BatteryLevelStats["level"]): BatteryLevelStats => ({
    level, percentage: 0, completed_tasks: 0, total_tasks: 0, tasks_remaining: 0,
    battery_bars: { bar_1: 0, bar_2: 0 },
  });
  try {
    const res = await api.get(`${BASE}/battery-stats`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);
    const raw = asRecord(root.overall_battery_stats ?? root);

    const parseLvl = (lvl: unknown, fallbackName: BatteryLevelStats["level"]): BatteryLevelStats => {
      const r = asRecord(lvl);
      const bars = asRecord(r.battery_bars);
      return {
        level: (asString(r.level) || fallbackName) as BatteryLevelStats["level"],
        percentage: readNumber(r.percentage ?? 0),
        completed_tasks: readNumber(r.completed_tasks ?? 0),
        total_tasks: readNumber(r.total_tasks ?? 0),
        tasks_remaining: readNumber(r.tasks_remaining ?? 0),
        battery_bars: { bar_1: readNumber(bars.bar_1 ?? 0), bar_2: readNumber(bars.bar_2 ?? 0) },
      };
    };

    return {
      beginner:     parseLvl(raw.beginner,     "beginner"),
      intermediate: parseLvl(raw.intermediate, "intermediate"),
      advanced:     parseLvl(raw.advanced,     "advanced"),
    };
  } catch {
    return {
      beginner:     defaultLevel("beginner"),
      intermediate: defaultLevel("intermediate"),
      advanced:     defaultLevel("advanced"),
    };
  }
};

// ─── Streak Status ──────────────────────────────────────────────────────────

export const getStudentStreak = async (): Promise<StudentStreak> => {
  try {
    const res = await api.get(`${BASE}/streak`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);

    const activityArray = root.recent_activity || root.activity;
    const activities = Array.isArray(activityArray)
      ? (activityArray as unknown[]).map((item: unknown) => {
          const r = asRecord(item);
          // API returns has_activity (boolean) + day_name; map to legacy shape
          const hasActivity = r.has_activity === true || r.action != null;
          return {
            date: asString(r.date || r.created_at || ""),
            action: (asString(r.action || (hasActivity ? "daily_login" : "")) as any),
            points: readNumber(r.points || 0),
            has_activity: hasActivity,
            day_name: asString(r.day_name || ""),
          };
        })
      : [];

    return {
      current_streak: readNumber(root.current_streak || 0),
      longest_streak: readNumber(root.longest_streak || 0),
      streak_goal: readNumber(root.streak_goal || 10),
      progress_to_goal: readNumber(root.progress_to_goal || 0),
      milestone_bonus_points: readNumber(root.milestone_bonus_points || 30),
      recent_activity: activities,
    };
  } catch {
    return {
      current_streak: 0,
      longest_streak: 0,
      streak_goal: 10,
      progress_to_goal: 0,
      milestone_bonus_points: 30,
      recent_activity: [],
    };
  }
};

// ─── Coins & Tickets History ───────────────────────────────────────────────

export const getCoinsTicketsHistory = async (): Promise<CoinsTicketsHistory> => {
  try {
    const res = await api.get(`${BASE}/coins-tickets-history`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);

    // API returns balance nested under `balance` key: { coins, tickets }
    const balanceRec = asRecord(root.balance);
    const coinBalance = readNumber(balanceRec.coins ?? root.coin_balance ?? 0);
    const ticketBalance = readNumber(balanceRec.tickets ?? root.ticket_balance ?? 0);
    const conversionRate = readNumber(root.exchange_rate ?? root.conversion_rate ?? 3);

    // API returns a unified `transactions` array; split by item.type ("coin" / "ticket")
    const allTransactions = Array.isArray(root.transactions)
      ? (root.transactions as unknown[])
      : [];

    const coinTxns = allTransactions
      .filter((item: unknown) => asString(asRecord(item).type) === "coin")
      .map((item: unknown) => {
        const r = asRecord(item);
        const status = asString(r.status || "earned");
        return {
          id: readNumber(r.id),
          type: (status === "spent" ? "spent" : "earned") as "earned" | "spent" | "converted",
          amount: readNumber(r.amount ?? 0),
          reason: asString(r.description ?? r.reason ?? ""),
          source: asString(r.transaction_type ?? r.source ?? ""),
          created_at: r.date ? asString(r.date) : toIsoDate(r.created_at as number),
        };
      });

    const ticketTxns = allTransactions
      .filter((item: unknown) => asString(asRecord(item).type) === "ticket")
      .map((item: unknown) => {
        const r = asRecord(item);
        const status = asString(r.status || "earned");
        return {
          id: readNumber(r.id),
          type: (status === "spent" ? "used" : "earned") as "earned" | "used",
          amount: readNumber(r.amount ?? 0),
          reason: asString(r.description ?? r.reason ?? ""),
          for_reward: asString(r.transaction_type ?? r.for_reward ?? ""),
          created_at: r.date ? asString(r.date) : toIsoDate(r.created_at as number),
        };
      });

    return {
      coin_balance: coinBalance,
      ticket_balance: ticketBalance,
      coin_transactions: coinTxns,
      ticket_transactions: ticketTxns,
      conversion_rate: conversionRate,
    };
  } catch {
    return {
      coin_balance: 0,
      ticket_balance: 0,
      coin_transactions: [],
      ticket_transactions: [],
      conversion_rate: 3,
    };
  }
};

// ─── Stars History ──────────────────────────────────────────────────────────

export const getStarsHistory = async (): Promise<StarsHistory> => {
  try {
    const res = await api.get(`${BASE}/stars-history`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);
    const balance = asRecord(root.balance);

    const totalStars = readNumber(
      balance.stars ?? root.total_stars ?? root.student_stars ?? root.stars ?? 0
    );

    const transactions = Array.isArray(root.transactions)
      ? root.transactions.map((item: unknown) => {
          const r = asRecord(item);
          return {
            id: readNumber(r.id),
            type: (asString(r.type || "earned") as any),
            amount: readNumber(r.amount || 0),
            reason: asString(r.reason || r.description || ""),
            course: r.course ? asString(r.course) : undefined,
            created_at: asString(r.created_at || r.date || ""),
          };
        })
      : [];

    return {
      balance: {
        stars: totalStars,
      },
      total_stars: totalStars,
      transactions,
    };
  } catch {
    return {
      balance: {
        stars: 0,
      },
      total_stars: 0,
      transactions: [],
    };
  }
};

// ─── Convert Coins to Tickets ───────────────────────────────────────────────

export const convertCoinsToTickets = async (
  payload: ConvertCoinsPayload
): Promise<ConvertCoinsResponse> => {
  try {
    // API expects `coins_amount` field
    const res = await api.post(`${BASE}/convert-coins`, { coins_amount: payload.coins_amount });
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);

    const newCoinBalance = readNumber(root.new_coin_balance ?? root.coins_remaining ?? root.remaining_coins ?? 0);
    const newTicketBalance = readNumber(root.new_ticket_balance ?? root.ticket_balance ?? 0);
    return {
      success: asBoolean(root.success ?? true),
      coins_remaining: newCoinBalance,
      tickets_earned: readNumber(root.tickets_received ?? root.tickets_earned ?? root.tickets ?? 0),
      new_coin_balance: newCoinBalance,
      new_ticket_balance: newTicketBalance,
      message: asString(root.message || "Conversion successful"),
    };
  } catch (error) {
    return {
      success: false,
      coins_remaining: 0,
      tickets_earned: 0,
      new_coin_balance: 0,
      new_ticket_balance: 0,
      message: error instanceof AxiosError ? error.response?.data?.message || "Conversion failed" : "Conversion failed",
    };
  }
};

// ─── Dollar Value / Market Value ────────────────────────────────────────────

export const getStudentDollarValue = async (): Promise<StudentDollarValue> => {
  try {
    const res = await api.get(`${BASE}/hourly-rate`);
    const data = extractData<unknown>(res.data);
    const root = asRecord(data);

    const hourlyRate = readNumber(
      root.hourly_rate ?? root.total_dollar_value ?? root.total_value ?? 0
    );
    const currency = asString(root.currency || "$") || "$";
    const formatted = asString(root.formatted || `${currency}${hourlyRate.toFixed(2)}`);

    const breakdown = Array.isArray(root.breakdown)
      ? root.breakdown.map((item: unknown) => {
          const r = asRecord(item);
          return {
            source: asString(r.source || r.name || "Unknown"),
            contribution_amount: readNumber(r.contribution_amount || r.amount || 0),
            contribution_percentage: readNumber(r.contribution_percentage || r.percentage || 0),
          };
        })
      : [];

    return {
      hourly_rate: hourlyRate,
      formatted,
      total_dollar_value: hourlyRate,
      currency,
      badges_value: readNumber(root.badges_value || 0),
      certificates_value: readNumber(root.certificates_value || 0),
      courses_completed_value: readNumber(root.courses_completed_value || 0),
      coins_value: readNumber(root.coins_value || 0),
      stars_value: readNumber(root.stars_value || 0),
      skills_value: readNumber(root.skills_value || 0),
      breakdown,
      estimated_market_level: (asString(root.estimated_market_level || "beginner") as any) || "beginner",
      last_updated: asString(root.last_updated || new Date().toISOString()),
    };
  } catch {
    return {
      hourly_rate: 0,
      formatted: "$0.00",
      total_dollar_value: 0,
      currency: "$",
      badges_value: 0,
      certificates_value: 0,
      courses_completed_value: 0,
      coins_value: 0,
      stars_value: 0,
      skills_value: 0,
      breakdown: [],
      estimated_market_level: "beginner",
      last_updated: new Date().toISOString(),
    };
  }
};

// ─── Full Achievements Summary ───────────────────────────────────────────────

export const getAchievementsSummary = async (): Promise<AchievementsSummary> => {
  try {
    const [badges, battery, streak, stars, coinsTickets, profile] = await Promise.all([
      getStudentBadges(),
      getStudentBatteryStatus(),
      getStudentStreak(),
      getStarsHistory(),
      getCoinsTicketsHistory(),
      getStudentProfile(),
    ]);

    const certificates = (
      await getStudentCertificates()
    ).certificates;

    return {
      badges,
      battery,
      streak,
      stars,
      coins_tickets: coinsTickets,
      earned_certificates: certificates,
    };
  } catch {
    return {
      badges: {
        earned: [],
        unlocked: [],
        locked: [],
        next_badge: null,
        statistics: {
          total_earned: 0,
          total_locked: 0,
          total_available: 0,
        },
      },
      battery: {
        current_level: {
          id: 1,
          name: "beginner",
          min_tasks: 0,
          max_tasks: 24,
          color: "#EA8032",
          icon: "",
          description: "",
        },
        next_level: null,
        completed_tasks: 0,
        level_progress_percentage: 0,
        tasks_to_next_level: 24,
        unlocked_at: null,
      },
      streak: {
        current_streak: 0,
        longest_streak: 0,
        streak_goal: 10,
        progress_to_goal: 0,
        milestone_bonus_points: 30,
        recent_activity: [],
      },
      stars: { balance: { stars: 0 }, total_stars: 0, transactions: [] },
      coins_tickets: {
        coin_balance: 0,
        ticket_balance: 0,
        coin_transactions: [],
        ticket_transactions: [],
        conversion_rate: 3,
      },
      earned_certificates: [],
    };
  }
};

