import type { CommunityPublicProfilePageData } from "@/types/CommunityPublicProfile"

type ApiBadge = {
  id: number
  title: string
  type: string
  condition: string
  image: string
  locale: string
  description: string
  created_at: number
}

type ApiUser = {
  id: number
  full_name: string
  avatar: string | null
  bio: string | null
  role: string
  badges: ApiBadge[]
}

type ApiPost = {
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

type ApiComment = {
  id: number
  description: string
  post: {
    id: number
    title: string
    slug: string
    channel_slug: string
  }
  likes_count: number
  created_at: string
  created_at_diff: string
}

type ApiJoinedChannel = {
  id: number
  name: string
  slug: string
  icon: string | null
  members_count: number
  joined_at: string
}

type ApiPagination = {
  current_page: number
  last_page: number
  total: number
}

type ApiCommunityProfilePayload = {
  user: ApiUser
  posts: {
    data: ApiPost[]
    pagination: ApiPagination
  }
  comments: {
    data: ApiComment[]
    pagination: ApiPagination
  }
  joined_channels: ApiJoinedChannel[]
  stats: {
    total_posts: number
    total_comments: number
    total_posts_likes: number
    total_comments_likes: number
    total_likes: number
  }
}

type ApiCommunityProfileResponse = {
  data: ApiCommunityProfilePayload
}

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

function resolveCommunityAssetUrl(value?: string | null, fallback = "/images/community/avatar-sarah.png"): string {
  if (!value) return fallback
  if (/^https?:\/\//i.test(value)) return value
  const base = getRootBaseUrl()
  return `${base}${value.startsWith("/") ? value : `/${value}`}`
}

function toRoleLabel(rawRole: string | null | undefined): string {
  if (!rawRole) return "Community Member"
  const normalized = rawRole.trim().toLowerCase()
  if (normalized === "user") return "Community Member"
  return normalized
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
    .join(" ")
}

function createHeaders(authToken?: string): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/json",
  }

  if (process.env.NEXT_PUBLIC_API_KEY) {
    headers["x-api-key"] = process.env.NEXT_PUBLIC_API_KEY
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  return headers
}

function mapCommunityProfile(payload: ApiCommunityProfilePayload): CommunityPublicProfilePageData {
  return {
    user: {
      id: payload.user.id,
      fullName: payload.user.full_name,
      avatar: resolveCommunityAssetUrl(payload.user.avatar),
      bio: payload.user.bio,
      role: toRoleLabel(payload.user.role),
      badges: (payload.user.badges ?? []).map((badge) => ({
        id: badge.id,
        title: badge.title,
        type: badge.type,
        condition: badge.condition,
        image: resolveCommunityAssetUrl(badge.image, "/images/community/member/badge-finished-courses.svg"),
        locale: badge.locale,
        description: badge.description,
        createdAt: badge.created_at,
      })),
    },
    posts: (payload.posts?.data ?? []).map((post) => ({
      id: post.id,
      title: post.title,
      description: post.description,
      slug: post.slug,
      status: post.status,
      type: post.type,
      tags: Array.isArray(post.tags) ? post.tags : [],
      author: {
        id: post.author.id,
        fullName: post.author.full_name,
        avatar: resolveCommunityAssetUrl(post.author.avatar),
        role: toRoleLabel(post.author.role),
      },
      channel: {
        id: post.channel.id,
        name: post.channel.name,
        slug: post.channel.slug,
        icon: resolveCommunityAssetUrl(post.channel.icon, "/images/community/channel-general.png"),
      },
      likesCount: post.likes_count,
      commentsCount: post.comments_count,
      viewsCount: post.views_count,
      isLikedByUser: post.is_liked_by_user,
      isBookmarked: post.is_bookmarked,
      createdAt: post.created_at,
      createdAtDiff: post.created_at_diff,
      createdAtTimestamp: post.created_at_timestamp,
    })),
    postsPagination: {
      currentPage: payload.posts?.pagination?.current_page ?? 1,
      lastPage: payload.posts?.pagination?.last_page ?? 1,
      total: payload.posts?.pagination?.total ?? 0,
    },
    comments: (payload.comments?.data ?? []).map((comment) => ({
      id: comment.id,
      description: comment.description,
      post: {
        id: comment.post.id,
        title: comment.post.title,
        slug: comment.post.slug,
        channelSlug: comment.post.channel_slug,
      },
      likesCount: comment.likes_count,
      createdAt: comment.created_at,
      createdAtDiff: comment.created_at_diff,
    })),
    commentsPagination: {
      currentPage: payload.comments?.pagination?.current_page ?? 1,
      lastPage: payload.comments?.pagination?.last_page ?? 1,
      total: payload.comments?.pagination?.total ?? 0,
    },
    joinedChannels: (payload.joined_channels ?? []).map((channel) => ({
      id: channel.id,
      name: channel.name,
      slug: channel.slug,
      icon: resolveCommunityAssetUrl(channel.icon, "/images/community/channel-general.png"),
      membersCount: channel.members_count,
      joinedAt: channel.joined_at,
    })),
    stats: {
      totalPosts: payload.stats?.total_posts ?? 0,
      totalComments: payload.stats?.total_comments ?? 0,
      totalPostsLikes: payload.stats?.total_posts_likes ?? 0,
      totalCommentsLikes: payload.stats?.total_comments_likes ?? 0,
      totalLikes: payload.stats?.total_likes ?? 0,
    },
  }
}

export async function getCommunityPublicProfilePageData(
  userId: number | string,
  authToken?: string
): Promise<CommunityPublicProfilePageData | null> {
  const endpointBase = getApiEndpointBase().replace(/\/$/, "")
  const encodedId = encodeURIComponent(String(userId))
  const headers = createHeaders(authToken)

  const candidates: Array<{ url: string; requireMatchingUser: boolean }> = [
    {
      url: `${endpointBase}/panel/community/profile?user_id=${encodedId}`,
      requireMatchingUser: true,
    },
    {
      url: `${endpointBase}/panel/community/profile/${encodedId}`,
      requireMatchingUser: true,
    },
    {
      url: `${endpointBase}/panel/community/profile`,
      requireMatchingUser: true,
    },
  ]

  let lastError: Error | null = null

  for (const candidate of candidates) {
    try {
      const response = await fetch(candidate.url, {
        method: "GET",
        headers,
        cache: "no-store",
      })

      if (response.status === 404) {
        continue
      }

      if (!response.ok) {
        lastError = new Error(`Failed to load community profile from ${candidate.url}.`)
        continue
      }

      const payload = (await response.json()) as ApiCommunityProfileResponse
      if (!payload?.data?.user) {
        lastError = new Error("Community profile payload did not include user data.")
        continue
      }

      if (candidate.requireMatchingUser && String(payload.data.user.id) !== String(userId)) {
        continue
      }

      return mapCommunityProfile(payload.data)
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Failed to load community profile.")
    }
  }

  if (lastError) {
    throw lastError
  }

  return null
}
