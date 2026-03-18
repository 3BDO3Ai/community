"use client"

import Image from "next/image"
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import {
  createCommunityPost,
  getCommunityChannelDetails,
  getCommunityChannels,
  resolveCommunityAssetUrl,
  type CommunityChannelListItemResponse,
} from "@/services/student/community.api"
import type { CommunityAuthor, CommunityChannel, CommunityPost } from "@/types/Community"
import type {
  CommunityCreatePostType,
  DraftPost,
  NewPostAttachmentDraft,
  NewPostChannelOption,
  NewPostTopicOption,
  NewPostTrackOption,
  NewPostValidationErrors,
} from "@/types/CommunityNewPost"

const POST_TYPE_OPTIONS: Array<{
  value: CommunityCreatePostType
  label: string
  description: string
  icon: string
}> = [
  {
    value: "question",
    label: "Question",
    description: "Ask for help or advice",
    icon: "/images/community/new-post/icon-post-question.svg",
  },
  {
    value: "discussion",
    label: "Discussion",
    description: "Start a conversation",
    icon: "/images/community/new-post/icon-post-discussion.svg",
  },
  {
    value: "showcase",
    label: "Showcase",
    description: "Share your project",
    icon: "/images/community/new-post/icon-post-showcase.svg",
  },
]

const DEFAULT_POPULAR_TAGS = ["HVAC", "BMS", "Lighting", "Structure", "MEP", "Fire Safety"]
const DEFAULT_TRACK_OPTIONS: NewPostTrackOption[] = [
  { id: 1, slug: "design", name: "Design" },
  { id: 2, slug: "supervision", name: "Supervision" },
]

const MAX_TAGS = 5

type NewPostComposerModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  featuredChannels: CommunityChannel[]
  currentUser: CommunityAuthor
  onPostCreated: (post: CommunityPost) => void
}

function mapFeaturedChannel(channel: CommunityChannel): NewPostChannelOption | null {
  const id = Number(channel.id)
  if (!Number.isFinite(id)) {
    return null
  }

  return {
    id,
    slug: channel.slug,
    name: channel.name,
    description: channel.description,
    membersCount: channel.membersCount,
    image: channel.image,
  }
}

function mapChannelResponse(channel: CommunityChannelListItemResponse): NewPostChannelOption {
  return {
    id: channel.id,
    slug: channel.slug,
    name: channel.name,
    description: channel.description ?? "No description available.",
    membersCount: channel.members_count,
    image: resolveCommunityAssetUrl(channel.icon),
  }
}

function createInitialDraft(channel?: NewPostChannelOption): DraftPost {
  return {
    type: "question",
    channelId: channel?.id ?? null,
    channelSlug: channel?.slug ?? null,
    trackSlug: null,
    topicSlug: null,
    title: "",
    description: "",
    tags: [],
    attachments: [],
    isDirty: false,
  }
}

function parseUploadUrl(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null

  const value = payload as Record<string, unknown>
  const directUrl = value.url
  if (typeof directUrl === "string" && directUrl.length > 0) return directUrl

  const nestedData = value.data
  if (nestedData && typeof nestedData === "object") {
    const nestedUrl = (nestedData as Record<string, unknown>).url
    if (typeof nestedUrl === "string" && nestedUrl.length > 0) return nestedUrl
  }

  return null
}

function mapCreateTypeToCommunityType(type: CommunityCreatePostType): CommunityPost["type"] {
  if (type === "showcase") {
    return "project"
  }

  return type
}

function trimLabel(value: string, maxLength = 35): string {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength - 1)}…`
}

export default function NewPostComposerModal({
  open,
  onOpenChange,
  featuredChannels,
  currentUser,
  onPostCreated,
}: NewPostComposerModalProps) {
  const localChannelOptions = useMemo(
    () => featuredChannels.map(mapFeaturedChannel).filter((item): item is NewPostChannelOption => item !== null),
    [featuredChannels]
  )

  const [channelOptions, setChannelOptions] = useState<NewPostChannelOption[]>(localChannelOptions)
  const [isLoadingChannels, setIsLoadingChannels] = useState(false)
  const [channelsError, setChannelsError] = useState<string | null>(null)
  const [isChannelMenuOpen, setIsChannelMenuOpen] = useState(false)

  const [trackOptions, setTrackOptions] = useState<NewPostTrackOption[]>(DEFAULT_TRACK_OPTIONS)
  const [topicOptions, setTopicOptions] = useState<NewPostTopicOption[]>([])
  const [isLoadingChannelMeta, setIsLoadingChannelMeta] = useState(false)

  const [draft, setDraft] = useState<DraftPost>(() => createInitialDraft(localChannelOptions[0]))
  const [tagInput, setTagInput] = useState("")
  const [validationErrors, setValidationErrors] = useState<NewPostValidationErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const attachmentsInputRef = useRef<HTMLInputElement>(null)

  const selectedChannel = useMemo(
    () => channelOptions.find((channel) => channel.id === draft.channelId) ?? null,
    [channelOptions, draft.channelId]
  )

  useEffect(() => {
    if (!open) return

    if (localChannelOptions.length > 0) {
      setChannelOptions((current) => (current.length > 0 ? current : localChannelOptions))
      setDraft((current) => {
        if (current.channelId !== null) return current
        return { ...current, channelId: localChannelOptions[0].id, channelSlug: localChannelOptions[0].slug }
      })
    }
  }, [open, localChannelOptions])

  useEffect(() => {
    if (!open) return

    let isMounted = true

    async function loadChannels() {
      setIsLoadingChannels(true)
      setChannelsError(null)

      try {
        const response = await getCommunityChannels({ perPage: 20, page: 1 })
        if (!isMounted) return

        const loadedChannels = response.data.map(mapChannelResponse)
        if (loadedChannels.length === 0) {
          setChannelsError("No channels available for this account yet.")
          return
        }

        setChannelOptions(loadedChannels)
        setDraft((current) => {
          if (current.channelId !== null) return current
          return {
            ...current,
            channelId: loadedChannels[0].id,
            channelSlug: loadedChannels[0].slug,
          }
        })
      } catch {
        if (!isMounted) return
        setChannelsError("Unable to load channels right now. Please try again.")
      } finally {
        if (isMounted) {
          setIsLoadingChannels(false)
        }
      }
    }

    void loadChannels()

    return () => {
      isMounted = false
    }
  }, [open])

  useEffect(() => {
    const selectedChannelSlug = draft.channelSlug
    if (!open || !selectedChannelSlug) return

    let isMounted = true

    async function loadChannelMetadata() {
      if (!selectedChannelSlug) return

      setIsLoadingChannelMeta(true)

      try {
        const details = await getCommunityChannelDetails(selectedChannelSlug)
        if (!isMounted) return

        const nextTrackOptions: NewPostTrackOption[] =
          details.tracks.length > 0
            ? details.tracks.map((track) => ({
                id: track.id,
                slug: track.slug,
                name: track.name,
              }))
            : DEFAULT_TRACK_OPTIONS

        const nextTopicOptions: NewPostTopicOption[] = details.topics.map((topic) => ({
          id: topic.id,
          slug: topic.slug,
          name: topic.name,
        }))

        setTrackOptions(nextTrackOptions)
        setTopicOptions(nextTopicOptions)

        setDraft((current) => {
          const validTrack = current.trackSlug && nextTrackOptions.some((track) => track.slug === current.trackSlug)
          const validTopic = current.topicSlug && nextTopicOptions.some((topic) => topic.slug === current.topicSlug)

          return {
            ...current,
            trackSlug: validTrack ? current.trackSlug : nextTrackOptions[0]?.slug ?? null,
            topicSlug: validTopic ? current.topicSlug : nextTopicOptions[0]?.slug ?? null,
          }
        })
      } catch {
        if (!isMounted) return
        setTrackOptions(DEFAULT_TRACK_OPTIONS)
        setTopicOptions([])
      } finally {
        if (isMounted) {
          setIsLoadingChannelMeta(false)
        }
      }
    }

    void loadChannelMetadata()

    return () => {
      isMounted = false
    }
  }, [open, draft.channelSlug])

  function resetForm() {
    const fallbackChannel = channelOptions[0] ?? localChannelOptions[0]
    setDraft(createInitialDraft(fallbackChannel))
    setTagInput("")
    setValidationErrors({})
    setSubmitError(null)
    setSubmitSuccess(null)
    setIsChannelMenuOpen(false)
  }

  function handleDialogChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetForm()
    }

    onOpenChange(nextOpen)
  }

  function updateDraft<K extends keyof DraftPost>(key: K, value: DraftPost[K]) {
    setDraft((current) => ({
      ...current,
      [key]: value,
      isDirty: true,
    }))
  }

  function addTag(rawValue: string) {
    const normalizedTag = rawValue.trim().replace(/^#/, "")
    if (!normalizedTag) return

    const existing = draft.tags.map((tag) => tag.toLowerCase())
    if (existing.includes(normalizedTag.toLowerCase())) {
      setTagInput("")
      return
    }

    if (draft.tags.length >= MAX_TAGS) {
      setValidationErrors((current) => ({
        ...current,
        tags: `You can add up to ${MAX_TAGS} tags.`,
      }))
      return
    }

    setDraft((current) => ({
      ...current,
      tags: [...current.tags, normalizedTag],
      isDirty: true,
    }))
    setTagInput("")
    setValidationErrors((current) => ({ ...current, tags: undefined }))
  }

  function removeTag(tagToRemove: string) {
    setDraft((current) => ({
      ...current,
      tags: current.tags.filter((tag) => tag !== tagToRemove),
      isDirty: true,
    }))
  }

  function onTagInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault()
      addTag(tagInput)
    }

    if (event.key === "Backspace" && tagInput.length === 0 && draft.tags.length > 0) {
      removeTag(draft.tags[draft.tags.length - 1])
    }
  }

  function onFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return

    const nextAttachments: NewPostAttachmentDraft[] = Array.from(files).map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}`,
      file,
      name: file.name,
      size: file.size,
      mimeType: file.type,
    }))

    setDraft((current) => ({
      ...current,
      attachments: [...current.attachments, ...nextAttachments],
      isDirty: true,
    }))

    event.target.value = ""
  }

  function removeAttachment(attachmentId: string) {
    setDraft((current) => ({
      ...current,
      attachments: current.attachments.filter((attachment) => attachment.id !== attachmentId),
      isDirty: true,
    }))
  }

  function selectChannel(channel: NewPostChannelOption) {
    setDraft((current) => ({
      ...current,
      channelId: channel.id,
      channelSlug: channel.slug,
      topicSlug: null,
      trackSlug: null,
      isDirty: true,
    }))
    setIsChannelMenuOpen(false)
    setValidationErrors((current) => ({ ...current, channelId: undefined }))
  }

  function validateDraft(): NewPostValidationErrors {
    const errors: NewPostValidationErrors = {}

    if (!draft.channelId) {
      errors.channelId = "Please select a channel."
    }

    if (draft.title.trim().length < 8) {
      errors.title = "Please add a clear title with at least 8 characters."
    }

    if (draft.description.trim().length < 20) {
      errors.description = "Please add more details so others can help you effectively."
    }

    if (draft.tags.length > MAX_TAGS) {
      errors.tags = `You can add up to ${MAX_TAGS} tags.`
    }

    return errors
  }

  async function uploadAttachments(): Promise<string[]> {
    if (draft.attachments.length === 0) {
      return []
    }

    const uploadEndpoint = process.env.NEXT_PUBLIC_COMMUNITY_UPLOAD_ENDPOINT
    if (!uploadEndpoint) {
      return []
    }

    const uploadedUrls: string[] = []

    for (const attachment of draft.attachments) {
      const formData = new FormData()
      formData.append("file", attachment.file)

      const response = await fetch(uploadEndpoint, {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Attachment upload failed")
      }

      const payload: unknown = await response.json()
      const uploadUrl = parseUploadUrl(payload)
      if (uploadUrl) {
        uploadedUrls.push(uploadUrl)
      }
    }

    return uploadedUrls
  }

  async function handleSubmit() {
    const errors = validateDraft()
    setValidationErrors(errors)
    setSubmitError(null)
    setSubmitSuccess(null)

    if (Object.keys(errors).length > 0) {
      return
    }

    const channel = selectedChannel
    if (!channel) {
      setValidationErrors((current) => ({ ...current, channelId: "Please select a channel." }))
      return
    }

    setIsSubmitting(true)

    try {
      const [attachmentUrls, response] = await Promise.all([
        uploadAttachments(),
        createCommunityPost({
          title: draft.title.trim(),
          description: draft.description.trim(),
          channel_id: channel.id,
          type: draft.type,
          tags: draft.tags,
          attachments: [],
        }),
      ])

      const createdPostId = response.data?.id ?? Date.now()
      const createdPost: CommunityPost = {
        id: String(createdPostId),
        title: draft.title.trim(),
        excerpt: draft.description.trim(),
        body: draft.description.trim(),
        type: mapCreateTypeToCommunityType(draft.type),
        status: "unanswered",
        badges: [],
        channelSlug: channel.slug,
        channelName: channel.name,
        tags: draft.tags,
        author: currentUser,
        createdAtLabel: "just now",
        likes: 0,
        commentsCount: 0,
        comments: [],
        isLikedByDefault: false,
      }

      if (attachmentUrls.length > 0) {
        createdPost.body = `${createdPost.body}\n\nAttachments:\n${attachmentUrls.join("\n")}`
      }

      onPostCreated(createdPost)
      setSubmitSuccess("Post published successfully.")

      window.setTimeout(() => {
        resetForm()
        onOpenChange(false)
      }, 700)
    } catch {
      setSubmitError("Could not publish your post right now. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90vh] max-w-[1320px] overflow-y-auto rounded-[14px] border border-[var(--gray-200)] bg-[var(--primary-50)] p-0"
      >
        <div className="space-y-6 p-6 md:p-8">
          <div className="flex items-start gap-2">
            <div className="mt-1">
              <Image
                src="/images/community/new-post/icon-back-create-post.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
            <div>
              <h2 className="font-montserrat text-3xl leading-8 font-bold text-[var(--black-900)]">
                Create a New Post
              </h2>
              <p className="mt-2 text-base text-[var(--gray-700)]">
                Share your knowledge, ask questions, or showcase your projects
              </p>
            </div>
          </div>

          <div className="rounded-[14px] border border-[var(--gray-200)] bg-[var(--white)] p-5 shadow-[0_4px_4px_rgba(0,0,0,0.03)] md:p-8">
            <div className="space-y-8">
              <section>
                <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">Post Type</h3>
                <div className="mt-[18px] grid gap-3 md:grid-cols-3 md:gap-4">
                  {POST_TYPE_OPTIONS.map((typeOption) => {
                    const isActive = draft.type === typeOption.value

                    return (
                      <button
                        key={typeOption.value}
                        type="button"
                        onClick={() => updateDraft("type", typeOption.value)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-[10px] border-2 px-[18px] py-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2",
                          isActive
                            ? "border-[var(--secondary)] bg-[color:color-mix(in_srgb,var(--secondary)_4%,white)]"
                            : "border-[var(--gray-200)] bg-[var(--white)] hover:border-[var(--primary-100)]"
                        )}
                      >
                        <Image src={typeOption.icon} alt="" width={24} height={24} />
                        <span>
                          <span className="block text-base font-medium text-[var(--black-900)]">{typeOption.label}</span>
                          <span className="block text-sm text-[var(--gray-700)]">{typeOption.description}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section className="relative">
                <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">Channel</h3>
                <button
                  type="button"
                  onClick={() => setIsChannelMenuOpen((current) => !current)}
                  className={cn(
                    "mt-[18px] flex h-[55px] w-full items-center rounded-lg border-[1.5px] px-4 text-left text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2",
                    validationErrors.channelId ? "border-red-500" : "border-[var(--gray-200)]"
                  )}
                >
                  <span className="flex-1 text-[var(--gray-700)]">
                    {selectedChannel ? selectedChannel.name : "Select a Channel"}
                  </span>
                  <Image src="/images/community/new-post/icon-chevron-down.svg" alt="" width={24} height={24} />
                </button>

                {validationErrors.channelId ? (
                  <p className="mt-2 text-sm text-red-600">{validationErrors.channelId}</p>
                ) : null}

                {isChannelMenuOpen ? (
                  <div className="absolute z-30 mt-2 w-full rounded-lg border border-[var(--gray-200)] bg-[var(--white)] px-3 py-4 shadow-[0_4px_52px_rgba(0,0,0,0.09)]">
                    <div className="space-y-3">
                      {isLoadingChannels ? (
                        <div className="rounded-[10px] border border-[var(--gray-200)] px-4 py-3 text-sm text-[var(--gray-700)]">
                          Loading channels...
                        </div>
                      ) : null}

                      {channelsError ? (
                        <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                          {channelsError}
                        </div>
                      ) : null}

                      {!isLoadingChannels && !channelsError
                        ? channelOptions.map((channel) => (
                            <button
                              key={channel.id}
                              type="button"
                              onClick={() => selectChannel(channel)}
                              className={cn(
                                "flex w-full items-center gap-[14px] rounded-[10px] border p-[13px] text-left shadow-[0_4px_4px_rgba(0,0,0,0.03)] transition-colors",
                                draft.channelId === channel.id
                                  ? "border-[var(--primary)] bg-[var(--primary-50)]"
                                  : "border-[var(--gray-200)] bg-[var(--white)]"
                              )}
                            >
                              <div className="relative h-[58px] w-[58px] overflow-hidden rounded-[7px]">
                                <Image
                                  src={channel.image || "/images/community/new-post/channel-fallback.png"}
                                  alt={channel.name}
                                  fill
                                  sizes="58px"
                                  className="object-cover"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-base font-semibold text-[var(--black-900)]">{channel.name}</p>
                                <div className="mt-1 flex items-center gap-1 text-sm text-[var(--gray-700)]">
                                  <Image
                                    src="/images/community/new-post/icon-members-muted.svg"
                                    alt=""
                                    width={16}
                                    height={16}
                                  />
                                  <span>{channel.membersCount} members</span>
                                </div>
                              </div>
                            </button>
                          ))
                        : null}
                    </div>
                  </div>
                ) : null}
              </section>

              <section className="grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">Track</h3>
                  <div className="mt-[18px] inline-flex rounded-[37px] bg-[var(--sub-bg-container)] p-1">
                    {trackOptions.map((track) => {
                      const isActive = draft.trackSlug === track.slug
                      const iconSrc = track.slug === "design"
                        ? "/images/community/new-post/icon-track-design.svg"
                        : "/images/community/new-post/icon-track-supervision.svg"

                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => updateDraft("trackSlug", track.slug)}
                          className={cn(
                            "flex items-center gap-2 rounded-[31px] px-5 py-3 text-base transition-colors",
                            isActive
                              ? "bg-[var(--white)] text-[var(--black-900)] shadow-[0_4px_4px_rgba(0,0,0,0.03)]"
                              : "text-[var(--sub-text-unselected)] hover:bg-[var(--white)]/60"
                          )}
                        >
                          <Image src={iconSrc} alt="" width={20} height={20} />
                          <span>{trimLabel(track.name, 16)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">Topic</h3>
                  <div className="mt-[18px]">
                    <select
                      value={draft.topicSlug ?? ""}
                      onChange={(event) => updateDraft("topicSlug", event.target.value || null)}
                      className="h-[55px] w-full rounded-lg border-[1.5px] border-[var(--gray-200)] bg-[var(--white)] px-4 text-base text-[var(--gray-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                    >
                      {isLoadingChannelMeta ? <option value="">Loading topics...</option> : null}
                      {!isLoadingChannelMeta && topicOptions.length === 0 ? (
                        <option value="">No topics available</option>
                      ) : null}
                      {!isLoadingChannelMeta
                        ? topicOptions.map((topic) => (
                            <option key={topic.id} value={topic.slug}>
                              {topic.name}
                            </option>
                          ))
                        : null}
                    </select>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">Title</h3>
                <Input
                  value={draft.title}
                  onChange={(event) => updateDraft("title", event.target.value)}
                  className={cn(
                    "mt-[18px] h-[55px] rounded-lg border-[1.5px] px-4 text-base text-[var(--gray-700)] placeholder:text-[color:var(--gray-700)]/70 focus-visible:ring-[var(--primary)]",
                    validationErrors.title ? "border-red-500" : "border-[var(--gray-200)]"
                  )}
                  placeholder="What specific problem are you trying to solve?"
                />
                {validationErrors.title ? <p className="mt-2 text-sm text-red-600">{validationErrors.title}</p> : null}
              </section>

              <section>
                <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">Content</h3>
                <Textarea
                  value={draft.description}
                  onChange={(event) => updateDraft("description", event.target.value)}
                  className={cn(
                    "mt-[18px] min-h-[314px] rounded-lg border-[1.5px] px-4 py-4 text-base leading-6 text-[var(--gray-700)] placeholder:text-[color:var(--gray-700)]/70 focus-visible:ring-[var(--primary)]",
                    validationErrors.description ? "border-red-500" : "border-[var(--gray-200)]"
                  )}
                  placeholder="Provide details, context, code snippets, or any relevant information..."
                />
                {validationErrors.description ? (
                  <p className="mt-2 text-sm text-red-600">{validationErrors.description}</p>
                ) : null}
              </section>

              <section>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">
                    Attachments <span className="text-sm font-normal text-[color:var(--gray-700)]">(optional)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => attachmentsInputRef.current?.click()}
                    className="rounded-lg border border-[var(--gray-200)] bg-[var(--white)] px-4 py-2 text-sm font-medium text-[var(--gray-700)] transition-colors hover:bg-[var(--primary-50)]"
                  >
                    Upload media
                  </button>
                  <input
                    ref={attachmentsInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    multiple
                    onChange={onFilesSelected}
                  />
                </div>

                {draft.attachments.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {draft.attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center justify-between rounded-lg border border-[var(--gray-200)] px-3 py-2 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--black-900)]">{attachment.name}</p>
                          <p className="text-[var(--gray-700)]">{Math.max(1, Math.round(attachment.size / 1024))} KB</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(attachment.id)}
                          className="rounded-md px-2 py-1 text-[var(--primary)] hover:bg-[var(--primary-50)]"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>

              <section>
                <h3 className="font-montserrat text-[18px] leading-7 font-semibold text-[var(--black-900)]">
                  Tags <span className="text-base font-normal text-[color:var(--gray-700)]/70">(up to 5)</span>
                </h3>
                <Input
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={onTagInputKeyDown}
                  onBlur={() => {
                    if (tagInput.trim().length > 0) {
                      addTag(tagInput)
                    }
                  }}
                  className={cn(
                    "mt-[18px] h-[55px] rounded-lg border-[1.5px] border-[var(--gray-200)] px-4 text-base text-[var(--gray-700)] placeholder:text-[color:var(--gray-700)]/70 focus-visible:ring-[var(--primary)]",
                    validationErrors.tags ? "border-red-500" : ""
                  )}
                  placeholder="Type to search tags..."
                />

                {draft.tags.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {draft.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary-100)] px-[10px] py-[10px]"
                      >
                        <span className="text-base font-medium text-[var(--primary)]">#{tag}</span>
                        <button type="button" onClick={() => removeTag(tag)} className="shrink-0">
                          <Image
                            src="/images/community/new-post/icon-tag-remove.svg"
                            alt={`Remove ${tag}`}
                            width={20}
                            height={20}
                          />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}

                {validationErrors.tags ? <p className="mt-2 text-sm text-red-600">{validationErrors.tags}</p> : null}

                <p className="mt-3 text-sm text-[var(--gray-700)]">
                  Popular tags:{" "}
                  {DEFAULT_POPULAR_TAGS.map((tag, index) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => addTag(tag)}
                      className="font-medium text-[var(--gray-700)] hover:text-[var(--primary)]"
                    >
                      {`${index > 0 ? ", " : ""}${tag}`}
                    </button>
                  ))}
                </p>
              </section>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pb-2">
            <button
              type="button"
              onClick={() => handleDialogChange(false)}
              className="h-12 rounded-lg bg-[var(--gray-100)] px-6 text-base font-medium text-[var(--gray-700)] transition-colors hover:bg-[var(--gray-200)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={isSubmitting}
              className="h-12 rounded-lg bg-[var(--secondary)] px-6 text-base font-semibold text-[var(--white)] transition-opacity disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Publishing..." : "Publish Post"}
            </button>
          </div>

          {submitError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p>
          ) : null}
          {submitSuccess ? (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{submitSuccess}</p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
