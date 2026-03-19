export type PublicCommunityProfileTabKey = "posts" | "comments" | "joinedChannels"

export interface CommunityPublicProfileBadge {
  id: number
  title: string
  type: string
  condition: string
  image: string
  locale: string
  description: string
  createdAt: number
}

export interface CommunityPublicProfileUser {
  id: number
  fullName: string
  avatar: string
  bio: string | null
  role: string
  badges: CommunityPublicProfileBadge[]
}

export interface CommunityPublicProfilePostAuthor {
  id: number
  fullName: string
  avatar: string
  role: string
}

export interface CommunityPublicProfileChannel {
  id: number
  name: string
  slug: string
  icon: string
}

export interface CommunityPublicProfilePost {
  id: number
  title: string
  description: string
  slug: string
  status: string
  type: string
  tags: string[]
  author: CommunityPublicProfilePostAuthor
  channel: CommunityPublicProfileChannel
  likesCount: number
  commentsCount: number
  viewsCount: number
  isLikedByUser: boolean
  isBookmarked: boolean
  createdAt: string
  createdAtDiff: string
  createdAtTimestamp: number
}

export interface CommunityPublicProfileCommentPostRef {
  id: number
  title: string
  slug: string
  channelSlug: string
}

export interface CommunityPublicProfileComment {
  id: number
  description: string
  post: CommunityPublicProfileCommentPostRef
  likesCount: number
  createdAt: string
  createdAtDiff: string
}

export interface CommunityPublicProfileJoinedChannel {
  id: number
  name: string
  slug: string
  icon: string
  membersCount: number
  joinedAt: string
}

export interface CommunityPublicProfileStats {
  totalPosts: number
  totalComments: number
  totalPostsLikes: number
  totalCommentsLikes: number
  totalLikes: number
}

export interface CommunityPublicProfilePagination {
  currentPage: number
  lastPage: number
  total: number
}

export interface CommunityPublicProfilePageData {
  user: CommunityPublicProfileUser
  posts: CommunityPublicProfilePost[]
  postsPagination: CommunityPublicProfilePagination
  comments: CommunityPublicProfileComment[]
  commentsPagination: CommunityPublicProfilePagination
  joinedChannels: CommunityPublicProfileJoinedChannel[]
  stats: CommunityPublicProfileStats
}
