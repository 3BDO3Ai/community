"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import {
  getCommunityChannels,
  resolveCommunityAssetUrl,
  type CommunityChannelListItemResponse,
  type CommunityDisciplineResponse,
} from "@/services/student/community.api"

type JoinState = Record<string, boolean>

type DisciplineView = {
  id: number
  name: string
  slug: string
  channelsCount: number
}

type RenderChannel = {
  id: string
  name: string
  slug: string
  image: string
  description: string
  discipline: string
  membersCount: number
  postsCount: number
  isJoined: boolean
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value)
}

function mapChannel(item: CommunityChannelListItemResponse): RenderChannel {
  return {
    id: String(item.id),
    name: item.name,
    slug: item.slug,
    image: resolveCommunityAssetUrl(item.icon),
    description: item.description ?? "No description available.",
    discipline: item.discipline ?? "General Channels",
    membersCount: item.members_count,
    postsCount: item.posts_count,
    isJoined: item.is_joined,
  }
}

function normalizeText(value: string) {
  return value.trim().toLowerCase()
}

function disciplineMatchesChannel(discipline: CommunityDisciplineResponse, channel: RenderChannel) {
  if (discipline.slug === "all-channels") return true
  if (discipline.slug === "general-channels") {
    return normalizeText(channel.discipline) === "general channels"
  }

  return normalizeText(channel.discipline) === normalizeText(discipline.name)
}

function buildDisciplineViews(
  apiDisciplines: CommunityDisciplineResponse[],
  apiChannels: RenderChannel[]
): DisciplineView[] {
  return apiDisciplines.map((discipline) => {
    const apiCount = Number(discipline.channels_count) || 0
    const computedCount = apiChannels.filter((channel) => disciplineMatchesChannel(discipline, channel)).length

    return {
      id: discipline.id,
      name: discipline.name,
      slug: discipline.slug,
      channelsCount: apiCount > 0 ? apiCount : computedCount,
    }
  })
}

function formatChannelsLabel(value: number) {
  return `${formatCount(value)} ${value === 1 ? "channel" : "channels"}`
}

export default function AllChannelsScreen() {
  const pathname = usePathname()
  const locale = pathname?.split("/").filter(Boolean)[0] ?? "en"
  const backHref = `/${locale}/community`

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [channels, setChannels] = useState<RenderChannel[]>([])
  const [disciplines, setDisciplines] = useState<DisciplineView[]>([])
  const [query, setQuery] = useState("")
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>("all-channels")
  const [joinedChannels, setJoinedChannels] = useState<JoinState>({})

  useEffect(() => {
    let isMounted = true

    async function fetchChannels() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await getCommunityChannels({ perPage: 12, page: 1 })
        if (!isMounted) return

        const mappedChannels = response.data.map(mapChannel)
        setChannels(mappedChannels)
        const normalizedDisciplines = buildDisciplineViews(response.disciplines, mappedChannels)
        setDisciplines(normalizedDisciplines)

        const initialJoinState = Object.fromEntries(
          mappedChannels.map((channel) => [channel.id, channel.isJoined])
        )
        setJoinedChannels(initialJoinState)

        const allChannelsFilter = normalizedDisciplines.find(
          (discipline) => discipline.slug === "all-channels"
        )
        setSelectedDiscipline(allChannelsFilter?.slug ?? normalizedDisciplines[0]?.slug ?? "all-channels")
      } catch (requestError) {
        if (!isMounted) return
        setError("Unable to load channels right now.")
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void fetchChannels()

    return () => {
      isMounted = false
    }
  }, [])

  const filteredChannels = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return channels.filter((channel) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        channel.name.toLowerCase().includes(normalizedQuery) ||
        channel.description.toLowerCase().includes(normalizedQuery) ||
        channel.discipline.toLowerCase().includes(normalizedQuery)

      if (!matchesQuery) {
        return false
      }

      if (selectedDiscipline === "all-channels") {
        return true
      }

      const selected = disciplines.find((item) => item.slug === selectedDiscipline)
      if (!selected) return true

      if (selected.slug === "all-channels") {
        return true
      }

      if (selected.slug === "general-channels") {
        return normalizeText(channel.discipline) === "general channels"
      }

      return normalizeText(channel.discipline) === normalizeText(selected.name)
    })
  }, [channels, disciplines, query, selectedDiscipline])

  const selectedDisciplineDetails = useMemo(
    () => disciplines.find((discipline) => discipline.slug === selectedDiscipline) ?? null,
    [disciplines, selectedDiscipline]
  )

  const topGroups = useMemo(
    () => disciplines.filter((discipline) => discipline.slug === "all-channels" || discipline.slug === "general-channels"),
    [disciplines]
  )

  const disciplineGroups = useMemo(
    () => disciplines.filter((discipline) => discipline.slug !== "all-channels" && discipline.slug !== "general-channels"),
    [disciplines]
  )

  const selectedDisciplineChannels = useMemo(() => {
    if (!selectedDisciplineDetails || selectedDisciplineDetails.slug === "all-channels") {
      return []
    }

    return channels.filter((channel) => {
      if (selectedDisciplineDetails.slug === "general-channels") {
        return normalizeText(channel.discipline) === "general channels"
      }

      return normalizeText(channel.discipline) === normalizeText(selectedDisciplineDetails.name)
    })
  }, [channels, selectedDisciplineDetails])

  function toggleJoin(channelId: string) {
    setJoinedChannels((current) => ({ ...current, [channelId]: !current[channelId] }))
  }

  function renderFilterItem(item: DisciplineView, withChevron = true) {
    const isActive = selectedDiscipline === item.slug

    return (
      <button
        key={`discipline-${item.id}-${item.slug}`}
        type="button"
        onClick={() => setSelectedDiscipline(item.slug)}
        className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition-colors ${
          isActive ? "bg-[var(--primary-50)]" : "hover:bg-[#F8FAFC]"
        }`}
      >
        <div>
          <p className={`font-montserrat text-base font-semibold leading-6 ${isActive ? "text-[var(--secondary)]" : "text-[#050C0D]"}`}>
            {item.name}
          </p>
          <p className="font-montserrat text-xs font-medium leading-[18px] text-[#8795A9]">
            {formatChannelsLabel(item.channelsCount)}
          </p>
        </div>
        {withChevron ? (
          <Image
            src="/images/community/icon-chevron-right.svg"
            alt=""
            width={16}
            height={16}
            className={`transition-transform ${isActive ? "rotate-90" : ""}`}
          />
        ) : null}
      </button>
    )
  }

  return (
    <section className="bg-[var(--primary-50)] px-4 py-12 sm:px-6 lg:px-[65px]">
      <div className="mx-auto max-w-[1440px] space-y-11">
        <div className="space-y-6">
          <Link href={backHref} className="inline-flex items-start gap-2 text-left">
            <Image src="/images/community/icon-back.svg" alt="" width={24} height={24} />
            <div>
              <h1 className="font-montserrat text-3xl font-bold leading-8 text-[#101828]">All Channels</h1>
              <p className="mt-2 text-base text-[#4A5568]">
                Discover and join course-specific communities to learn, discuss, and grow
              </p>
            </div>
          </Link>

          <div className="rounded-[14px] border border-[var(--gray-100)] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search discussions, questions, projects..."
              className="h-12 rounded-xl border-[#D1D5DC] px-4 text-base text-[#4A5568] placeholder:text-[#8795A9]"
            />
          </div>
        </div>

        <div className="grid gap-[18px] lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[14px] border border-[#D6DAE1] bg-white px-[25px] py-6">
            <h2 className="font-montserrat text-lg font-semibold leading-7 text-[#050C0D]">Browse by Discipline</h2>

            <div className="mt-[6px] space-y-1.5">
              {topGroups.map((discipline) => renderFilterItem(discipline, false))}
            </div>

            <div className="my-4 h-px w-full bg-[#ECEEF2]" />

            <p className="font-montserrat text-sm font-medium leading-5 text-[#8795A9]">By Discipline</p>

            <div className="mt-1 space-y-1">
              {disciplineGroups.map((discipline) => (
                <div key={`discipline-group-${discipline.id}-${discipline.slug}`}>
                  {renderFilterItem(discipline, true)}

                  {selectedDiscipline === discipline.slug && selectedDisciplineChannels.length > 0 ? (
                    <div className="ml-5 mt-1 space-y-1 pb-1">
                      {selectedDisciplineChannels.slice(0, 2).map((channel, index) => (
                        <div
                          key={`discipline-channel-${discipline.slug}-${channel.id}`}
                          className={`rounded-lg px-[18px] py-[10px] ${
                            index === 0 ? "bg-[var(--primary-50)]" : "bg-transparent"
                          }`}
                        >
                          <p
                            className={`font-montserrat text-sm leading-5 ${
                              index === 0 ? "font-semibold text-[var(--secondary)]" : "font-medium text-[#4A5568]"
                            }`}
                          >
                            {channel.name}
                          </p>
                          <p className="font-montserrat text-xs font-medium leading-[18px] text-[#8795A9]">
                            {formatCount(channel.postsCount)} {channel.postsCount === 1 ? "post" : "posts"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </aside>

          <div className="grid gap-6 md:grid-cols-2">
            {isLoading ? (
              <div className="col-span-full rounded-[14px] border border-[#D6DAE1] bg-white p-6 text-sm text-[#4A5568]">
                Loading channels...
              </div>
            ) : null}

            {error ? (
              <div className="col-span-full rounded-[14px] border border-[#F3D3D3] bg-[#FFF5F5] p-6 text-sm text-[#A11A1A]">
                {error}
              </div>
            ) : null}

            {!isLoading && !error && filteredChannels.length === 0 ? (
              <div className="col-span-full rounded-[14px] border border-[#D6DAE1] bg-white p-6 text-sm text-[#4A5568]">
                No channels found for the current search or filter.
              </div>
            ) : null}

            {filteredChannels.map((channel) => {
              const isJoined = Boolean(joinedChannels[channel.id])
              const channelHref = `/${locale}/community/channels/${encodeURIComponent(channel.slug)}`

              return (
                <article
                  key={channel.id}
                  className="relative rounded-[14px] border border-[#D6DAE1] bg-white p-[25px] shadow-[0_4px_4px_rgba(0,0,0,0.03)]"
                >
                  <Link href={channelHref} className="absolute inset-0 z-10 rounded-[14px]" aria-label={`Open ${channel.name} channel`} />
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="relative flex h-[48px] w-[48px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--primary-50)] p-2"
                    >
                      <Image
                        src={channel.image}
                        alt={channel.name}
                        fill
                        className="object-contain"
                        sizes="48px"
                      />
                    </div>
                    <span className="rounded bg-[#FFF2EA] px-2 py-1 text-xs font-medium text-[var(--secondary)]">
                      {channel.discipline}
                    </span>
                  </div>

                  <h3 className="mt-4 font-montserrat text-[28px] leading-[1.2] font-semibold text-[#101828] md:text-[30px]">
                    {channel.name}
                  </h3>
                  <p className="mt-2 text-base leading-6 text-[#4A5568]">{channel.description}</p>

                  <div className="mt-4 border-t border-[#ECEEF2] pt-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="inline-flex items-center gap-1 text-[#4A5568]">
                        <Image src="/images/community/icon-members.svg" alt="" width={16} height={16} />
                        <span>{formatCount(channel.membersCount)}</span>
                      </div>
                      <p className="text-[#4A5568]">
                        {formatCount(channel.postsCount)} <span className="text-[#8795A9]">posts</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleJoin(channel.id)}
                    className={`relative z-20 mt-4 h-11 w-full rounded-xl border px-4 text-sm font-semibold transition-colors ${
                      isJoined
                        ? "border-[#D6DAE1] bg-[#F8FAFC] text-[#8795A9]"
                        : "border-[#0037D6] bg-[var(--primary)] text-white"
                    }`}
                  >
                    {isJoined ? "Joined" : "Join"}
                  </button>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
