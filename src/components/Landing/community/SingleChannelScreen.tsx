"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useMemo, useState, useTransition } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  getCommunityChannelActivity,
  getCommunityChannelDetails,
  getCommunityChannelMembers,
  getCommunityChannelPosts,
  getCommunityPostDetails,
  getCommunityTopContributors,
  resolveCommunityAssetUrl,
} from "@/services/student/community.api"
import type { CommunityChannelTabKey } from "@/types/Community"

type BooleanState = Record<string, boolean>
type CommentDraftState = Record<string, string>
type CommentListState = Record<number, ChannelComment[]>
type LoadingState = Record<number, boolean>

type ChannelPost = {
  id: number
  title: string
  excerpt: string
  type: string
  status: string
  tags: string[]
  authorId: number
  authorName: string
  authorAvatar?: string | null
  likes: number
  commentsCount: number
  isLiked: boolean
  createdAtLabel: string
}

type ChannelMember = {
  id: number
  name: string
  role: string
  avatar: string
}

type ChannelComment = {
  id: number
  authorId: number | string
  authorName: string
  authorAvatar?: string | null
  content: string
  createdAtLabel: string
}

type ChannelHeaderData = {
  name: string
  description: string
  image: string
  membersCount: number
  postsCount: number
  questionsCount: number
  discussionsCount: number
  showcasesCount: number
}

type ChannelActivity = {
  totalPosts: number
  questions: number
  discussions: number
  showcases: number
  totalMembers: number
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value)
}

function createCommentId(postId: number) {
  return Date.now() + postId
}

function getInitials(name: string) {
  const tokens = name.trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return "U"
  if (tokens.length === 1) return tokens[0].slice(0, 1).toUpperCase()
  return `${tokens[0].slice(0, 1)}${tokens[tokens.length - 1].slice(0, 1)}`.toUpperCase()
}

const tabLabels: Array<{ key: CommunityChannelTabKey; label: string }> = [
  { key: "posts", label: "Posts" },
  { key: "members", label: "Members" },
  { key: "about", label: "About" },
]

export default function SingleChannelScreen({ channelSlug }: { channelSlug: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const locale = pathname?.split("/").filter(Boolean)[0] ?? "en"
  const allChannelsHref = `/${locale}/community/channels`

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<CommunityChannelTabKey>("posts")
  const [joined, setJoined] = useState(false)
  const [memberQuery, setMemberQuery] = useState("")
  const [headerData, setHeaderData] = useState<ChannelHeaderData | null>(null)
  const [tracks, setTracks] = useState<string[]>([])
  const [topics, setTopics] = useState<string[]>([])
  const [activity, setActivity] = useState<ChannelActivity | null>(null)
  const [members, setMembers] = useState<ChannelMember[]>([])
  const [contributors, setContributors] = useState<ChannelMember[]>([])
  const [posts, setPosts] = useState<ChannelPost[]>([])
  const [likedPosts, setLikedPosts] = useState<BooleanState>({})
  const [expandedPosts, setExpandedPosts] = useState<BooleanState>({})
  const [postComments, setPostComments] = useState<CommentListState>({})
  const [commentsLoading, setCommentsLoading] = useState<LoadingState>({})
  const [commentDrafts, setCommentDrafts] = useState<CommentDraftState>({})
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    let isMounted = true

    async function fetchChannelData() {
      setIsLoading(true)
      setError(null)

      try {
        const [details, postsResponse, membersResponse, topContributors, activityResponse] =
          await Promise.all([
            getCommunityChannelDetails(channelSlug),
            getCommunityChannelPosts(channelSlug, { sort: "recent", perPage: 15, page: 1 }),
            getCommunityChannelMembers(channelSlug, { sort: "recent_joins", perPage: 20, page: 1 }),
            getCommunityTopContributors(channelSlug),
            getCommunityChannelActivity(channelSlug),
          ])

        if (!isMounted) return

        setHeaderData({
          name: details.name,
          description: details.description ?? "",
          image: resolveCommunityAssetUrl(details.icon),
          membersCount: details.members_count,
          postsCount: details.posts_count,
          questionsCount: details.questions_count,
          discussionsCount: details.discussions_count,
          showcasesCount: details.showcases_count,
        })

        setJoined(details.is_joined)
        setTracks(details.tracks.map((track) => track.name))
        setTopics(details.topics.map((topic) => topic.name))
        setActivity({
          totalPosts: activityResponse.total_posts,
          questions: activityResponse.questions,
          discussions: activityResponse.discussions,
          showcases: activityResponse.showcases,
          totalMembers: activityResponse.total_members,
        })

        const mappedPosts: ChannelPost[] = postsResponse.data.map((post) => ({
          id: post.id,
          title: post.title,
          excerpt: post.description,
          type: post.type,
          status: post.status,
          tags: post.tags ?? [],
          authorId: post.author.id,
          authorName: post.author.full_name,
          authorAvatar: post.author.avatar ? resolveCommunityAssetUrl(post.author.avatar) : null,
          likes: post.likes_count,
          commentsCount: post.comments_count,
          isLiked: post.is_liked_by_user,
          createdAtLabel: post.created_at_diff || post.created_at,
        }))

        setPosts(mappedPosts)
        setLikedPosts(Object.fromEntries(mappedPosts.map((post) => [post.id, post.isLiked])))

        setMembers(
          membersResponse.data.map((member) => ({
            id: member.id,
            name: member.full_name,
            role: member.role,
            avatar: resolveCommunityAssetUrl(member.avatar),
          }))
        )

        setContributors(
          topContributors.map((contributor) => ({
            id: contributor.id,
            name: contributor.full_name,
            role: `Rank #${contributor.rank} • ${contributor.posts_count} posts`,
            avatar: resolveCommunityAssetUrl(contributor.avatar),
          }))
        )
      } catch (requestError) {
        if (!isMounted) return
        setError("Unable to load this channel right now.")
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void fetchChannelData()

    return () => {
      isMounted = false
    }
  }, [channelSlug])

  const visibleMembers = useMemo(() => {
    const normalized = memberQuery.trim().toLowerCase()
    if (!normalized) return members

    return members.filter((member) => {
      return (
        member.name.toLowerCase().includes(normalized) ||
        member.role.toLowerCase().includes(normalized)
      )
    })
  }, [members, memberQuery])

  function toggleLike(postId: number) {
    startTransition(() => {
      const wasLiked = likedPosts[postId]
      setLikedPosts((current) => ({ ...current, [postId]: !wasLiked }))
      setPosts((current) =>
        current.map((post) => {
          if (post.id !== postId) return post

          return {
            ...post,
            likes: Math.max(0, post.likes + (wasLiked ? -1 : 1)),
          }
        })
      )
    })
  }

  async function toggleComments(postId: number) {
    const willOpen = !expandedPosts[postId]
    setExpandedPosts((current) => ({ ...current, [postId]: willOpen }))

    if (!willOpen || postComments[postId] || commentsLoading[postId]) {
      return
    }

    setCommentsLoading((current) => ({ ...current, [postId]: true }))
    try {
      const details = await getCommunityPostDetails(postId)
      const mappedComments: ChannelComment[] = details.comments.map((comment) => ({
        id: comment.id,
        authorId: comment.user.id,
        authorName: comment.user.full_name,
        authorAvatar: comment.user.avatar ? resolveCommunityAssetUrl(comment.user.avatar) : null,
        content: comment.description,
        createdAtLabel: comment.created_at,
      }))

      setPostComments((current) => ({ ...current, [postId]: mappedComments }))
    } finally {
      setCommentsLoading((current) => ({ ...current, [postId]: false }))
    }
  }

  function publishComment(postId: number) {
    const content = commentDrafts[postId]?.trim()
    if (!content) return

    const newComment: ChannelComment = {
      id: createCommentId(postId),
      authorId: "self",
      authorName: "Community Member",
      authorAvatar: null,
      content,
      createdAtLabel: "just now",
    }

    startTransition(() => {
      setPosts((current) =>
        current.map((post) => {
          if (post.id !== postId) return post

          return {
            ...post,
            commentsCount: post.commentsCount + 1,
          }
        })
      )
      setPostComments((current) => ({
        ...current,
        [postId]: [...(current[postId] ?? []), newComment],
      }))
      setCommentDrafts((current) => ({ ...current, [postId]: "" }))
      setExpandedPosts((current) => ({ ...current, [postId]: true }))
    })
  }

  if (isLoading) {
    return (
      <section className="bg-white px-4 py-12 sm:px-6 lg:px-[65px]">
        <div className="mx-auto max-w-[1440px] rounded-xl border border-[#D6DAE1] bg-white p-6 text-[#4A5568]">
          Loading channel details...
        </div>
      </section>
    )
  }

  if (error || !headerData) {
    return (
      <section className="bg-white px-4 py-12 sm:px-6 lg:px-[65px]">
        <div className="mx-auto max-w-[1440px] rounded-xl border border-[#F3D3D3] bg-[#FFF5F5] p-6 text-[#A11A1A]">
          {error ?? "Unable to load this channel right now."}
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="bg-white px-4 py-8 sm:px-6 lg:px-[65px]">
        <div className="mx-auto max-w-[1440px]">
          <div className="px-3">
            <div className="inline-flex items-center gap-1 rounded text-base text-[#999999]">
              <Link href={allChannelsHref} className="hover:text-[#4A5568]">
                All Channels
              </Link>
              <Image src="/images/community/icon-chevron-right.svg" alt="" width={16} height={16} />
              <span className="font-medium text-[var(--primary)]">{headerData.name}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="flex gap-6">
              <div
                className="relative flex h-[124px] w-[124px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--primary-50)] p-5"
              >
                <Image
                  src={headerData.image}
                  alt={headerData.name}
                  fill
                  className="object-contain"
                />
              </div>

              <div>
                <h1 className="font-montserrat text-[42px] font-semibold leading-tight text-[#050C0D] sm:text-[48px]">
                  {headerData.name}
                </h1>
                <p className="mt-2 text-lg text-[#4A5568]">{headerData.description}</p>
                <div className="mt-4 flex items-center gap-8 text-lg">
                  <div className="inline-flex items-center gap-2 text-[#4A5568]">
                    <Image src="/images/community/icon-members.svg" alt="" width={20} height={20} />
                    <span className="font-medium text-[#050C0D]">{formatCount(headerData.membersCount)}</span>
                    <span className="text-[#8795A9]">Members</span>
                  </div>
                  <div className="inline-flex items-center gap-2 text-[#4A5568]">
                    <Image src="/images/community/icon-comment.svg" alt="" width={20} height={20} />
                    <span className="font-medium text-[#050C0D]">{formatCount(headerData.postsCount)}</span>
                    <span className="text-[#8795A9]">Posts</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setJoined((current) => !current)}
              className={`h-12 w-[192px] rounded-[10px] text-base font-medium ${
                joined
                  ? "bg-[#F5F7FA] text-[#8795A9]"
                  : "bg-[var(--primary)] text-white"
              }`}
            >
              {joined ? "Joined" : "Join"}
            </button>
          </div>

          <div className="mt-8 flex border-b border-[#ECEEF2]">
            {tabLabels.map((tab) => {
              const isActive = activeTab === tab.key
              const countLabel =
                tab.key === "posts"
                  ? ` (${posts.length})`
                  : tab.key === "members"
                    ? ` (${formatCount(headerData.membersCount)})`
                    : ""

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`h-12 px-8 text-base ${
                    isActive
                      ? "border-b-2 border-[var(--secondary)] font-semibold text-[var(--secondary)]"
                      : "font-medium text-[#8795A9]"
                  }`}
                >
                  {tab.label}
                  {countLabel}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--primary-50)] px-4 py-10 sm:px-6 lg:px-[65px]">
        <div className="mx-auto max-w-[1440px]">
          {activeTab === "posts" ? (
            <div className="space-y-6">
              <div className="rounded-[14px] border border-[#D6DAE1] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
                <div className="space-y-6">
                  <div>
                    <p className="text-base font-medium text-[#0D0D0D]">Track:</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {tracks.map((track) => (
                        <span key={track} className="rounded-[32px] bg-[#F5F7FA] px-5 py-2 text-base font-medium text-[#4A5568]">
                          {track}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-base font-medium text-[#0D0D0D]">Topic:</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {topics.map((topic, index) => (
                        <button
                          key={topic}
                          type="button"
                          className={`rounded-[32px] px-6 py-2 text-base ${
                            index === 0
                              ? "bg-[var(--primary)] font-semibold text-white"
                              : "bg-[#F5F7FA] font-medium text-[#4A5568]"
                          }`}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                {posts.map((post) => {
                  const isLiked = Boolean(likedPosts[post.id])
                  const isExpanded = Boolean(expandedPosts[post.id])
                  const postDetailsHref = `/${locale}/community/posts/${post.id}`
                  const authorProfileHref = `/${locale}/community/member/${encodeURIComponent(String(post.authorId))}`

                  return (
                    <article
                      key={post.id}
                      className="cursor-pointer rounded-[14px] border border-[#D6DAE1] bg-white px-8 py-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)]"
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
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded bg-[var(--primary-100)] px-2 py-0.5 text-sm font-medium text-[var(--primary)]">
                          {post.type}
                        </span>
                        {post.tags.slice(0, 2).map((tag) => (
                          <span key={`${post.id}-${tag}`} className="rounded bg-[var(--primary-100)] px-2 py-0.5 text-sm font-medium text-[var(--primary)]">{tag}</span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          router.push(postDetailsHref)
                        }}
                        className="mt-4 text-left font-montserrat text-[28px] font-semibold leading-9 text-[#0D0D0D]"
                      >
                        {post.title}
                      </button>
                      <p className="mt-2 text-base leading-7 text-[#4A5568]">{post.excerpt}</p>

                      <div className="mt-4 flex flex-wrap gap-1">
                        {post.tags.map((tag) => (
                          <span key={`${post.id}-hash-${tag}`} className="rounded bg-[#F5F7FA] px-2 py-1 text-xs text-[#4A5568]">#{tag}</span>
                        ))}
                      </div>

                      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                          <Link
                            href={authorProfileHref}
                            onClick={(event) => event.stopPropagation()}
                            className="inline-flex items-center"
                          >
                            {post.authorAvatar ? (
                              <div className="relative h-8 w-8 overflow-hidden rounded-full">
                                <Image src={post.authorAvatar} alt={post.authorName} fill className="object-cover" sizes="32px" />
                              </div>
                            ) : (
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8EDF4] text-[11px] font-semibold text-[#4A5568]">
                                {getInitials(post.authorName)}
                              </div>
                            )}
                          </Link>
                          <Link
                            href={authorProfileHref}
                            onClick={(event) => event.stopPropagation()}
                            className="font-medium text-[#101828] hover:text-[var(--primary)]"
                          >
                            {post.authorName}
                          </Link>
                          <span className="text-[#4A5568]">•</span>
                          <span className="text-[#4A5568]">Community Member</span>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-[#4A5568]">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              toggleLike(post.id)
                            }}
                            className="inline-flex items-center gap-1"
                          >
                            <Image src="/images/community/icon-like.svg" alt="" width={16} height={16} />
                            <span className={isLiked ? "text-[var(--primary)]" : ""}>{post.likes}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              void toggleComments(post.id)
                            }}
                            className="inline-flex items-center gap-1"
                          >
                            <Image src="/images/community/icon-comment.svg" alt="" width={16} height={16} />
                            <span>{post.commentsCount}</span>
                          </button>
                          <span>{post.createdAtLabel}</span>
                        </div>
                      </div>

                      {isExpanded ? (
                        <div
                          className="mt-6 space-y-4 rounded-2xl border border-[#ECEEF2] bg-[#FAFBFD] p-5"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {commentsLoading[post.id] ? (
                            <div className="rounded-2xl bg-white p-4 text-sm text-[#8795A9] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                              Loading comments...
                            </div>
                          ) : null}

                          {(postComments[post.id] ?? []).map((comment) => (
                            <div key={comment.id} className="rounded-2xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                              <div className="flex items-start gap-3">
                                <Link href={`/${locale}/community/member/${encodeURIComponent(String(comment.authorId))}`} className="inline-flex items-center">
                                  {comment.authorAvatar ? (
                                    <div className="relative h-10 w-10 overflow-hidden rounded-full">
                                      <Image src={comment.authorAvatar} alt={comment.authorName} fill className="object-cover" sizes="40px" />
                                    </div>
                                  ) : (
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8EDF4] text-xs font-semibold text-[#4A5568]">
                                      {getInitials(comment.authorName)}
                                    </div>
                                  )}
                                </Link>
                                <div>
                                  <Link
                                    href={`/${locale}/community/member/${encodeURIComponent(String(comment.authorId))}`}
                                    className="text-sm font-semibold text-[#101828] hover:text-[var(--primary)]"
                                  >
                                    {comment.authorName}
                                  </Link>
                                  <p className="mt-1 text-sm text-[#4A5568]">{comment.content}</p>
                                  <p className="mt-1 text-xs text-[#8795A9]">{comment.createdAtLabel}</p>
                                </div>
                              </div>
                            </div>
                          ))}

                          <div className="rounded-2xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                            <label className="mb-2 block text-sm font-semibold text-[#101828]" htmlFor={`comment-${post.id}`}>Add a comment</label>
                            <Textarea
                              id={`comment-${post.id}`}
                              value={commentDrafts[post.id] ?? ""}
                              onChange={(event) =>
                                setCommentDrafts((current) => ({
                                  ...current,
                                  [post.id]: event.target.value,
                                }))
                              }
                              placeholder="Share your input..."
                              className="min-h-24 rounded-xl border-[#D6DAE1]"
                            />
                            <div className="mt-3 flex justify-end">
                              <button
                                type="button"
                                onClick={() => publishComment(post.id)}
                                disabled={isPending}
                                className="rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white"
                              >
                                {isPending ? "Posting..." : "Post Reply"}
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  )
                })}
              </div>
            </div>
          ) : null}

          {activeTab === "members" ? (
            <div className="space-y-6">
              <div className="rounded-[12px] border border-[#D1D5DC] bg-white p-3">
                <Input
                  value={memberQuery}
                  onChange={(event) => setMemberQuery(event.target.value)}
                  placeholder="Search for a Member"
                  className="h-12 border-0 px-3 text-base text-[#4A5568] placeholder:text-[#8795A9]"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visibleMembers.map((member) => (
                  <article key={member.id} className="rounded-[10px] border border-[#D6DAE1] bg-white px-4 py-4">
                    <div className="flex items-start gap-3">
                      <Link href={`/${locale}/community/member/${encodeURIComponent(String(member.id))}`} className="inline-flex items-center">
                        <div className="relative h-12 w-12 overflow-hidden rounded-full">
                          <Image src={member.avatar} alt={member.name} fill className="object-cover" sizes="48px" />
                        </div>
                      </Link>
                      <div>
                        <Link
                          href={`/${locale}/community/member/${encodeURIComponent(String(member.id))}`}
                          className="text-xl font-medium text-[#0D0D0D] hover:text-[var(--primary)]"
                        >
                          {member.name}
                        </Link>
                        <p className="text-sm text-[#4A5568]">{member.role}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === "about" ? (
            <div className="max-w-[768px] space-y-6">
              <article className="rounded-[14px] border border-[#D6DAE1] bg-white p-8">
                <h2 className="font-montserrat text-2xl font-semibold text-[#050C0D]">About This Channel</h2>
                <p className="mt-4 text-base text-[#4A5568]">{headerData.description}</p>

                <div className="mt-6">
                  <h3 className="text-base font-semibold text-[#050C0D]">Channel Activity</h3>
                  <ul className="mt-2 space-y-1 text-base text-[#4A5568]">
                    <li className="pl-4">Total posts: {formatCount(activity?.totalPosts ?? headerData.postsCount)}</li>
                    <li className="pl-4">Questions: {formatCount(activity?.questions ?? headerData.questionsCount)}</li>
                    <li className="pl-4">Discussions: {formatCount(activity?.discussions ?? headerData.discussionsCount)}</li>
                    <li className="pl-4">Showcases: {formatCount(activity?.showcases ?? headerData.showcasesCount)}</li>
                  </ul>
                </div>

                <div className="mt-6">
                  <h3 className="text-base font-semibold text-[#050C0D]">Membership</h3>
                  <ul className="mt-2 space-y-1 text-base text-[#4A5568]">
                    <li className="pl-4">Total members: {formatCount(activity?.totalMembers ?? headerData.membersCount)}</li>
                    <li className="pl-4">Track count: {tracks.length}</li>
                    <li className="pl-4">Topic count: {topics.length}</li>
                  </ul>
                </div>
              </article>

              <article className="rounded-[14px] border border-[#D6DAE1] bg-white p-8">
                <h2 className="font-montserrat text-2xl font-semibold text-[#050C0D]">Top Contributors</h2>
                <div className="mt-4 space-y-3">
                  {contributors.map((moderator) => (
                    <div key={moderator.id} className="rounded-[10px] border border-[#D6DAE1] px-4 py-3">
                      <div className="flex items-start gap-3">
                        <Link href={`/${locale}/community/member/${encodeURIComponent(String(moderator.id))}`} className="inline-flex items-center">
                          <div className="relative h-12 w-12 overflow-hidden rounded-full">
                            <Image src={moderator.avatar} alt={moderator.name} fill className="object-cover" sizes="48px" />
                          </div>
                        </Link>
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/${locale}/community/member/${encodeURIComponent(String(moderator.id))}`}
                              className="text-xl font-medium text-[#0D0D0D] hover:text-[var(--primary)]"
                            >
                              {moderator.name}
                            </Link>
                            <span className="rounded bg-[var(--primary-100)] px-2 py-0.5 text-xs font-medium text-[var(--primary)]">Contributor</span>
                          </div>
                          <p className="text-sm text-[#4A5568]">{moderator.role}</p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {contributors.length === 0 ? (
                    <div className="rounded-[10px] border border-[#D6DAE1] px-4 py-3 text-sm text-[#4A5568]">
                      No contributors available yet.
                    </div>
                  ) : null}
                </div>
              </article>
            </div>
          ) : null}
        </div>
      </section>
    </>
  )
}
