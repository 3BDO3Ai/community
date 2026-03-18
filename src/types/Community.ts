export type CommunitySortKey =
  | "recent"
  | "popular"
  | "most-helpful"
  | "unanswered"
  | "answered"

export type CommunityPostType = "question" | "discussion" | "project"

export type CommunityPostBadge = "solved" | "helpful"

export type CommunityPostStatus = "answered" | "unanswered"

export type CommunityChannelVisualStyle = "cover" | "icon"

export interface CommunityAuthor {
  id: string
  name: string
  role: string
  avatar: string
  isCurrentUser?: boolean
}

export interface CommunityComment {
  id: string
  author: CommunityAuthor
  content: string
  createdAtLabel: string
  likes: number
  isAnswer?: boolean
}

export interface CommunityPost {
  id: string
  title: string
  excerpt: string
  body: string
  type: CommunityPostType
  status: CommunityPostStatus
  badges: CommunityPostBadge[]
  channelSlug: string
  channelName: string
  tags: string[]
  author: CommunityAuthor
  createdAtLabel: string
  likes: number
  commentsCount: number
  comments: CommunityComment[]
  isLikedByDefault?: boolean
}

export interface CommunityChannel {
  id: string
  slug: string
  name: string
  description: string
  image: string
  visualStyle: CommunityChannelVisualStyle
  membersCount: number
  membersLabel: string
  joinedByDefault?: boolean
}

export interface CommunityChannelDiscipline {
  id: string
  name: string
  channelsCount: number
}

export interface CommunityChannelCategory {
  id: string
  name: string
  channelsCount: number
}

export interface CommunityCatalogChannel extends CommunityChannel {
  discipline: string
  postsCount: number
}

export interface CommunityChannelsCatalogData {
  channels: CommunityCatalogChannel[]
  categories: CommunityChannelCategory[]
  disciplines: CommunityChannelDiscipline[]
}

export type CommunityChannelTabKey = "posts" | "members" | "about"

export interface CommunityChannelPerson {
  id: string
  name: string
  role: string
  avatar: string
}

export interface CommunityChannelModerator extends CommunityChannelPerson {
  badgeLabel: string
}

export interface CommunityChannelAboutSection {
  summary: string
  learnItems: string[]
  guidelines: string[]
}

export interface CommunitySingleChannelData {
  channel: CommunityCatalogChannel
  tracks: string[]
  topics: string[]
  posts: CommunityPost[]
  members: CommunityChannelPerson[]
  moderators: CommunityChannelModerator[]
  about: CommunityChannelAboutSection
}

export interface CommunitySortOption {
  key: CommunitySortKey
  label: string
}

export interface CommunityTypeOption {
  value: CommunityPostType | "all"
  label: string
}

export interface CommunityScreenData {
  currentUser: CommunityAuthor
  posts: CommunityPost[]
  channels: CommunityChannel[]
  sortOptions: CommunitySortOption[]
  tagOptions: string[]
  typeOptions: CommunityTypeOption[]
}