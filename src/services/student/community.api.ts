import { api } from "@/services/api/auth.api"

type CommunityCacheEntry = {
  value: unknown
  expiresAt: number
}

type CommunityCacheConfig = {
  ttlMs: number
  persistToLocalStorage?: boolean
  skipCache?: boolean
}

const COMMUNITY_CACHE_PREFIX = "community-cache:v1:"
const memoryCache = new Map<string, CommunityCacheEntry>()
const inflightRequests = new Map<string, Promise<unknown>>()

const COMMUNITY_CACHE_TTL = {
  channels: 5 * 60 * 1000,
  channelDetails: 5 * 60 * 1000,
  channelPosts: 60 * 1000,
  channelMembers: 2 * 60 * 1000,
  topContributors: 5 * 60 * 1000,
  channelActivity: 2 * 60 * 1000,
  postDetails: 60 * 1000,
  feed: 45 * 1000,
  featuredChannels: 5 * 60 * 1000,
  currentUser: 2 * 60 * 1000,
} as const

function hasLocalStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value)
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`
  }

  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, item]) => item !== undefined)
    .sort(([left], [right]) => left.localeCompare(right))

  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`).join(",")}}`
}

function buildCacheKey(scope: string, params?: unknown) {
  if (params === undefined) {
    return `${COMMUNITY_CACHE_PREFIX}${scope}`
  }

  return `${COMMUNITY_CACHE_PREFIX}${scope}:${stableStringify(params)}`
}

function readMemoryCache<T>(key: string): T | null {
  const cached = memoryCache.get(key)
  if (!cached) return null

  if (cached.expiresAt <= Date.now()) {
    memoryCache.delete(key)
    return null
  }

  return cached.value as T
}

function readLocalStorageCache<T>(key: string): T | null {
  if (!hasLocalStorage()) return null

  try {
    const rawValue = window.localStorage.getItem(key)
    if (!rawValue) return null

    const parsed = JSON.parse(rawValue) as CommunityCacheEntry
    if (!parsed || typeof parsed !== "object" || parsed.expiresAt <= Date.now()) {
      window.localStorage.removeItem(key)
      return null
    }

    return parsed.value as T
  } catch {
    return null
  }
}

function writeCache(key: string, value: unknown, config: CommunityCacheConfig) {
  const entry: CommunityCacheEntry = {
    value,
    expiresAt: Date.now() + config.ttlMs,
  }

  memoryCache.set(key, entry)

  if (!config.persistToLocalStorage || !hasLocalStorage()) {
    return
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // Ignore localStorage quota or serialization errors.
  }
}

function invalidateCommunityCache(scopes?: string[]) {
  if (!scopes || scopes.length === 0) {
    memoryCache.clear()

    if (hasLocalStorage()) {
      const keysToDelete: string[] = []
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index)
        if (key?.startsWith(COMMUNITY_CACHE_PREFIX)) {
          keysToDelete.push(key)
        }
      }
      keysToDelete.forEach((key) => window.localStorage.removeItem(key))
    }

    return
  }

  const keyPrefixes = scopes.map((scope) => `${COMMUNITY_CACHE_PREFIX}${scope}`)

  for (const key of memoryCache.keys()) {
    if (keyPrefixes.some((prefix) => key.startsWith(prefix))) {
      memoryCache.delete(key)
    }
  }

  if (!hasLocalStorage()) {
    return
  }

  const keysToDelete: string[] = []
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (!key) continue

    if (keyPrefixes.some((prefix) => key.startsWith(prefix))) {
      keysToDelete.push(key)
    }
  }

  keysToDelete.forEach((key) => window.localStorage.removeItem(key))
}

async function cachedCommunityRequest<T>(
  scope: string,
  request: () => Promise<T>,
  config: CommunityCacheConfig,
  params?: unknown
): Promise<T> {
  const key = buildCacheKey(scope, params)

  if (!config.skipCache) {
    const memoryValue = readMemoryCache<T>(key)
    if (memoryValue !== null) {
      return memoryValue
    }

    const storageValue = readLocalStorageCache<T>(key)
    if (storageValue !== null) {
      writeCache(key, storageValue, config)
      return storageValue
    }

    const inFlight = inflightRequests.get(key)
    if (inFlight) {
      return inFlight as Promise<T>
    }
  }

  const promise = request()
    .then((response) => {
      writeCache(key, response, config)
      return response
    })
    .finally(() => {
      inflightRequests.delete(key)
    })

  inflightRequests.set(key, promise as Promise<unknown>)

  return promise
}

export type CommunityChannelListItemResponse = {
  id: number
  name: string
  slug: string
  icon: string | null
  description: string | null
  discipline: string | null
  members_count: number
  posts_count: number
  is_joined: boolean
}

export type CommunityDisciplineResponse = {
  id: number
  name: string
  slug: string
  channels_count: number
}

export type CommunityChannelDetailsResponse = {
  id: number
  name: string
  slug: string
  icon: string | null
  description: string | null
  discipline: string | null
  members_count: number
  posts_count: number
  questions_count: number
  discussions_count: number
  showcases_count: number
  is_joined: boolean
  topics: Array<{ id: number; name: string; slug: string }>
  tracks: Array<{ id: number; name: string; slug: string }>
}

export type CommunityChannelPostResponse = {
  id: number
  title: string
  description: string
  slug: string
  status: string
  type: string
  tags: string[]
  author: {
    id: number
    full_name: string
    avatar: string | null
  }
  likes_count: number
  comments_count: number
  views_count: number
  is_liked_by_user: boolean
  is_bookmarked: boolean
  created_at: string
  created_at_diff: string
}

export type CommunityChannelMemberResponse = {
  id: number
  full_name: string
  avatar: string | null
  role: string
  posts_count: number
  joined_at: string
}

export type CommunityContributorResponse = {
  id: number
  full_name: string
  avatar: string | null
  posts_count: number
  rank: number
}

export type CommunityPostDetailsResponse = {
  id: number
  title: string
  description: string
  status: string
  type: string
  author: {
    id: number
    full_name: string
    avatar: string | null
  }
  channel: {
    id: number
    name: string
    slug: string
  }
  likes_count: number
  is_liked_by_user: boolean
  is_bookmarked: boolean
  views_count: number
  attachments: unknown[]
  tags: string[]
  comments: Array<{
    id: number
    user: {
      id: number
      full_name: string
      avatar: string | null
    }
    description: string
    likes_count: number
    is_liked_by_user: boolean
    is_pinned: number
    attach: string | null
    created_at: string
  }>
  created_at: string
}

export type CommunityFeedItemResponse = {
  id: number
  title: string
  description: string
  slug: string
  status: string
  type: string
  tags: string[]
  author: {
    id: number
    full_name: string
    avatar: string | null
    role: string
  }
  channel: {
    id: number
    name: string
    slug: string
    icon: string | null
  }
  likes_count: number
  comments_count: number
  views_count: number
  is_liked_by_user: boolean
  is_bookmarked: boolean
  created_at: string
  created_at_diff: string
  created_at_timestamp: number
}

export type CommunityFeaturedChannelResponse = {
  id: number
  name: string
  slug: string
  icon: string | null
  description: string | null
  members_count: number
  is_joined: boolean
}

export type CommunityCurrentUserResponse = {
  id: number
  full_name: string
  avatar: string | null
  role_name?: string
  role?: {
    name?: string
    caption?: string
  }
}

export type CommunityTogglePostLikeResponse = {
  success: boolean
  is_liked: boolean
  likes_count: number
}

export type CommunityToggleBookmarkResponse = {
  success: boolean
  is_bookmarked: boolean
}

export type CommunityCreatePostType = "question" | "discussion" | "showcase"

export type CommunityCreatePostPayload = {
  title: string
  description: string
  channel_id: number
  type: CommunityCreatePostType
  tags: string[]
  attachments?: Array<string | { url: string; name?: string }>
}

export type CommunityCreatePostResponse = {
  success: boolean
  message?: string
  data: {
    id: number
    slug: string
  }
}

export type CommunityUpdatePostPayload = Partial<{
  title: string
  description: string
  channel_id: number
  type: CommunityCreatePostType
  tags: string[]
  status: string
}>

export type CommunityActionResponse = {
  success: boolean
  message?: string
}

export type CommunityAddCommentPayload = {
  description: string
  parent_id?: number | null
  attach?: string | null
}

export type CommunityAddCommentResponse = {
  success: boolean
  message?: string
  data: {
    id: number
    user: {
      id: number
      full_name: string
      avatar: string | null
    }
    description: string
    created_at: string
  }
}

export type CommunityToggleCommentLikeResponse = {
  success: boolean
  is_liked: boolean
  likes_count: number
}

function getApiEndpointBase() {
  return process.env.NEXT_PUBLIC_API_ENDPOINT ?? "https://admin.delveng.com/api/development"
}

function getRootBaseUrl() {
  const apiBase = getApiEndpointBase()

  if (/\/api\/development\/?$/i.test(apiBase)) {
    return apiBase.replace(/\/api\/development\/?$/i, "")
  }

  if (/\/api\/?$/i.test(apiBase)) {
    return apiBase.replace(/\/api\/?$/i, "")
  }

  return apiBase
}

export function resolveCommunityAssetUrl(value?: string | null) {
  if (!value) return "/images/community/channel-general.png"
  if (/^https?:\/\//i.test(value)) return value
  return `${getRootBaseUrl()}${value.startsWith("/") ? value : `/${value}`}`
}

export async function getCommunityChannels(params?: { perPage?: number; page?: number; skipCache?: boolean }) {
  const requestParams = {
    per_page: params?.perPage ?? 12,
    page: params?.page ?? 1,
  }

  return cachedCommunityRequest(
    "channels",
    async () => {
      const response = await api.get<{
        data: CommunityChannelListItemResponse[]
        disciplines: CommunityDisciplineResponse[]
        meta: { current_page: number; last_page: number; per_page: number; total: number }
      }>("/panel/community/channels", {
        params: requestParams,
      })

      return response.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.channels,
      persistToLocalStorage: true,
      skipCache: params?.skipCache,
    },
    requestParams
  )
}

export async function getCommunityChannelDetails(channelSlug: string, options?: { skipCache?: boolean }) {
  return cachedCommunityRequest(
    "channel-details",
    async () => {
      const response = await api.get<{ data: CommunityChannelDetailsResponse }>(
        `/panel/community/channels/${encodeURIComponent(channelSlug)}`
      )

      return response.data.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.channelDetails,
      persistToLocalStorage: true,
      skipCache: options?.skipCache,
    },
    { channelSlug }
  )
}

export async function getCommunityChannelPosts(
  channelSlug: string,
  params?: { sort?: string; perPage?: number; page?: number; skipCache?: boolean }
) {
  const requestParams = {
    sort: params?.sort ?? "recent",
    per_page: params?.perPage ?? 15,
    page: params?.page ?? 1,
  }

  return cachedCommunityRequest(
    "channel-posts",
    async () => {
      const response = await api.get<{
        data: CommunityChannelPostResponse[]
        meta: { current_page: number; last_page: number; total: number }
      }>(`/panel/community/channels/${encodeURIComponent(channelSlug)}/posts`, {
        params: requestParams,
      })

      return response.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.channelPosts,
      persistToLocalStorage: true,
      skipCache: params?.skipCache,
    },
    { channelSlug, ...requestParams }
  )
}

export async function getCommunityChannelMembers(
  channelSlug: string,
  params?: { sort?: string; perPage?: number; page?: number; skipCache?: boolean }
) {
  const requestParams = {
    sort: params?.sort ?? "recent_joins",
    per_page: params?.perPage ?? 20,
    page: params?.page ?? 1,
  }

  return cachedCommunityRequest(
    "channel-members",
    async () => {
      const response = await api.get<{
        data: CommunityChannelMemberResponse[]
        meta: { current_page: number; total: number }
      }>(`/panel/community/channels/${encodeURIComponent(channelSlug)}/members`, {
        params: requestParams,
      })

      return response.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.channelMembers,
      persistToLocalStorage: true,
      skipCache: params?.skipCache,
    },
    { channelSlug, ...requestParams }
  )
}

export async function getCommunityTopContributors(channelSlug: string, options?: { skipCache?: boolean }) {
  return cachedCommunityRequest(
    "top-contributors",
    async () => {
      const response = await api.get<{ data: CommunityContributorResponse[] }>(
        `/panel/community/channels/${encodeURIComponent(channelSlug)}/top-contributors`
      )

      return response.data.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.topContributors,
      persistToLocalStorage: true,
      skipCache: options?.skipCache,
    },
    { channelSlug }
  )
}

export async function getCommunityChannelActivity(channelSlug: string, options?: { skipCache?: boolean }) {
  return cachedCommunityRequest(
    "channel-activity",
    async () => {
      const response = await api.get<{
        total_posts: number
        questions: number
        discussions: number
        showcases: number
        total_members: number
      }>(`/panel/community/channels/${encodeURIComponent(channelSlug)}/activity`)

      return response.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.channelActivity,
      persistToLocalStorage: true,
      skipCache: options?.skipCache,
    },
    { channelSlug }
  )
}

export async function getCommunityPostDetails(postId: number | string, options?: { skipCache?: boolean }) {
  return cachedCommunityRequest(
    "post-details",
    async () => {
      const response = await api.get<{ data: CommunityPostDetailsResponse }>(`/panel/community/posts/${postId}`)
      return response.data.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.postDetails,
      persistToLocalStorage: true,
      skipCache: options?.skipCache,
    },
    { postId: String(postId) }
  )
}

export async function createCommunityPost(payload: CommunityCreatePostPayload) {
  const response = await api.post<CommunityCreatePostResponse>("/panel/community/posts", {
    title: payload.title,
    description: payload.description,
    channel_id: payload.channel_id,
    type: payload.type,
    tags: payload.tags,
    attachments: payload.attachments ?? [],
  })

  invalidateCommunityCache([
    "feed",
    "channel-posts",
    "channel-details",
    "channel-activity",
    "featured-channels",
  ])

  return response.data
}

export async function updateCommunityPost(postId: number | string, payload: CommunityUpdatePostPayload) {
  const response = await api.put<CommunityActionResponse>(`/panel/community/posts/${postId}`, payload)
  invalidateCommunityCache([
    "feed",
    "post-details",
    "channel-posts",
    "channel-details",
    "channel-activity",
    "featured-channels",
  ])
  return response.data
}

export async function deleteCommunityPost(postId: number | string) {
  const response = await api.delete<CommunityActionResponse>(`/panel/community/posts/${postId}`)
  invalidateCommunityCache([
    "feed",
    "post-details",
    "channel-posts",
    "channel-details",
    "channel-activity",
    "featured-channels",
  ])
  return response.data
}

export async function getCommunityFeed(params?: {
  sort?: string
  type?: string
  tag?: string
  channelId?: number | string
  perPage?: number
  page?: number
  skipCache?: boolean
}) {
  const requestParams: Record<string, string | number> = {
    per_page: params?.perPage ?? 15,
    page: params?.page ?? 1,
  }

  if (params?.sort) requestParams.sort = params.sort
  if (params?.type) requestParams.type = params.type
  if (params?.tag) requestParams.tag = params.tag
  if (params?.channelId !== undefined) requestParams.channel_id = params.channelId

  const apiBaseUrl = getApiEndpointBase().replace(/\/$/, "")
  const rootBaseUrl = getRootBaseUrl()
  const candidateUrls = Array.from(
    new Set([
      `${apiBaseUrl}/panel/community/feed`,
      `${rootBaseUrl}/api/development/panel/community/feed`,
      `${rootBaseUrl}/api/panel/community/feed`,
    ])
  )

  return cachedCommunityRequest(
    "feed",
    async () => {
      let lastError: unknown = null

      for (const endpointUrl of candidateUrls) {
        try {
          const response = await api.get<{
            data: CommunityFeedItemResponse[]
            meta: { current_page: number; last_page: number; per_page: number; total: number }
          }>(endpointUrl, {
            params: requestParams,
          })

          return response.data
        } catch (error) {
          lastError = error
        }
      }

      throw lastError ?? new Error("Community feed request failed")
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.feed,
      persistToLocalStorage: true,
      skipCache: params?.skipCache,
    },
    requestParams
  )
}

export async function getCommunityFeaturedChannels(options?: { skipCache?: boolean }) {
  return cachedCommunityRequest(
    "featured-channels",
    async () => {
      const response = await api.get<{ data: CommunityFeaturedChannelResponse[] }>(
        "/panel/community/featured-channels"
      )

      return response.data.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.featuredChannels,
      persistToLocalStorage: true,
      skipCache: options?.skipCache,
    }
  )
}

function getOptionalAuthConfig(authToken?: string) {
  if (!authToken) {
    return undefined
  }

  return {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  }
}

export async function getCommunityCurrentUser(authToken?: string) {
  return cachedCommunityRequest(
    "current-user",
    async () => {
      const response = await api.get<{ data: CommunityCurrentUserResponse }>("/auth/me", getOptionalAuthConfig(authToken))
      return response.data.data
    },
    {
      ttlMs: COMMUNITY_CACHE_TTL.currentUser,
      persistToLocalStorage: false,
      skipCache: false,
    },
    { hasAuthToken: Boolean(authToken) }
  )
}

export async function toggleCommunityPostLike(postId: number | string) {
  const response = await api.post<CommunityTogglePostLikeResponse>(`/panel/community/posts/${postId}/like`)
  invalidateCommunityCache(["feed", "post-details", "channel-posts", "channel-activity"])
  return response.data
}

export async function toggleCommunityPostBookmark(postId: number | string) {
  const response = await api.post<CommunityToggleBookmarkResponse>(`/panel/community/posts/${postId}/bookmark`)
  invalidateCommunityCache(["feed", "post-details", "channel-posts"])
  return response.data
}

export async function reportCommunityPost(
  postId: number | string,
  payload: { reason: string; description: string },
  authToken?: string
) {
  const response = await api.post<CommunityActionResponse>(
    `/panel/community/posts/${postId}/report`,
    payload,
    getOptionalAuthConfig(authToken)
  )
  invalidateCommunityCache(["feed", "post-details"])
  return response.data
}

export async function addCommunityComment(postId: number | string, payload: CommunityAddCommentPayload) {
  const response = await api.post<CommunityAddCommentResponse>(`/panel/community/posts/${postId}/comments`, {
    description: payload.description,
    parent_id: payload.parent_id ?? null,
    attach: payload.attach ?? null,
  })
  invalidateCommunityCache(["feed", "post-details", "channel-posts", "channel-activity"])
  return response.data
}

export async function updateCommunityComment(commentId: number | string, payload: { description: string }) {
  const response = await api.put<CommunityActionResponse>(`/panel/community/comments/${commentId}`, payload)
  invalidateCommunityCache(["post-details", "feed", "channel-posts"])
  return response.data
}

export async function deleteCommunityComment(commentId: number | string) {
  const response = await api.delete<CommunityActionResponse>(`/panel/community/comments/${commentId}`)
  invalidateCommunityCache(["post-details", "feed", "channel-posts", "channel-activity"])
  return response.data
}

export async function toggleCommunityCommentLike(commentId: number | string) {
  const response = await api.post<CommunityToggleCommentLikeResponse>(`/panel/community/comments/${commentId}/like`)
  invalidateCommunityCache(["post-details", "feed", "channel-posts"])
  return response.data
}

export async function markCommunityCommentAsSolution(commentId: number | string) {
  const response = await api.post<CommunityActionResponse>(`/panel/community/comments/${commentId}/mark-solution`)
  invalidateCommunityCache(["post-details", "feed", "channel-posts"])
  return response.data
}
