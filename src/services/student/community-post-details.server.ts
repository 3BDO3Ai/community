import type {
  CommunityPostDetailsAuthor,
  CommunityPostDetailsComment,
  CommunityPostDetailsPageData,
  CommunityPostDetailsPost,
  CommunityPostDetailsRelatedPost,
} from "@/types/CommunityPostDetails"

type ApiComment = {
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
}

type ApiPostDetails = {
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
  attachments: string[]
  tags: string[]
  comments: ApiComment[]
  created_at: string
}

type ApiPostDetailsResponse = {
  data: ApiPostDetails
}

type ApiFeedItem = {
  id: number
  title: string
}

type ApiFeedResponse = {
  data: ApiFeedItem[]
}

const DEFAULT_AUTHOR_AVATAR = "/images/community/post-details/avatar-author.png"

function getApiEndpointBase(): string {
  return process.env.NEXT_PUBLIC_API_ENDPOINT ?? "https://admin.delveng.com/api/development"
}

function getRootBaseUrl(): string {
  const apiBase = getApiEndpointBase()

  if (/\/api\/development\/?$/i.test(apiBase)) {
    return apiBase.replace(/\/api\/development\/?$/i, "")
  }

  if (/\/api\/?$/i.test(apiBase)) {
    return apiBase.replace(/\/api\/?$/i, "")
  }

  return apiBase
}

function resolveCommunityAssetUrl(value?: string | null, fallback?: string): string {
  if (!value) return fallback ?? DEFAULT_AUTHOR_AVATAR
  if (/^https?:\/\//i.test(value)) return value

  const rootBaseUrl = getRootBaseUrl()
  return `${rootBaseUrl}${value.startsWith("/") ? value : `/${value}`}`
}

function mapAuthor(id: number, fullName: string, avatar?: string | null, role = "Community Member"): CommunityPostDetailsAuthor {
  return {
    id,
    fullName,
    role,
    avatar: resolveCommunityAssetUrl(avatar, DEFAULT_AUTHOR_AVATAR),
  }
}

function mapPostDetails(payload: ApiPostDetails): CommunityPostDetailsPost {
  const mappedComments: CommunityPostDetailsComment[] = payload.comments.map((comment) => ({
    id: comment.id,
    description: comment.description,
    likesCount: comment.likes_count,
    isLikedByUser: comment.is_liked_by_user,
    isVerifiedAnswer: Number(comment.is_pinned) === 1,
    createdAt: comment.created_at,
    attach: comment.attach,
    author: mapAuthor(
      comment.user.id,
      comment.user.full_name,
      comment.user.avatar,
      "Community Member"
    ),
  }))

  return {
    id: payload.id,
    title: payload.title,
    description: payload.description,
    status: payload.status,
    type: payload.type,
    author: mapAuthor(payload.author.id, payload.author.full_name, payload.author.avatar, "Community Member"),
    channel: payload.channel,
    likesCount: payload.likes_count,
    isLikedByUser: payload.is_liked_by_user,
    isBookmarked: payload.is_bookmarked,
    viewsCount: payload.views_count,
    attachments: payload.attachments,
    tags: payload.tags,
    comments: mappedComments,
    createdAt: payload.created_at,
  }
}

async function fetchRelatedPosts(postId: number | string, authToken?: string): Promise<CommunityPostDetailsRelatedPost[]> {
  const url = new URL(`${getApiEndpointBase().replace(/\/$/, "")}/panel/community/feed`)
  url.searchParams.set("per_page", "6")
  url.searchParams.set("page", "1")

  const headers: HeadersInit = {
    Accept: "application/json",
  }

  if (process.env.NEXT_PUBLIC_API_KEY) {
    headers["x-api-key"] = process.env.NEXT_PUBLIC_API_KEY
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers,
      cache: "no-store",
    })

    if (!response.ok) {
      return []
    }

    const payload = (await response.json()) as ApiFeedResponse
    const items = Array.isArray(payload?.data) ? payload.data : []

    return items
      .filter((item) => String(item.id) !== String(postId))
      .slice(0, 4)
      .map((item) => ({ id: item.id, title: item.title }))
  } catch {
    return []
  }
}

export async function getCommunityPostDetailsPageData(postId: number | string, authToken?: string): Promise<CommunityPostDetailsPageData> {
  const headers: HeadersInit = {
    Accept: "application/json",
  }

  if (process.env.NEXT_PUBLIC_API_KEY) {
    headers["x-api-key"] = process.env.NEXT_PUBLIC_API_KEY
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  const endpoint = `${getApiEndpointBase().replace(/\/$/, "")}/panel/community/posts/${postId}`

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers,
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error(`Failed to load post details for post ${postId}.`)
    }

    const payload = (await response.json()) as ApiPostDetailsResponse

    if (!payload?.data) {
      throw new Error(`Post details payload was empty for post ${postId}.`)
    }

    const relatedPosts = await fetchRelatedPosts(postId, authToken)

    return {
      post: mapPostDetails(payload.data),
      relatedPosts,
      source: "api",
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }

    throw new Error(`Failed to load post details for post ${postId}.`)
  }
}
