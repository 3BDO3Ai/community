import { Skeleton } from "@/components/ui/skeleton"

export default function CommunityChannelsLoading() {
  return (
    <div className="bg-[var(--primary-50)] px-4 py-12 sm:px-6 lg:px-[65px]">
      <div className="mx-auto max-w-[1440px] space-y-10">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full rounded-[14px]" />
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <Skeleton className="h-[520px] w-full rounded-[14px]" />
          <div className="grid gap-6 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-[280px] w-full rounded-[14px]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
