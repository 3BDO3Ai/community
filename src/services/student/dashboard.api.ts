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
  WishlistResponse,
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
} from "@/types/student/dashboard.types";

const BASE = "/panel/dashboard";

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
      image: asString(teacher.image || teacher.avatar || ""),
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
      avatar: asString(teacher.avatar || teacher.image || ""),
      title: asString(teacher.title) || null,
    },
    description: asString(row.description),
    reviews_count: readNumber(row.reviews_count),
    certificate_available: asBoolean(row.certificate_available) || asBoolean(row.has_certificate),
    enrolled_at: asString(row.enrolled_at),
    updated_at: asString(row.updated_at),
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

export const getStudentWishlist = async (
  page = 1
): Promise<WishlistResponse> => {
  const res = await api.get(`${BASE}/wishlist`, { params: { page } });
  return res.data.data;
};

export const getStudentProfile = async (): Promise<StudentProfile> => {
  const res = await api.get(`${BASE}/profile`);
  return res.data.data.profile || res.data.data;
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

    const rawEntries = Array.isArray(root.entries) ? root.entries : Array.isArray(data) ? data as unknown[] : [];

    const entries = rawEntries.map((item: unknown, idx: number) => {
      const r = asRecord(item);
      return {
        user_id: Number(r.user_id ?? r.id ?? idx),
        full_name: asString(r.full_name ?? r.name ?? "Student"),
        avatar: asString(r.avatar ?? r.image ?? ""),
        rank: Number(r.rank ?? idx + 1),
        coins: Number(r.coins ?? 0),
        badges_count: Number(r.badges_count ?? 0),
        completed_courses: Number(r.completed_courses ?? r.courses_count ?? 0),
        is_current_user: Boolean(r.is_current_user ?? false),
      };
    });

    return {
      entries,
      current_user_rank: root.current_user_rank ? Number(root.current_user_rank) : null,
      total_students: Number(root.total_students ?? entries.length),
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
      return {
        id: Number(r.id),
        title: asString(r.title ?? r.name ?? ""),
        type: asString(r.type ?? r.category ?? "General"),
        description: asString(r.description ?? r.condition ?? ""),
        image: asString(r.image ?? r.icon ?? ""),
        unlocked_at: r.unlocked_at ? asString(r.unlocked_at) : null,
      };
    };

    const unlocked = Array.isArray(root.unlocked) ? root.unlocked.map(mapBadge) : [];
    const locked = Array.isArray(root.locked) ? root.locked.map(mapBadge) : [];

    // Handle flat array response where all badges are returned together
    if (!Array.isArray(root.unlocked) && !Array.isArray(root.locked) && Array.isArray(data)) {
      const all = (data as unknown[]).map(mapBadge);
      return { unlocked: all.filter((b) => b.unlocked_at), locked: all.filter((b) => !b.unlocked_at) };
    }

    return { unlocked, locked };
  } catch {
    return { unlocked: [], locked: [] };
  }
};
