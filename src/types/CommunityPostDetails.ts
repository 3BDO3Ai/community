export interface CommunityPostDetailsAuthor {
  id: number | string
  fullName: string
  role: string
  avatar: string
}

export interface CommunityPostDetailsChannel {
  id: number
  name: string
  slug: string
}

export interface CommunityPostDetailsComment {
  id: number | string
  description: string
  likesCount: number
  isLikedByUser: boolean
  isVerifiedAnswer: boolean
  createdAt: string
  attach: string | null
  author: CommunityPostDetailsAuthor
}

export interface CommunityPostDetailsPost {
  id: number | string
  title: string
  description: string
  status: string
  type: string
  author: CommunityPostDetailsAuthor
  channel: CommunityPostDetailsChannel
  likesCount: number
  isLikedByUser: boolean
  isBookmarked: boolean
  viewsCount: number
  attachments: string[]
  tags: string[]
  comments: CommunityPostDetailsComment[]
  createdAt: string
}

export interface CommunityPostDetailsRelatedPost {
  id: number | string
  title: string
}

export interface CommunityPostDetailsPageData {
  post: CommunityPostDetailsPost
  relatedPosts: CommunityPostDetailsRelatedPost[]
  source: "api"
}
