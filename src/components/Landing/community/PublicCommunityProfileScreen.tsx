"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo, useState } from "react"
import type {
  CommunityPublicProfilePageData,
  PublicCommunityProfileTabKey,
} from "@/types/CommunityPublicProfile"

type PublicCommunityProfileScreenProps = {
  locale: string
  userId: string
  data: CommunityPublicProfilePageData
}

function formatCount(value: number): string {
  return new Intl.NumberFormat("en-US").format(value)
}

function toSentenceCase(value: string): string {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function truncateText(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength - 3)}...`
}

export default function PublicCommunityProfileScreen({ locale, userId, data }: PublicCommunityProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<PublicCommunityProfileTabKey>("posts")

  const channelPostCounts = useMemo(() => {
    const counts = new Map<string, number>()

    for (const post of data.posts) {
      const key = post.channel.slug
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }

    return counts
  }, [data.posts])

  const tabItems: Array<{ key: PublicCommunityProfileTabKey; label: string; count: number }> = [
    { key: "posts", label: "Posts", count: data.postsPagination.total },
    { key: "comments", label: "Comments", count: data.commentsPagination.total },
    { key: "joinedChannels", label: "Joined Channels", count: data.joinedChannels.length },
  ]

  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-x-0 top-0 h-[162px] overflow-hidden bg-[#001B7D]">
          <Image
            src="/images/community/hero-bg.png"
            alt="Community profile cover"
            fill
            priority
            className="object-cover opacity-35"
            sizes="100vw"
          />
        </div>

        <div className="relative mx-auto max-w-[1440px] px-4 pb-0 pt-[98px] sm:px-8 lg:px-[65px]">
          <div className="flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end">
            <div className="flex gap-4 sm:gap-6">
              <div className="relative h-[84px] w-[84px] overflow-hidden rounded-full border-4 border-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)] sm:h-[128px] sm:w-[128px]">
                <Image
                  src={data.user.avatar}
                  alt={data.user.fullName}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 84px, 128px"
                />
              </div>

              <div className="pt-8 sm:pt-16">
                <h1 className="font-montserrat text-[24px] font-semibold leading-8 text-[#101828]">
                  {data.user.fullName}
                </h1>
                <p className="mt-2 text-base text-[var(--gray-700)]">
                  {data.user.bio?.trim() || data.user.role}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-8">
                  <div className="inline-flex items-center gap-2">
                    <Image src="/images/community/member/icon-posts.svg" alt="Posts" width={20} height={20} />
                    <span className="text-lg font-medium text-[#050C0D]">{formatCount(data.stats.totalPosts)}</span>
                    <span className="text-sm text-[var(--gray-700)]">Posts</span>
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <Image
                      src="/images/community/member/icon-reputation.svg"
                      alt="Reputation"
                      width={20}
                      height={20}
                    />
                    <span className="text-lg font-medium text-[#050C0D]">{formatCount(data.stats.totalLikes)}</span>
                    <span className="text-sm text-[var(--gray-700)]">reputation</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-6 self-end pb-2 sm:gap-10">
              {data.user.badges.slice(0, 2).map((badge) => (
                <div key={badge.id} className="flex w-[76px] flex-col items-center text-center">
                  <div className="relative h-14 w-14">
                    <Image src={badge.image} alt={badge.title} fill className="object-contain" sizes="56px" />
                  </div>
                  <p className="mt-2 text-[10px] leading-[14px] text-[var(--gray-700)]">{badge.title}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center border-b border-[var(--gray-100)]">
            {tabItems.map((tab) => {
              const isActive = activeTab === tab.key

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`h-12 border-b px-5 text-base sm:px-8 ${
                    isActive
                      ? "border-[var(--secondary)] border-b-2 font-medium text-[var(--secondary)]"
                      : "border-[var(--gray-100)] font-medium text-[#8795A9]"
                  }`}
                >
                  {tab.label} {tab.key === "posts" ? `(${tab.count})` : tab.count > 0 ? `(${tab.count})` : ""}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--primary-50)] px-4 py-[38px] sm:px-8 lg:px-[65px]">
        <div className="mx-auto max-w-[1440px]">
          {activeTab === "posts" ? (
            <div className="space-y-[18px]">
              {data.posts.map((post) => {
                const profileHref = `/${locale}/community/member/${encodeURIComponent(String(post.author.id))}`
                const postHref = `/${locale}/community/posts/${encodeURIComponent(String(post.id))}`

                return (
                  <article
                    key={post.id}
                    className="rounded-[14px] border border-[var(--gray-200)] bg-white px-6 py-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)] sm:px-8"
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {post.status.toLowerCase() === "solved" ? (
                          <span className="inline-flex items-center gap-1 text-base font-medium text-[#00B84C]">
                            <Image src="/images/community/member/icon-solved.svg" alt="Solved" width={20} height={20} />
                            Solved
                          </span>
                        ) : null}
                        <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                          {toSentenceCase(post.type)}
                        </span>
                        <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                          {post.channel.name}
                        </span>
                      </div>

                      <Link href={postHref} className="block font-montserrat text-lg font-bold leading-7 text-[#0D0D0D] hover:text-[var(--primary)]">
                        {post.title}
                      </Link>
                      <p className="text-base leading-6 text-[var(--gray-700)]">{truncateText(post.description, 240)}</p>

                      <div className="flex flex-wrap gap-1">
                        {post.tags.map((tag) => (
                          <span key={`${post.id}-${tag}`} className="rounded bg-[#F5F7FA] px-2 py-1 text-xs text-[var(--gray-700)]">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <Link href={profileHref} className="inline-flex items-center gap-2">
                          <div className="relative h-8 w-8 overflow-hidden rounded-full">
                            <Image src={post.author.avatar} alt={post.author.fullName} fill className="object-cover" sizes="32px" />
                          </div>
                          <span className="font-medium text-[#101828]">{post.author.fullName}</span>
                          <span className="text-[var(--gray-700)]">•</span>
                          <span className="text-[var(--gray-700)]">{post.author.role}</span>
                        </Link>

                        <div className="flex items-center gap-4 text-sm text-[var(--gray-700)]">
                          <span className="inline-flex items-center gap-1">
                            <Image src="/images/community/member/icon-like.svg" alt="Likes" width={16} height={16} />
                            {post.likesCount}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Image src="/images/community/member/icon-comment.svg" alt="Comments" width={16} height={16} />
                            {post.commentsCount}
                          </span>
                          <span>{post.createdAtDiff}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : null}

          {activeTab === "comments" ? (
            <div className="space-y-[18px]">
              {data.comments.map((comment) => {
                const profileHref = `/${locale}/community/member/${encodeURIComponent(userId)}`
                const postHref = `/${locale}/community/posts/${encodeURIComponent(String(comment.post.id))}`

                return (
                  <article key={comment.id} className="rounded-[10px] bg-white p-6 shadow-[0_1px_3px_rgba(16,24,40,0.1)]">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                          Question
                        </span>
                        <span className="rounded bg-[var(--primary-100)] px-[9px] py-[2px] text-sm font-medium text-[var(--primary)]">
                          {comment.post.channelSlug}
                        </span>
                      </div>

                      <Link href={postHref} className="block font-montserrat text-lg font-bold leading-7 text-[#0D0D0D] hover:text-[var(--primary)]">
                        {comment.post.title}
                      </Link>

                      <div className="rounded-[11px] bg-[#F5F7FA] p-4">
                        <div className="flex items-start gap-3">
                          <Link href={profileHref} className="inline-flex items-center gap-3">
                            <div className="relative h-12 w-12 overflow-hidden rounded-full">
                              <Image src={data.user.avatar} alt={data.user.fullName} fill className="object-cover" sizes="48px" />
                            </div>
                            <div>
                              <p className="text-base font-medium text-[#101828]">{data.user.fullName}</p>
                              <p className="text-xs text-[#8795A9]">{data.user.role} • {comment.createdAtDiff}</p>
                            </div>
                          </Link>
                        </div>
                        <p className="mt-4 text-base leading-6 text-[var(--gray-700)]">{truncateText(comment.description, 260)}</p>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : null}

          {activeTab === "joinedChannels" ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {data.joinedChannels.map((channel) => {
                const channelHref = `/${locale}/community/channels/${encodeURIComponent(channel.slug)}`
                const postsInChannel = channelPostCounts.get(channel.slug) ?? 0

                return (
                  <article
                    key={channel.id}
                    className="rounded-[14px] border border-[var(--gray-200)] bg-white p-[25px] shadow-[0_4px_4px_rgba(0,0,0,0.03)]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="relative h-[85px] w-[85px] overflow-hidden rounded-[10px] bg-[var(--primary-100)]">
                          <Image src={channel.icon} alt={channel.name} fill className="object-cover" sizes="85px" />
                        </div>
                        <span className="rounded bg-[rgba(255,127,36,0.12)] px-2 py-1 text-xs font-medium text-[var(--secondary)]">
                          Community
                        </span>
                      </div>

                      <Link href={channelHref} className="block font-montserrat text-lg font-semibold leading-7 text-[#050C0D] hover:text-[var(--primary)]">
                        {channel.name}
                      </Link>
                      <p className="text-base leading-6 text-[var(--gray-700)]">Joined at {channel.joinedAt}</p>

                      <div className="flex items-center justify-between border-t border-[var(--gray-200)] pb-3 pt-[13px]">
                        <span className="inline-flex items-center gap-1 text-base font-medium text-[#050C0D]">
                          <Image src="/images/community/icon-members.svg" alt="Members" width={16} height={16} />
                          {formatCount(channel.membersCount)}
                        </span>
                        <span className="text-sm text-[#8795A9]">{formatCount(postsInChannel)} posts</span>
                      </div>

                      <div className="rounded-[10px] bg-[#F5F7FA] px-4 py-3 text-center text-base font-medium text-[#8795A9]">
                        Joined
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : null}
        </div>
      </section>
    </>
  )
}
