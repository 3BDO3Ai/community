import { Skeleton } from "@/components/ui/skeleton"

export default function CommunityLoading() {
  return (
    <div className="bg-[var(--primary-50)]">
      <div className="relative overflow-hidden bg-[#162058] px-4 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px] space-y-6">
          <Skeleton className="h-10 w-80 max-w-full rounded-xl bg-white/20" />
          <div className="flex max-w-[696px] flex-col gap-3 sm:flex-row">
            <Skeleton className="h-13 flex-1 rounded-xl bg-white/20" />
            <Skeleton className="h-13 w-[76px] rounded-2xl bg-white/20" />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_364px] lg:px-[65px] lg:py-[38px]">
        <div className="space-y-5">
          <div className="rounded-[14px] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
            <div className="flex flex-wrap gap-4">
              {[...Array(5)].map((_, index) => (
                <Skeleton key={index} className="h-10 w-28 rounded-none" />
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-12 flex-1 rounded-2xl" />
              <Skeleton className="h-12 w-52 rounded-2xl" />
            </div>
          </div>

          {[...Array(3)].map((_, index) => (
            <div key={index} className="rounded-[14px] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-28 rounded-full" />
                </div>
                <Skeleton className="h-8 w-4/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16 rounded" />
                  <Skeleton className="h-6 w-20 rounded" />
                  <Skeleton className="h-6 w-28 rounded" />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-5 w-52" />
                  </div>
                  <Skeleton className="h-5 w-36" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="rounded-[10px] bg-[#001561] p-6">
            <Skeleton className="h-8 w-4/5 bg-white/20" />
            <Skeleton className="mt-8 h-13 w-full rounded-2xl bg-white/20" />
          </div>
          {[...Array(4)].map((_, index) => (
            <div key={index} className="rounded-[10px] bg-white p-[9px] shadow-[0_4px_4px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-3.5">
                <Skeleton className="h-[100px] w-[100px] rounded-[12px]" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}