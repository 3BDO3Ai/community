import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div className="space-y-10">
      <div>
        <Skeleton className="h-10 w-56 mb-6" />
        <div className="flex gap-8">
          <Skeleton className="w-[200px] h-[240px] rounded-xl" />
          <div className="flex-1 space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <Skeleton className="h-12 rounded-lg" />
              <Skeleton className="h-12 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-5">
              <Skeleton className="h-12 rounded-lg" />
              <Skeleton className="h-12 rounded-lg" />
            </div>
            <Skeleton className="h-12 w-24 rounded-lg" />
          </div>
        </div>
      </div>
      <div>
        <Skeleton className="h-10 w-56 mb-6" />
        <div className="max-w-md space-y-5">
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 w-36 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
