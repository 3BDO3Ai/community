"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useDeferredValue, useEffect, useMemo, useState, useTransition } from "react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  getCommunityChannelPosts,
  getCommunityChannels,
  getCommunityFeed,
  getCommunityFeaturedChannels,
  resolveCommunityAssetUrl,
  type CommunityChannelPostResponse,
  type CommunityFeedItemResponse,
  type CommunityFeaturedChannelResponse,
} from "@/services/student/community.api"
import type {
  CommunityAuthor,
  CommunityChannel,
  CommunityComment,
  CommunityPost,
  CommunityPostBadge,
  CommunityPostType,
  CommunityScreenData,
  CommunitySortKey,
  CommunityTypeOption,
} from "@/types/Community"

type CommentDraftState = Record<string, string>
type BooleanState = Record<string, boolean>

type CommunityScreenSnapshot = {
  currentUser: CommunityAuthor
  posts: CommunityPost[]
  channels: CommunityChannel[]
  savedAt: number
}

const COMMUNITY_SCREEN_SNAPSHOT_KEY = "community-screen:v1"
const COMMUNITY_SCREEN_SNAPSHOT_MAX_AGE_MS = 10 * 60 * 1000

const DEFAULT_CURRENT_USER: CommunityAuthor = {
  id: "community-user",
  name: "Community Member",
  role: "Learner",
  avatar: "",
  isCurrentUser: true,
}

const DEFAULT_SORT_OPTIONS: CommunityScreenData["sortOptions"] = [
  { key: "recent", label: "Recent" },
  { key: "popular", label: "Popular" },
  { key: "most-helpful", label: "Most Helpful" },
  { key: "unanswered", label: "Unanswered" },
  { key: "answered", label: "Answered" },
]

const DEFAULT_TYPE_OPTIONS: CommunityScreenData["typeOptions"] = [
  { value: "all", label: "All Posts" },
  { value: "question", label: "Question" },
  { value: "discussion", label: "Discussion" },
  { value: "project", label: "Project" },
]

const solvedBadgeConfig: Record<CommunityPostBadge, { label: string; icon: string; textClassName: string }> = {
  solved: {
    label: "Solved",
    icon: "/images/community/icon-solved.svg",
    textClassName: "text-[#00B84C]",
  },
  helpful: {
    label: "helpful",
    icon: "/images/community/icon-helpful.svg",
    textClassName: "text-[#BB4D00]",
  },
}

function formatMembersCount(count: number) {
  return new Intl.NumberFormat("en-US").format(count)
}

function clonePost(post: CommunityPost): CommunityPost {
  return {
    ...post,
    tags: [...post.tags],
    comments: post.comments.map((comment) => ({ ...comment, author: { ...comment.author } })),
    author: { ...post.author },
  }
}

function createCommentId(postId: string) {
  return `${postId}-comment-${Date.now()}`
}

function getInitials(name: string) {
  const tokens = name.trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return "U"
  if (tokens.length === 1) return tokens[0].slice(0, 1).toUpperCase()
  return `${tokens[0].slice(0, 1)}${tokens[tokens.length - 1].slice(0, 1)}`.toUpperCase()
}

function readCommunityScreenSnapshot(): CommunityScreenSnapshot | null {
  if (typeof window === "undefined") return null

  try {
    const raw = window.localStorage.getItem(COMMUNITY_SCREEN_SNAPSHOT_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as CommunityScreenSnapshot
    if (!parsed || typeof parsed !== "object") return null

    if (!Array.isArray(parsed.posts) || !Array.isArray(parsed.channels)) return null
    if (typeof parsed.savedAt !== "number") return null

    const isExpired = Date.now() - parsed.savedAt > COMMUNITY_SCREEN_SNAPSHOT_MAX_AGE_MS
    if (isExpired) {
      window.localStorage.removeItem(COMMUNITY_SCREEN_SNAPSHOT_KEY)
      return null
    }

    return parsed
  } catch {
    return null
  }
}

function writeCommunityScreenSnapshot(snapshot: Omit<CommunityScreenSnapshot, "savedAt">) {
  if (typeof window === "undefined") return

  try {
    window.localStorage.setItem(
      COMMUNITY_SCREEN_SNAPSHOT_KEY,
      JSON.stringify({
        ...snapshot,
        savedAt: Date.now(),
      })
    )
  } catch {
    // Ignore localStorage write failures.
  }
}

function mapPostType(type: string): CommunityPostType {
  if (type === "question" || type === "discussion" || type === "project") {
    return type
  }

  if (type === "showcase") {
    return "project"
  }

  return "discussion"
}

function mapPostStatus(status: string, commentsCount: number): CommunityPost["status"] {
  if (status === "answered" || status === "solved") {
    return "answered"
  }

  return commentsCount > 0 ? "answered" : "unanswered"
}

function mapFeedPost(item: CommunityFeedItemResponse): CommunityPost {
  return {
    id: String(item.id),
    title: item.title,
    excerpt: item.description,
    body: item.description,
    type: mapPostType(item.type),
    status: mapPostStatus(item.status, item.comments_count),
    badges: [],
    channelSlug: item.channel.slug,
    channelName: item.channel.name,
    tags: item.tags,
    author: {
      id: String(item.author.id),
      name: item.author.full_name,
      role: item.author.role || "Community Member",
      avatar: resolveCommunityAssetUrl(item.author.avatar),
    },
    createdAtLabel: item.created_at_diff,
    likes: item.likes_count,
    commentsCount: item.comments_count,
    comments: [],
    isLikedByDefault: item.is_liked_by_user,
  }
}

function mapFeaturedChannel(item: CommunityFeaturedChannelResponse): CommunityChannel {
  return {
    id: String(item.id),
    slug: item.slug,
    name: item.name,
    description: item.description ?? "No description available.",
    image: resolveCommunityAssetUrl(item.icon),
    visualStyle: "icon",
    membersCount: item.members_count,
    membersLabel: `${formatMembersCount(item.members_count)} members`,
    joinedByDefault: item.is_joined,
  }
}

function sortPosts(posts: CommunityPost[], sortKey: CommunitySortKey) {
  const items = [...posts]

  switch (sortKey) {
    case "popular":
      return items.sort((left, right) => right.likes + right.commentsCount - (left.likes + left.commentsCount))
    case "most-helpful":
      return items.sort((left, right) => {
        const helpfulScore = Number(right.badges.includes("helpful")) - Number(left.badges.includes("helpful"))
        if (helpfulScore !== 0) return helpfulScore
        return right.commentsCount - left.commentsCount
      })
    case "unanswered":
      return items
        .filter((post) => post.status === "unanswered")
        .sort((left, right) => right.commentsCount - left.commentsCount)
    case "answered":
      return items
        .filter((post) => post.status === "answered")
        .sort((left, right) => right.likes - left.likes)
    case "recent":
    default:
      return items
  }
}

export default function MainCommunityScreen(data?: Partial<CommunityScreenData>) {
  const pathname = usePathname()
  const router = useRouter()
  const locale = pathname?.split("/").filter(Boolean)[0] ?? "en"
  const allChannelsHref = `/${locale}/community/channels`
  const createPostHref = `/${locale}/community/create-post`
  const source = {
    currentUser: data?.currentUser ?? DEFAULT_CURRENT_USER,
    posts: data?.posts ?? [],
    channels: data?.channels ?? [],
    sortOptions: data?.sortOptions ?? DEFAULT_SORT_OPTIONS,
    typeOptions: data?.typeOptions ?? DEFAULT_TYPE_OPTIONS,
  }
  const localSnapshot = readCommunityScreenSnapshot()

  const [currentUser, setCurrentUser] = useState(localSnapshot?.currentUser ?? source.currentUser)
  const sortOptions = source.sortOptions
  const typeOptions: CommunityTypeOption[] = source.typeOptions

  const [posts, setPosts] = useState<CommunityPost[]>(() => {
    if (source.posts.length > 0) {
      return source.posts.map(clonePost)
    }

    if (localSnapshot?.posts?.length) {
      return localSnapshot.posts.map(clonePost)
    }

    return []
  })
  const [activeSort, setActiveSort] = useState<CommunitySortKey>("recent")
  const [selectedTag, setSelectedTag] = useState<string>("All Tags")
  const [selectedType, setSelectedType] = useState<CommunityPostType | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedPosts, setExpandedPosts] = useState<BooleanState>({})
  const [likedPosts, setLikedPosts] = useState<BooleanState>(() =>
    Object.fromEntries(source.posts.map((post) => [post.id, Boolean(post.isLikedByDefault)]))
  )
  const [channels, setChannels] = useState<CommunityChannel[]>(() => {
    if (source.channels.length > 0) {
      return source.channels
    }

    return localSnapshot?.channels ?? []
  })
  const [joinedChannels, setJoinedChannels] = useState<BooleanState>(() =>
    Object.fromEntries(source.channels.map((channel) => [channel.id, Boolean(channel.joinedByDefault)]))
  )
  const [channelJoinPending, setChannelJoinPending] = useState<BooleanState>({})
  const [commentDrafts, setCommentDrafts] = useState<CommentDraftState>({})
  const [isDataLoading, setIsDataLoading] = useState(
    source.posts.length === 0 && source.channels.length === 0 && !(localSnapshot?.posts?.length && localSnapshot?.channels?.length)
  )
  const [feedError, setFeedError] = useState<string | null>(null)
  const [, startTransition] = useTransition()
  const deferredSearch = useDeferredValue(searchQuery)

  const tagOptions = useMemo(() => {
    const tags = new Set<string>()
    posts.forEach((post) => {
      post.tags.forEach((tag) => tags.add(tag))
    })
    return ["All Tags", ...Array.from(tags)]
  }, [posts])

  useEffect(() => {
    let isMounted = true

    async function loadCommunityFeed() {
      if (source.posts.length > 0 && source.channels.length > 0) {
        setIsDataLoading(false)
        writeCommunityScreenSnapshot({
          currentUser: source.currentUser,
          posts: source.posts,
          channels: source.channels,
        })
        return
      }

      setIsDataLoading(true)
      setFeedError(null)

      try {
        const [feedResult, featuredResult] = await Promise.allSettled([
          getCommunityFeed({ perPage: 10, page: 1 }),
          getCommunityFeaturedChannels(),
        ])

        if (!isMounted) return

        let mappedPosts: CommunityPost[] = []
        if (feedResult.status === "fulfilled") {
          const rawData = (feedResult.value as any)?.data
          const feedItems = Array.isArray(rawData)
            ? rawData
            : Array.isArray(rawData?.data)
              ? rawData.data
              : []
          mappedPosts = feedItems.map(mapFeedPost)
        } else {
          try {
            const channelsResponse = await getCommunityChannels({ perPage: 3, page: 1 })
            const firstChannel = channelsResponse.data[0]

            if (firstChannel) {
              const fallbackPostsResponse = await getCommunityChannelPosts(firstChannel.slug, {
                sort: "recent",
                perPage: 10,
                page: 1,
              })

              mappedPosts = fallbackPostsResponse.data.map((post) =>
                mapChannelPostToCommunityPost(post, {
                  channelSlug: firstChannel.slug,
                  channelName: firstChannel.name,
                })
              )
            }
          } catch {
            mappedPosts = []
          }
        }

        let mappedChannels: CommunityChannel[] = []
        if (featuredResult.status === "fulfilled") {
          mappedChannels = featuredResult.value.map(mapFeaturedChannel)
        }

        setPosts(mappedPosts)
        setChannels(mappedChannels)
        setLikedPosts(
          Object.fromEntries(mappedPosts.map((post) => [post.id, Boolean(post.isLikedByDefault)]))
        )
        setJoinedChannels(
          Object.fromEntries(mappedChannels.map((channel) => [channel.id, Boolean(channel.joinedByDefault)]))
        )

        if (mappedPosts[0]) {
          const nextCurrentUser = {
            ...mappedPosts[0].author,
            isCurrentUser: true,
          }
          setCurrentUser(nextCurrentUser)
          writeCommunityScreenSnapshot({
            currentUser: nextCurrentUser,
            posts: mappedPosts,
            channels: mappedChannels,
          })
        } else {
          writeCommunityScreenSnapshot({
            currentUser: source.currentUser,
            posts: mappedPosts,
            channels: mappedChannels,
          })
        }

        if (feedResult.status === "rejected" && mappedPosts.length === 0) {
          setFeedError("Unable to load community feed right now.")
        } else if (mappedPosts.length === 0) {
          setFeedError("Community feed returned no posts for this account.")
        }
      } catch {
        if (!isMounted) return
        setFeedError("Unable to load community feed right now.")
      } finally {
        if (isMounted) {
          setIsDataLoading(false)
        }
      }
    }

    void loadCommunityFeed()

    return () => {
      isMounted = false
    }
  }, [source.channels.length, source.posts.length])

  const visiblePosts = sortPosts(
    posts.filter((post) => {
      const normalizedSearch = deferredSearch.trim().toLowerCase()
      const matchesSearch =
        normalizedSearch.length === 0 ||
        post.title.toLowerCase().includes(normalizedSearch) ||
        post.excerpt.toLowerCase().includes(normalizedSearch) ||
        post.tags.some((tag) => tag.toLowerCase().includes(normalizedSearch)) ||
        post.channelName.toLowerCase().includes(normalizedSearch)

      const matchesTag = selectedTag === "All Tags" || post.tags.includes(selectedTag)
      const matchesType = selectedType === "all" || post.type === selectedType

      return matchesSearch && matchesTag && matchesType
    }),
    activeSort
  )

  const featuredChannels = channels.slice(0, 3)

  function toggleLike(postId: string) {
    startTransition(() => {
      const isLiked = likedPosts[postId]
      setLikedPosts((current) => ({ ...current, [postId]: !isLiked }))
      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                likes: Math.max(0, post.likes + (isLiked ? -1 : 1)),
              }
            : post
        )
      )
    })
  }

  function toggleComments(postId: string) {
    setExpandedPosts((current) => ({ ...current, [postId]: !current[postId] }))
  }

  function publishComment(postId: string) {
    const draft = commentDrafts[postId]?.trim()
    if (!draft) return

    const newComment: CommunityComment = {
      id: createCommentId(postId),
      author: currentUser,
      content: draft,
      createdAtLabel: "just now",
      likes: 0,
    }

    startTransition(() => {
      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: [...post.comments, newComment],
                commentsCount: post.commentsCount + 1,
                status: "answered",
              }
            : post
        )
      )
      setCommentDrafts((current) => ({ ...current, [postId]: "" }))
      setExpandedPosts((current) => ({ ...current, [postId]: true }))
    })
  }

  function toggleChannelJoin(channelId: string) {
    if (channelJoinPending[channelId]) return
    const wasJoined = Boolean(joinedChannels[channelId])
    const membersDelta = wasJoined ? -1 : 1
    setChannelJoinPending((current) => ({ ...current, [channelId]: true }))
    setJoinedChannels((current) => ({ ...current, [channelId]: !wasJoined }))
    setChannels((current) =>
      current.map((channel) => {
        if (channel.id !== channelId) return channel

        const nextMembersCount = Math.max(0, channel.membersCount + membersDelta)
        return {
          ...channel,
          membersCount: nextMembersCount,
          membersLabel: `${formatMembersCount(nextMembersCount)} members`,
        }
      })
    )
    window.setTimeout(() => {
      setChannelJoinPending((current) => ({ ...current, [channelId]: false }))
    }, 250)
  }

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/community/hero-bg.png"
            alt="Delveng community hero background"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(21,31,88,0.92)_0%,rgba(21,31,88,0.62)_48%,rgba(21,31,88,0.36)_100%)]" />
        </div>

        <div className="relative mx-auto flex min-h-[320px] max-w-[1440px] items-end px-4 pb-14 pt-12 sm:min-h-[413px] sm:px-8 lg:px-12">
          <div className="max-w-[696px]">
            <h1 className="font-montserrat text-3xl font-bold leading-tight text-white sm:text-[36px] sm:leading-[44px]">
              Welcome to Delveng Community
            </h1>

            <form
              className="mt-8 flex flex-col gap-3 sm:flex-row"
              onSubmit={(event) => event.preventDefault()}
            >
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search discussions, questions, projects..."
                aria-label="Search community posts"
                className="h-13 rounded-xl border-[#B1BAC8] bg-white px-4 text-base text-[#4A5568] placeholder:text-[#8795A9] sm:flex-1"
              />
              <button
                type="submit"
                className="flex h-13 items-center justify-center rounded-2xl border-x-[1.5px] border-b-[4.5px] border-t-[0.5px] border-[#C75300] bg-[var(--secondary)] px-6 shadow-[var(--shadow-01)] transition-transform hover:translate-y-[1px]"
                aria-label="Search community"
              >
                <Image
                  src="/images/community/icon-search.svg"
                  alt=""
                  width={24}
                  height={24}
                />
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="bg-[var(--primary-50)] px-4 py-10 sm:px-6 lg:px-[65px] lg:py-[38px]">
        <div className="mx-auto grid max-w-[1440px] gap-6 lg:grid-cols-[minmax(0,1fr)_364px] lg:items-start">
          <div className="space-y-5">
            <div className="rounded-[14px] border border-[var(--gray-100)] bg-white px-5 py-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)] sm:px-8 sm:py-7">
              <div className="overflow-x-auto">
                <div className="flex min-w-max items-center">
                  {sortOptions.map((option) => {
                    const isActive = activeSort === option.key
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => setActiveSort(option.key)}
                        className={`flex h-12 items-center justify-center border-b px-4 text-base whitespace-nowrap transition-colors sm:px-6 ${
                          isActive
                            ? "border-[var(--secondary)] border-b-2 font-semibold text-[var(--secondary)]"
                            : "border-[var(--gray-100)] font-medium text-[#8795A9] hover:text-[#4A5568]"
                        }`}
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Select value={selectedTag} onValueChange={setSelectedTag}>
                  <SelectTrigger className="h-12 rounded-2xl border-transparent bg-[#F5F7FA] px-5 text-base font-medium text-[#4A5568] shadow-none focus-visible:ring-0">
                    <div className="flex items-center gap-3">
                      <Image src="/images/community/icon-filter.svg" alt="" width={16} height={16} />
                      <SelectValue placeholder="Filter by Tags" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="z-[10001] bg-white">
                    {tagOptions.map((tag) => (
                      <SelectItem key={tag} value={tag}>
                        {tag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedType} onValueChange={(value) => setSelectedType(value as CommunityPostType | "all")}>
                  <SelectTrigger className="h-12 rounded-2xl border-transparent bg-[#F5F7FA] px-5 text-base font-medium text-[#4A5568] shadow-none focus-visible:ring-0 sm:max-w-[220px]">
                    <SelectValue placeholder="Post Type" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001] bg-white">
                    {typeOptions.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-5">
              {isDataLoading ? (
                <div className="rounded-[14px] border border-[#D6DAE1] bg-white px-6 py-6 text-sm text-[#4A5568] shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
                  Loading community updates...
                </div>
              ) : null}

              {feedError ? (
                <div className="rounded-[14px] border border-[#F3D3D3] bg-[#FFF5F5] px-6 py-6 text-sm text-[#A11A1A] shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
                  {feedError}
                </div>
              ) : null}

              {visiblePosts.length > 0 ? (
                visiblePosts.map((post) => {
                  const isExpanded = Boolean(expandedPosts[post.id])
                  const isLiked = Boolean(likedPosts[post.id])
                  const postDetailsHref = `/${locale}/community/posts/${encodeURIComponent(post.id)}`
                  const authorProfileHref = `/${locale}/community/member/${encodeURIComponent(post.author.id)}`

                  return (
                    <article
                      key={post.id}
                      className="cursor-pointer rounded-[14px] border border-[#D6DAE1] bg-white px-5 py-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)] sm:px-8"
                      onClick={() => router.push(postDetailsHref)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault()
                          router.push(postDetailsHref)
                        }
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                          {post.badges.map((badge) => {
                            const config = solvedBadgeConfig[badge]
                            return (
                              <span key={badge} className={`inline-flex items-center gap-1 text-base font-medium ${config.textClassName}`}>
                                <Image src={config.icon} alt="" width={24} height={24} />
                                {config.label}
                              </span>
                            )
                          })}

                          <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                            {post.type.charAt(0).toUpperCase() + post.type.slice(1)}
                          </span>
                          <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                            {post.channelName}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              router.push(postDetailsHref)
                            }}
                            className="text-left font-montserrat text-xl font-bold leading-7 text-[#0D0D0D] transition-colors hover:text-[var(--primary)]"
                          >
                            {post.title}
                          </button>
                          <p className="text-base leading-6 text-[#4A5568]">{post.excerpt}</p>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {post.tags.map((tag) => (
                            <span
                              key={`${post.id}-${tag}`}
                              className="rounded bg-[#F5F7FA] px-2 py-1 text-xs text-[#4A5568]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-col gap-4 border-t border-transparent pt-1 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2">
                            <Link
                              href={authorProfileHref}
                              onClick={(event) => event.stopPropagation()}
                              className="inline-flex items-center"
                            >
                              {post.author.avatar ? (
                                <div className="relative h-8 w-8 overflow-hidden rounded-full">
                                  <Image
                                    src={post.author.avatar}
                                    alt={post.author.name}
                                    fill
                                    className="object-cover"
                                    sizes="32px"
                                  />
                                </div>
                              ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8EDF4] text-[11px] font-semibold text-[#4A5568]">
                                  {getInitials(post.author.name)}
                                </div>
                              )}
                            </Link>
                            <div className="flex flex-wrap items-center gap-2 text-base leading-6">
                              <Link
                                href={authorProfileHref}
                                onClick={(event) => event.stopPropagation()}
                                className="font-medium text-[#101828] hover:text-[var(--primary)]"
                              >
                                {post.author.name}
                              </Link>
                              <span className="text-[#4A5568]">•</span>
                              <span className="text-[#4A5568]">{post.author.role}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-sm text-[#4A5568]">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                toggleLike(post.id)
                              }}
                              className={`inline-flex items-center gap-1 transition-colors ${
                                isLiked ? "text-[var(--primary)]" : "hover:text-[var(--primary)]"
                              }`}
                            >
                              <Image src="/images/community/icon-like.svg" alt="" width={16} height={16} />
                              <span>{post.likes}</span>
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                toggleComments(post.id)
                              }}
                              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--primary)]"
                            >
                              <Image src="/images/community/icon-comment.svg" alt="" width={16} height={16} />
                              <span>{post.commentsCount}</span>
                            </button>
                            <span>{post.createdAtLabel}</span>
                          </div>
                        </div>

                        {isExpanded ? (
                          <div
                            className="rounded-2xl border border-[#ECEEF2] bg-[#FAFBFD] p-4 sm:p-5"
                            onClick={(event) => event.stopPropagation()}
                          >
                            <div className="space-y-4">
                              <div className="space-y-3">
                                {post.comments.length > 0 ? (
                                  post.comments.map((comment) => {
                                    const commentAuthorHref = `/${locale}/community/member/${encodeURIComponent(comment.author.id)}`

                                    return (
                                      <div key={comment.id} className="rounded-2xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                                        <div className="flex items-start gap-3">
                                          <Link href={commentAuthorHref} className="inline-flex items-center">
                                            {comment.author.avatar ? (
                                              <div className="relative h-10 w-10 overflow-hidden rounded-full">
                                                <Image
                                                  src={comment.author.avatar}
                                                  alt={comment.author.name}
                                                  fill
                                                  className="object-cover"
                                                  sizes="40px"
                                                />
                                              </div>
                                            ) : (
                                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8EDF4] text-xs font-semibold text-[#4A5568]">
                                                {getInitials(comment.author.name)}
                                              </div>
                                            )}
                                          </Link>
                                          <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <Link href={commentAuthorHref} className="font-montserrat text-sm font-semibold text-[#101828] hover:text-[var(--primary)]">
                                                {comment.author.name}
                                              </Link>
                                              {comment.isAnswer ? (
                                                <span className="rounded-full bg-[#E8FFF1] px-2 py-0.5 text-xs font-semibold text-[#00B84C]">
                                                  Top answer
                                                </span>
                                              ) : null}
                                              <span className="text-xs text-[#8795A9]">{comment.createdAtLabel}</span>
                                            </div>
                                            <p className="mt-2 text-sm leading-6 text-[#4A5568]">{comment.content}</p>
                                            <p className="mt-2 text-xs font-medium text-[#8795A9]">{comment.likes} likes</p>
                                          </div>
                                        </div>
                                      </div>
                                    )
                                  })
                                ) : (
                                  <div className="rounded-2xl bg-white p-4 text-sm text-[#8795A9] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                                    No replies yet. Start the discussion.
                                  </div>
                                )}
                              </div>

                              <div className="rounded-2xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                                <label className="mb-2 block text-sm font-semibold text-[#101828]" htmlFor={`comment-${post.id}`}>
                                  Add a comment
                                </label>
                                <Textarea
                                  id={`comment-${post.id}`}
                                  value={commentDrafts[post.id] ?? ""}
                                  onChange={(event) =>
                                    setCommentDrafts((current) => ({
                                      ...current,
                                      [post.id]: event.target.value,
                                    }))
                                  }
                                  placeholder="Share your input, answer the question, or give feedback..."
                                  className="min-h-28 rounded-2xl border-[#D6DAE1] px-4 py-3 text-sm text-[#4A5568] placeholder:text-[#8795A9]"
                                />
                                <div className="mt-3 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => publishComment(post.id)}
                                    className="rounded-2xl border-x-[1.5px] border-b-[4.5px] border-t-[0.5px] border-[#0037D6] bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_25px_rgba(0,0,0,0.1)] transition-transform hover:translate-y-[1px]"
                                  >
                                    Post Reply
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </article>
                  )
                })
              ) : (
                <div className="rounded-[14px] border border-[#D6DAE1] bg-white px-6 py-14 text-center shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
                  <h2 className="font-montserrat text-xl font-semibold text-[#101828]">No discussions match these filters</h2>
                  <p className="mt-2 text-base text-[#4A5568]">
                    Clear one of the filters or publish a new post to start the conversation.
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-[10px] bg-[#001561] px-4 py-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
              <h2 className="font-montserrat text-xl font-semibold leading-[30px] text-[var(--primary-50)]">
                Ask a technical question or share your work
              </h2>
              <Link
                href={createPostHref}
                className="mt-8 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-x-[1.5px] border-b-[4.5px] border-t-[0.5px] border-[#C75300] bg-[var(--secondary)] px-6 text-base font-semibold text-white shadow-[var(--shadow-01)] transition-transform hover:translate-y-[1px]"
              >
                <Image src="/images/community/icon-plus.svg" alt="" width={20} height={20} />
                <span>New Post</span>
              </Link>
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-montserrat text-lg font-semibold text-[#101828]">Featured Channels</h2>
              </div>

              <div className="space-y-3">
                {featuredChannels.map((channel) => {
                  const isJoined = Boolean(joinedChannels[channel.id])
                  const isJoinPending = Boolean(channelJoinPending[channel.id])
                  const channelHref = `/${locale}/community/channels/${channel.slug}`

                  return (
                    <div
                      key={channel.id}
                      className="relative rounded-[10px] border border-[var(--gray-100)] bg-white p-[9px] shadow-[0_4px_4px_rgba(0,0,0,0.03)]"
                    >
                      <Link
                        href={channelHref}
                        className="absolute inset-0 z-[2] rounded-[10px]"
                        aria-label={`Open ${channel.name} channel`}
                      />
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`relative flex h-[100px] w-[100px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] ${
                            channel.visualStyle === "icon" ? "bg-[var(--primary-100)] p-4" : ""
                          }`}
                        >
                          <Image
                            src={channel.image}
                            alt={channel.name}
                            fill={channel.visualStyle === "cover"}
                            width={channel.visualStyle === "icon" ? 70 : undefined}
                            height={channel.visualStyle === "icon" ? 70 : undefined}
                            className={channel.visualStyle === "cover" ? "object-cover" : "h-auto w-auto object-contain"}
                            sizes={channel.visualStyle === "cover" ? "100px" : undefined}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-montserrat text-base font-semibold text-[#101828]">{channel.name}</h3>
                          <div className="mt-2 flex items-center gap-1 text-sm font-medium text-[#4A5568]">
                            <Image src="/images/community/icon-members.svg" alt="" width={16} height={16} />
                            <span>{channel.membersLabel || `${formatMembersCount(channel.membersCount)} members`}</span>
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm leading-5 text-[#8795A9]">{channel.description}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleChannelJoin(channel.id)}
                          disabled={isJoinPending}
                          className={`relative z-[3] shrink-0 px-1 text-sm font-semibold transition-colors ${
                            isJoined ? "text-[var(--primary)]" : "text-[var(--secondary)]"
                          } ${isJoinPending ? "cursor-not-allowed opacity-60" : ""}`}
                        >
                          {isJoinPending ? "Saving..." : isJoined ? "Joined" : "Join"}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-3 flex justify-end">
                <Link
                  href={allChannelsHref}
                  className="inline-flex items-center gap-2 px-1 py-1 text-base font-semibold text-[var(--secondary)]"
                >
                  <span>Show all channels</span>
                  <Image
                    src="/images/community/icon-arrow-right.svg"
                    alt=""
                    width={22}
                    height={22}
                  />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

function mapChannelPostToCommunityPost(
  item: CommunityChannelPostResponse,
  context: { channelSlug: string; channelName: string }
): CommunityPost {
  return {
    id: String(item.id),
    title: item.title,
    excerpt: item.description,
    body: item.description,
    type: mapPostType(item.type),
    status: mapPostStatus(item.status, item.comments_count),
    badges: [],
    channelSlug: context.channelSlug,
    channelName: context.channelName,
    tags: item.tags,
    author: {
      id: String(item.author.id),
      name: item.author.full_name,
      role: "Community Member",
      avatar: item.author.avatar ? resolveCommunityAssetUrl(item.author.avatar) : "",
    },
    createdAtLabel: item.created_at_diff || item.created_at,
    likes: item.likes_count,
    commentsCount: item.comments_count,
    comments: [],
    isLikedByDefault: item.is_liked_by_user,
  }
}