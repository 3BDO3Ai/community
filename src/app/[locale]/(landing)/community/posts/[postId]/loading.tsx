import { Skeleton } from "@/components/ui/skeleton"

export default function CommunityPostDetailsLoading() {
  return (
    <section className="bg-[var(--primary-50)] px-4 py-10 sm:px-6 lg:px-[65px]">
      <div className="mx-auto grid max-w-[1440px] gap-6 lg:grid-cols-[minmax(0,1fr)_364px] lg:items-start">
        <div className="space-y-6">
          <Skeleton className="h-6 w-4/5 rounded" />

          <div className="rounded-[14px] border border-[var(--gray-200)] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
            <div className="space-y-5">
              <div className="flex gap-3">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-48 rounded" />
                  <Skeleton className="h-4 w-60 rounded" />
                </div>
              </div>
              <Skeleton className="h-8 w-3/4 rounded" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-5/6 rounded" />
            </div>
          </div>

          <div className="rounded-[14px] border border-[var(--gray-200)] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
            <Skeleton className="h-7 w-32 rounded" />
            <div className="mt-5 space-y-4">
              <Skeleton className="h-24 w-full rounded-[10px]" />
              <Skeleton className="h-24 w-full rounded-[10px]" />
              <Skeleton className="h-24 w-full rounded-[10px]" />
            </div>
          </div>
        </div>

        <div className="rounded-[14px] border border-[var(--gray-200)] bg-white p-6 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
          <div className="space-y-5">
            <Skeleton className="mx-auto h-5 w-36 rounded" />
            <div className="mx-auto h-[78px] w-[78px] rounded-full" />
            <Skeleton className="mx-auto h-5 w-30 rounded" />
            <Skeleton className="mx-auto h-4 w-44 rounded" />
            <Skeleton className="h-px w-full rounded" />
            <Skeleton className="h-5 w-28 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-4/5 rounded" />
          </div>
        </div>
      </div>
    </section>
  )
}
