import { Skeleton } from "@/components/ui/skeleton"

export default function PublicCommunityProfileLoading() {
  return (
    <section className="bg-[var(--primary-50)] px-4 py-10 sm:px-6 lg:px-[65px]">
      <div className="mx-auto max-w-[1440px] space-y-6">
        <div className="rounded-[14px] bg-white p-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
          <div className="flex items-start gap-4 sm:gap-6">
            <Skeleton className="h-24 w-24 rounded-full sm:h-32 sm:w-32" />
            <div className="flex-1 space-y-3 pt-8 sm:pt-14">
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-5 w-72" />
              <div className="flex gap-6">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-28" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Skeleton className="h-52 w-full rounded-[14px]" />
          <Skeleton className="h-52 w-full rounded-[14px]" />
          <Skeleton className="h-52 w-full rounded-[14px]" />
        </div>
      </div>
    </section>
  )
}
