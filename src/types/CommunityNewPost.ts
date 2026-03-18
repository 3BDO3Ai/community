export type CommunityCreatePostType = "question" | "discussion" | "showcase"

export interface NewPostAttachmentDraft {
  id: string
  file: File
  name: string
  size: number
  mimeType: string
}

export interface NewPostChannelOption {
  id: number
  slug: string
  name: string
  description: string
  membersCount: number
  image: string
}

export interface NewPostTopicOption {
  id: number
  slug: string
  name: string
}

export interface NewPostTrackOption {
  id: number
  slug: string
  name: string
}

export interface NewPostFormData {
  type: CommunityCreatePostType
  channelId: number | null
  channelSlug: string | null
  trackSlug: string | null
  topicSlug: string | null
  title: string
  description: string
  tags: string[]
  attachments: NewPostAttachmentDraft[]
}

export interface DraftPost extends NewPostFormData {
  isDirty: boolean
}

export interface NewPostValidationErrors {
  type?: string
  channelId?: string
  title?: string
  description?: string
  tags?: string
}
