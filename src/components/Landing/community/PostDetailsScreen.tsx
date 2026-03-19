"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState, useTransition } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  addCommunityComment,
  deleteCommunityComment,
  getCommunityCurrentUser,
  markCommunityCommentAsSolution,
  reportCommunityPost,
  resolveCommunityAssetUrl,
  toggleCommunityCommentLike,
  toggleCommunityPostBookmark,
  toggleCommunityPostLike,
  updateCommunityComment,
} from "@/services/student/community.api"
import type {
  CommunityPostDetailsComment,
  CommunityPostDetailsPageData,
} from "@/types/CommunityPostDetails"

type PostDetailsScreenProps = {
  locale: string
  data: CommunityPostDetailsPageData
  isAuthenticated: boolean
  authToken?: string | null
}

type LocalComment = CommunityPostDetailsComment
type EditingCommentState = {
  id: number | string
  originalText: string
}

type ReportReason = "spam" | "misleading" | "harassment" | "other"

const VERIFIED_ICON_SRC = "/images/community/post-details/icon-verified.svg"
const LIKE_ICON_SRC = "/images/community/post-details/icon-like-detail.svg"
const COMMENT_ICON_SRC = "/images/community/post-details/icon-comment-detail.svg"
const SHARE_ICON_SRC = "/images/community/post-details/icon-share.svg"
const CHEVRON_ICON_SRC = "/images/community/post-details/icon-chevron-right-detail.svg"

function toSentenceCase(value: string) {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function getInitials(name: string) {
  const tokens = name.trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return "U"
  if (tokens.length === 1) return tokens[0].slice(0, 1).toUpperCase()
  return `${tokens[0].slice(0, 1)}${tokens[tokens.length - 1].slice(0, 1)}`.toUpperCase()
}

function UserAvatar({ src, name, size }: { src?: string | null; name: string; size: number }) {
  if (src) {
    return (
      <div className="relative overflow-hidden rounded-full" style={{ width: size, height: size }}>
        <Image
          src={src}
          alt={name}
          fill
          sizes={`${size}px`}
          className="object-cover"
        />
      </div>
    )
  }

  return (
    <div
      className="flex items-center justify-center rounded-full bg-[#E8EDF4] font-semibold text-[#4A5568]"
      style={{ width: size, height: size, fontSize: size <= 40 ? 12 : 14 }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  )
}

export default function PostDetailsScreen({ locale, data, isAuthenticated, authToken }: PostDetailsScreenProps) {
  const [isLiked, setIsLiked] = useState(Boolean(data.post.isLikedByUser))
  const [likesCount, setLikesCount] = useState(data.post.likesCount)
  const [isBookmarked, setIsBookmarked] = useState(Boolean(data.post.isBookmarked))
  const [comments, setComments] = useState<LocalComment[]>(data.post.comments)
  const [commentDraft, setCommentDraft] = useState("")
  const [isShared, setIsShared] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [editingComment, setEditingComment] = useState<EditingCommentState | null>(null)
  const [editingCommentDraft, setEditingCommentDraft] = useState("")
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)
  const [reportReason, setReportReason] = useState<ReportReason>("spam")
  const [reportDescription, setReportDescription] = useState("")
  const [isReporting, setIsReporting] = useState(false)
  const [currentUser, setCurrentUser] = useState({
    id: "current-user",
    fullName: "Community Member",
    role: "Engineering Student",
    avatar: "",
  })
  const [isSubmitting, startTransition] = useTransition()

  const commentsCount = comments.length
  const postDetailsUrl = `/${locale}/community/posts/${encodeURIComponent(String(data.post.id))}`
  const channelUrl = `/${locale}/community/channels/${encodeURIComponent(data.post.channel.slug)}`
  const postAuthorProfileUrl = `/${locale}/community/member/${encodeURIComponent(String(data.post.author.id))}`
  const isLoggedIn = isAuthenticated
  const isPostCreator = isLoggedIn && String(currentUser.id) === String(data.post.author.id)

  const resolvedRelatedPosts = useMemo(() => {
    return data.relatedPosts.slice(0, 4)
  }, [data.relatedPosts])

  useEffect(() => {
    let isMounted = true

    async function loadCurrentUser() {
      if (!isAuthenticated) return

      try {
        const profile = await getCommunityCurrentUser(authToken ?? undefined)
        if (!isMounted || !profile) return

        setCurrentUser({
          id: String(profile.id),
          fullName: profile.full_name || "Community Member",
          role: profile.role_name || profile.role?.caption || profile.role?.name || "Community Member",
          avatar: profile.avatar ? resolveCommunityAssetUrl(profile.avatar) : "",
        })
      } catch {
        if (!isMounted) return
        setCurrentUser((prev) => ({ ...prev, avatar: "" }))
      }
    }

    void loadCurrentUser()

    return () => {
      isMounted = false
    }
  }, [isAuthenticated, authToken])

  function setTimedFeedback(message: string) {
    setFeedback(message)
    window.setTimeout(() => setFeedback(null), 2400)
  }

  async function togglePostLike() {
    try {
      const response = await toggleCommunityPostLike(data.post.id)
      setIsLiked(Boolean(response.is_liked))
      setLikesCount(Number(response.likes_count) || 0)
    } catch {
      setTimedFeedback("Failed to toggle like")
    }
  }

  async function handleToggleBookmark() {
    try {
      const response = await toggleCommunityPostBookmark(data.post.id)
      setIsBookmarked(Boolean(response.is_bookmarked))
      setTimedFeedback(response.is_bookmarked ? "Bookmarked" : "Bookmark removed")
    } catch {
      setTimedFeedback("Failed to toggle bookmark")
    }
  }

  function openReportDialog() {
    if (!isAuthenticated) {
      setTimedFeedback("Please log in first")
      return
    }

    setIsReportDialogOpen(true)
  }

  async function submitReportPost() {
    if (!isAuthenticated) {
      setTimedFeedback("Please log in first")
      return
    }

    const nextDescription = reportDescription.trim()
    if (nextDescription.length < 10) {
      setTimedFeedback("Please provide a short description")
      return
    }

    setIsReporting(true)

    try {
      await reportCommunityPost(data.post.id, {
        reason: reportReason,
        description: nextDescription,
      }, authToken ?? undefined)
      setIsReportDialogOpen(false)
      setReportReason("spam")
      setReportDescription("")
      setTimedFeedback("Post reported")
    } catch (error) {
      const maybeResponse =
        typeof error === "object" && error !== null
          ? (error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }).response
          : undefined

      const responseMessage = maybeResponse?.data?.message
      const errorMap = maybeResponse?.data?.errors
      const firstMappedError = errorMap
        ? Object.values(errorMap)
            .flat()
            .find((item) => typeof item === "string" && item.trim().length > 0)
        : null

      const normalizedErrorText = (responseMessage || firstMappedError || "").toLowerCase()
      const backendTimestampIssue = normalizedErrorText.includes("field 'created_at' doesn't have a default value")
      if (backendTimestampIssue) {
        setTimedFeedback("Reporting is temporarily unavailable due to a backend database issue. Please try again later.")
        return
      }

      setTimedFeedback(responseMessage || firstMappedError || "Failed to report post")
    } finally {
      setIsReporting(false)
    }
  }

  async function toggleCommentLike(commentId: number | string) {
    try {
      const response = await toggleCommunityCommentLike(commentId)
      setComments((current) =>
        current.map((comment) =>
          String(comment.id) === String(commentId)
            ? {
                ...comment,
                isLikedByUser: Boolean(response.is_liked),
                likesCount: Number(response.likes_count) || 0,
              }
            : comment
        )
      )
    } catch {
      setTimedFeedback("Failed to toggle comment like")
    }
  }

  function openUpdateCommentDialog(commentId: number | string, initialText: string) {
    setEditingComment({
      id: commentId,
      originalText: initialText,
    })
    setEditingCommentDraft(initialText)
  }

  async function submitUpdatedComment() {
    if (!editingComment) return

    if (!isLoggedIn) {
      setTimedFeedback("Please log in first")
      return
    }

    const targetComment = comments.find((comment) => String(comment.id) === String(editingComment.id))
    const isCommentCreator =
      targetComment && String(targetComment.author.id) === String(currentUser.id)
    if (!isCommentCreator) {
      setTimedFeedback("Only the comment creator can update this comment")
      setEditingComment(null)
      return
    }

    const nextText = editingCommentDraft.trim()
    if (!nextText || nextText === editingComment.originalText.trim()) {
      setEditingComment(null)
      return
    }

    try {
      await updateCommunityComment(editingComment.id, { description: nextText })
      setComments((current) =>
        current.map((comment) =>
          String(comment.id) === String(editingComment.id)
            ? {
                ...comment,
                description: nextText,
              }
            : comment
        )
      )
      setEditingComment(null)
      setTimedFeedback("Comment updated")
    } catch {
      setTimedFeedback("Failed to update comment")
    }
  }

  async function handleDeleteComment(commentId: number | string) {
    if (!isLoggedIn) {
      setTimedFeedback("Please log in first")
      return
    }

    const targetComment = comments.find((comment) => String(comment.id) === String(commentId))
    const isCommentCreator =
      targetComment && String(targetComment.author.id) === String(currentUser.id)
    if (!isCommentCreator) {
      setTimedFeedback("Only the comment creator can delete this comment")
      return
    }

    const confirmed = window.confirm("Delete this comment?")
    if (!confirmed) return

    try {
      await deleteCommunityComment(commentId)
      setComments((current) => current.filter((comment) => String(comment.id) !== String(commentId)))
      setTimedFeedback("Comment deleted")
    } catch {
      setTimedFeedback("Failed to delete comment")
    }
  }

  async function handleMarkAsSolution(commentId: number | string) {
    if (!isLoggedIn) {
      setTimedFeedback("Please log in first")
      return
    }

    if (!isPostCreator) {
      setTimedFeedback("Only the post creator can mark a solution")
      return
    }

    try {
      await markCommunityCommentAsSolution(commentId)
      setComments((current) =>
        current.map((comment) => ({
          ...comment,
          isVerifiedAnswer: String(comment.id) === String(commentId),
        }))
      )
      setTimedFeedback("Marked as solution")
    } catch {
      setTimedFeedback("Failed to mark as solution")
    }
  }

  async function handleShare() {
    if (typeof window === "undefined") return

    const targetUrl = `${window.location.origin}${postDetailsUrl}`

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(targetUrl)
      }
      setIsShared(true)
      window.setTimeout(() => setIsShared(false), 1600)
    } catch {
      setIsShared(false)
    }
  }

  function submitReply() {
    const nextReply = commentDraft.trim()
    if (!nextReply) return

    startTransition(async () => {
      try {
        const response = await addCommunityComment(data.post.id, {
          description: nextReply,
          parent_id: null,
          attach: null,
        })

        const createdComment: LocalComment = {
          id: response.data.id,
          description: response.data.description,
          likesCount: 0,
          isLikedByUser: false,
          isVerifiedAnswer: false,
          createdAt: response.data.created_at,
          attach: null,
          author: {
            id: response.data.user.id,
            fullName: response.data.user.full_name,
            role: currentUser.role,
            avatar: resolveCommunityAssetUrl(response.data.user.avatar) || currentUser.avatar,
          },
        }

        setComments((current) => [...current, createdComment])
        setCommentDraft("")
        setTimedFeedback("Comment posted")
      } catch {
        setTimedFeedback("Failed to post comment")
      }
    })
  }

  return (
    <section className="bg-[var(--primary-50)] px-4 py-10 sm:px-6 lg:px-[65px]">
      <div className="mx-auto grid max-w-[1440px] gap-6 lg:grid-cols-[minmax(0,1fr)_364px] lg:items-start">
        <div className="space-y-6">
          <div className="inline-flex flex-wrap items-center gap-1 px-3 text-sm text-[#999999] sm:text-base">
            <Link href={`/${locale}/community`} className="transition-colors hover:text-[var(--gray-700)]">
              Community
            </Link>
            <Image src={CHEVRON_ICON_SRC} alt="" width={16} height={16} />
            <Link href={channelUrl} className="transition-colors hover:text-[var(--gray-700)]">
              {data.post.channel.name}
            </Link>
            <Image src={CHEVRON_ICON_SRC} alt="" width={16} height={16} />
            <span className="font-medium text-[var(--primary)]">{data.post.title}</span>
          </div>

          <article className="rounded-[14px] border border-[var(--gray-200)] bg-white px-5 py-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)] sm:px-8">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                {data.post.status === "open" ? (
                  <span className="inline-flex items-center gap-1 text-base font-medium text-[#00B84C]">
                    <Image src={VERIFIED_ICON_SRC} alt="" width={20} height={20} />
                    Solved
                  </span>
                ) : null}

                <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                  {toSentenceCase(data.post.type)}
                </span>
                <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                  {data.post.channel.name}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Link href={postAuthorProfileUrl} className="inline-flex items-center">
                  <UserAvatar src={data.post.author.avatar} name={data.post.author.fullName} size={48} />
                </Link>

                <div>
                  <Link href={postAuthorProfileUrl} className="font-montserrat text-lg font-medium leading-7 text-[#101828] hover:text-[var(--primary)]">
                    {data.post.author.fullName}
                  </Link>
                  <p className="text-sm leading-5 text-[var(--gray-700)]">
                    {data.post.author.role} - {data.post.createdAt}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="font-montserrat text-2xl font-bold leading-8 text-[#0D0D0D]">
                  {data.post.title}
                </h1>
                <p className="text-base leading-6 text-[var(--gray-700)]">{data.post.description}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {data.post.tags.map((tag) => (
                  <span key={`${data.post.id}-${tag}`} className="rounded bg-[#F5F7FA] px-2 py-1 text-xs text-[var(--gray-700)]">
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="h-px bg-[var(--gray-100)]" />

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-6 text-sm text-[var(--gray-700)]">
                  <button
                    type="button"
                    onClick={togglePostLike}
                    className={cn("inline-flex items-center gap-1 transition-colors hover:text-[var(--primary)]", isLiked && "text-[var(--primary)]")}
                  >
                    <Image src={LIKE_ICON_SRC} alt="" width={18} height={18} />
                    <span>{likesCount}</span>
                  </button>

                  <div className="inline-flex items-center gap-1">
                    <Image src={COMMENT_ICON_SRC} alt="" width={18} height={18} />
                    <span>{commentsCount}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  className={cn("inline-flex items-center gap-1 text-sm text-[var(--gray-700)] transition-colors hover:text-[var(--primary)]", isShared && "text-[var(--primary)]")}
                >
                  <Image src={SHARE_ICON_SRC} alt="" width={18} height={18} />
                  <span>{isShared ? "Copied" : "Share"}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className={cn("rounded-lg border border-[#D6DAE1] px-3 py-1.5 text-[#4A5568] transition-colors hover:text-[var(--primary)]", isBookmarked && "text-[var(--primary)]")}
                >
                  {isBookmarked ? "Bookmarked" : "Bookmark"}
                </button>
                <button
                  type="button"
                  onClick={openReportDialog}
                  className="rounded-lg border border-[#F4CCCC] px-3 py-1.5 text-[#A11A1A] transition-colors hover:bg-[#FFF5F5]"
                >
                  Report
                </button>
                {feedback ? <span className="text-[#4A5568]">{feedback}</span> : null}
              </div>
            </div>
          </article>

          <article className="rounded-[14px] border border-[var(--gray-200)] bg-white px-5 py-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)] sm:px-8">
            <div className="space-y-6">
              <h2 className="font-montserrat text-lg font-semibold leading-7 text-[var(--gray-700)]">
                {commentsCount} Replies
              </h2>

              {isAuthenticated ? (
                <div className="flex gap-4">
                  <div className="shrink-0">
                    <UserAvatar src={currentUser.avatar} name={currentUser.fullName} size={48} />
                  </div>

                  <div className="w-full space-y-3">
                    <Textarea
                      value={commentDraft}
                      onChange={(event) => setCommentDraft(event.target.value)}
                      placeholder="Share your thoughts or answer..."
                      className="min-h-[122px] rounded-[10px] border-[#B1BAC8] px-4 py-3 text-base text-[var(--gray-700)] placeholder:text-[#B1BAC8]"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={submitReply}
                        disabled={isSubmitting || commentDraft.trim().length === 0}
                        className="rounded-xl bg-[var(--primary)] px-4 py-2 text-base font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSubmitting ? "Posting..." : "Answer"}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[10px] bg-[#F8FAFC] px-4 py-6 text-center">
                  <p className="mx-auto max-w-[720px] text-base leading-6 text-[var(--gray-700)]">
                    To reply to this post and participate in discussions, please sign in or create an account.
                    Be part of Delveng community and share your insights.
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-3">
                    <Link href={`/${locale}/signup`} className="rounded-xl bg-[var(--primary)] px-4 py-2 text-base font-medium text-white">
                      Sign Up
                    </Link>
                    <Link href={`/${locale}/login`} className="rounded-xl px-4 py-2 text-base font-medium text-[#050C0D]">
                      Log In
                    </Link>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {comments.map((comment) => {
                  const isCommentCreator =
                    isLoggedIn && String(comment.author.id) === String(currentUser.id)
                  const canMarkAsSolution = isPostCreator && !comment.isVerifiedAnswer
                  const commentAuthorProfileUrl = `/${locale}/community/member/${encodeURIComponent(String(comment.author.id))}`

                  return (
                  <div
                    key={comment.id}
                    className={cn(
                      "rounded-[10px] p-6",
                      comment.isVerifiedAnswer ? "bg-[rgba(0,184,76,0.05)]" : "bg-[#F8FAFC]"
                    )}
                  >
                    <div className="space-y-4">
                      {comment.isVerifiedAnswer ? (
                        <p className="inline-flex items-center gap-1 text-base font-medium text-[#00B84C]">
                          <Image src={VERIFIED_ICON_SRC} alt="" width={18} height={18} />
                          Verified Answer
                        </p>
                      ) : null}

                      <div className="flex items-center gap-2">
                        <Link href={commentAuthorProfileUrl} className="inline-flex items-center">
                          <UserAvatar src={comment.author.avatar} name={comment.author.fullName} size={48} />
                        </Link>
                        <div>
                          <Link href={commentAuthorProfileUrl} className="text-base font-medium leading-6 text-[#101828] hover:text-[var(--primary)]">
                            {comment.author.fullName}
                          </Link>
                          <p className="text-xs leading-[18px] text-[#8795A9]">
                            {comment.author.role} - {comment.createdAt}
                          </p>
                        </div>
                      </div>

                      <p className="text-base leading-6 text-[var(--gray-700)]">{comment.description}</p>

                      <button
                        type="button"
                        onClick={() => toggleCommentLike(comment.id)}
                        className={cn(
                          "inline-flex items-center gap-1 text-sm text-[var(--gray-700)] transition-colors hover:text-[var(--primary)]",
                          comment.isLikedByUser && "text-[var(--primary)]"
                        )}
                      >
                        <Image src={LIKE_ICON_SRC} alt="" width={16} height={16} />
                        <span>{comment.likesCount}</span>
                      </button>

                      {isCommentCreator || canMarkAsSolution ? (
                        <div className="flex flex-wrap gap-2 text-xs">
                          {isCommentCreator ? (
                            <>
                              <button
                                type="button"
                                onClick={() => openUpdateCommentDialog(comment.id, comment.description)}
                                className="rounded border border-[#D6DAE1] px-2 py-1 text-[#4A5568]"
                              >
                                Update
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(comment.id)}
                                className="rounded border border-[#F4CCCC] px-2 py-1 text-[#A11A1A]"
                              >
                                Delete
                              </button>
                            </>
                          ) : null}
                          {canMarkAsSolution ? (
                            <button
                              type="button"
                              onClick={() => handleMarkAsSolution(comment.id)}
                              className="rounded border border-[#CCEEDB] px-2 py-1 text-[#00B84C]"
                            >
                              Mark as Solution
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  )
                })}
              </div>
            </div>
          </article>
        </div>

        <aside className="pt-13">
          <article className="rounded-[14px] border border-[var(--gray-100)] bg-white p-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
            <div className="space-y-6">
              <h2 className="text-center font-montserrat text-base font-semibold text-[#101828]">About the Author</h2>

              <div className="flex flex-col items-center gap-2">
                <Link href={postAuthorProfileUrl} className="inline-flex items-center">
                  <UserAvatar src={data.post.author.avatar} name={data.post.author.fullName} size={78} />
                </Link>
                <Link href={postAuthorProfileUrl} className="text-center text-base font-medium text-[#101828] hover:text-[var(--primary)]">
                  {data.post.author.fullName}
                </Link>
                <p className="text-center text-sm text-[var(--gray-700)]">{data.post.author.role}</p>
              </div>

              <div className="border-t border-[var(--gray-100)] pt-6">
                <h3 className="font-montserrat text-base font-semibold text-[#101828]">Related Posts</h3>
                <div className="mt-4 space-y-4">
                  {resolvedRelatedPosts.map((relatedPost) => (
                    <Link
                      key={relatedPost.id}
                      href={`/${locale}/community/posts/${encodeURIComponent(String(relatedPost.id))}`}
                      className="block text-sm font-semibold leading-5 text-[var(--primary)] transition-colors hover:text-[var(--primary-700)]"
                    >
                      {relatedPost.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </aside>
      </div>

      <Dialog
        open={isReportDialogOpen}
        onOpenChange={(open) => {
          setIsReportDialogOpen(open)
          if (!open) {
            setReportReason("spam")
            setReportDescription("")
          }
        }}
      >
        <DialogContent className="max-w-xl rounded-2xl border border-[#D6DAE1] bg-white p-0">
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="font-montserrat text-xl font-semibold text-[#101828]">
                Report Post
              </DialogTitle>
              <DialogDescription className="text-sm text-[#4A5568]">
                Help us keep the community safe by explaining why this post should be reviewed.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label htmlFor="report-reason" className="text-sm font-semibold text-[#101828]">
                  Reason
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(event) => setReportReason(event.target.value as ReportReason)}
                  className="h-11 w-full rounded-xl border border-[#D6DAE1] bg-white px-3 text-sm text-[#4A5568]"
                >
                  <option value="spam">Spam</option>
                  <option value="misleading">Misleading Information</option>
                  <option value="harassment">Harassment or Abuse</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="report-description" className="text-sm font-semibold text-[#101828]">
                  Description
                </label>
                <Textarea
                  id="report-description"
                  value={reportDescription}
                  onChange={(event) => setReportDescription(event.target.value)}
                  placeholder="Describe why this post should be reviewed..."
                  className="min-h-[130px] rounded-xl border-[#D6DAE1]"
                />
                <p className="text-xs text-[#8795A9]">Minimum 10 characters</p>
              </div>
            </div>

            <DialogFooter className="mt-4 flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsReportDialogOpen(false)}
                className="rounded-xl border border-[#D6DAE1] px-4 py-2 text-sm font-semibold text-[#4A5568]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitReportPost}
                disabled={isReporting || reportDescription.trim().length < 10}
                className="rounded-xl bg-[#A11A1A] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isReporting ? "Submitting..." : "Submit Report"}
              </button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingComment)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingComment(null)
          }
        }}
      >
        <DialogContent className="max-w-xl rounded-2xl border border-[#D6DAE1] bg-white p-0">
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="font-montserrat text-xl font-semibold text-[#101828]">
                Update Comment
              </DialogTitle>
              <DialogDescription className="text-sm text-[#4A5568]">
                Edit your comment and save the updated content.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4">
              <Textarea
                value={editingCommentDraft}
                onChange={(event) => setEditingCommentDraft(event.target.value)}
                placeholder="Edit your comment"
                className="min-h-[140px] rounded-xl border-[#D6DAE1]"
              />
            </div>

            <DialogFooter className="mt-4 flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingComment(null)}
                className="rounded-xl border border-[#D6DAE1] px-4 py-2 text-sm font-semibold text-[#4A5568]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitUpdatedComment}
                disabled={isSubmitting || editingCommentDraft.trim().length === 0}
                className="rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
