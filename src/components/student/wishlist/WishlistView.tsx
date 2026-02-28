"use client";

import { useState } from "react";
import Image from "next/image";
import { Heart, Star, Trash2, ShoppingCart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentWishlist } from "@/hooks/student/useStudentDashboard";

export default function WishlistView() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useStudentWishlist(page);

  const courses = data?.courses ?? [];
  const pagination = data?.pagination;

  if (isLoading) return <WishlistSkeleton />;

  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Heart className="size-16 text-[#e6e6e6]" />
        <h3 className="font-montserrat font-semibold text-lg text-[#666] mt-4">
          Your wishlist is empty
        </h3>
        <p className="font-montserrat text-sm text-[#999] mt-1">
          Browse courses and add them to your wishlist to save for later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-montserrat font-bold text-2xl text-[#0d0d0d]">
          My Wishlist
        </h2>
        <span className="font-montserrat text-sm text-[#999]">
          {pagination?.total ?? courses.length} courses
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {courses.map((course: any, i: number) => (
          <WishlistCourseCard key={course.id ?? i} course={course} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.total_pages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-[#e6e6e6] font-montserrat text-sm disabled:opacity-50 hover:bg-[#f5f5f5] transition-colors"
          >
            Previous
          </button>
          {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map(
            (p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-10 h-10 rounded-lg font-montserrat text-sm font-medium transition-colors ${
                  p === page
                    ? "bg-[#ff7f24] text-white"
                    : "border border-[#e6e6e6] text-[#666] hover:bg-[#f5f5f5]"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            onClick={() =>
              setPage((p) => Math.min(pagination.total_pages, p + 1))
            }
            disabled={page === pagination.total_pages}
            className="px-4 py-2 rounded-lg border border-[#e6e6e6] font-montserrat text-sm disabled:opacity-50 hover:bg-[#f5f5f5] transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

function WishlistCourseCard({ course }: { course: any }) {
  return (
    <div className="bg-white rounded-2xl border border-[#f0f0f0] overflow-hidden hover:shadow-lg transition-shadow group">
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] bg-[#f0f0f0]">
        <Image
          src={course.image ?? "/images/courseDetails/course-thumb.png"}
          alt={course.title ?? "Course"}
          fill
          className="object-cover"
        />
        {/* Remove from wishlist */}
        <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-red-500 hover:bg-white shadow-sm transition-colors">
          <Heart className="size-4 fill-current" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {course.category && (
          <span className="inline-block px-2 py-0.5 bg-[#E5EBFF] text-[#0B51FF] font-montserrat text-[10px] font-semibold rounded-full mb-2">
            {course.category}
          </span>
        )}
        <h3 className="font-montserrat font-semibold text-sm text-[#0d0d0d] line-clamp-2 min-h-[40px]">
          {course.title}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-2">
          <Star className="size-3.5 text-[#FFB800] fill-[#FFB800]" />
          <span className="font-montserrat text-xs font-semibold text-[#0d0d0d]">
            {course.rating ?? "4.5"}
          </span>
          <span className="font-montserrat text-xs text-[#999]">
            ({course.reviews_count ?? 0})
          </span>
        </div>

        {/* Instructor */}
        <div className="flex items-center gap-2 mt-3">
          <div className="relative w-6 h-6 rounded-full overflow-hidden bg-[#f0f0f0]">
            <Image
              src={course.instructor?.avatar ?? "/images/icons/default-avatar.png"}
              alt={course.instructor?.full_name ?? "Instructor"}
              fill
              className="object-cover"
            />
          </div>
          <span className="font-montserrat text-xs text-[#666] truncate">
            {course.instructor?.full_name ?? "Instructor"}
          </span>
        </div>

        {/* Price & Actions */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#f5f5f5]">
          <div>
            <span className="font-montserrat font-bold text-lg text-[#0d0d0d]">
              ${course.price ?? "0"}
            </span>
            {course.original_price && (
              <span className="font-montserrat text-xs text-[#999] line-through ml-1.5">
                ${course.original_price}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              title="Add to Cart"
              className="w-9 h-9 rounded-lg bg-[#ff7f24] text-white flex items-center justify-center hover:bg-[#e66d15] transition-colors"
            >
              <ShoppingCart className="size-4" />
            </button>
            <button
              title="Remove from Wishlist"
              className="w-9 h-9 rounded-lg border border-[#e6e6e6] text-[#999] flex items-center justify-center hover:border-red-300 hover:text-red-500 transition-colors"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function WishlistSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-5 w-20" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-2xl overflow-hidden">
            <Skeleton className="aspect-[16/10]" />
            <div className="p-4 space-y-3">
              <Skeleton className="h-4 w-16 rounded-full" />
              <Skeleton className="h-9" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
