"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ShoppingCart,
  Trash2,
  Tag,
  Star,
  ArrowRight,
  BookOpen,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentWishlist } from "@/hooks/student/useStudentDashboard";
import type { WishlistCourse } from "@/types/student/dashboard.types";

function CartItemSkeleton() {
  return (
    <div className="flex gap-4 py-5 border-b border-[#f0f0f0] last:border-0">
      <Skeleton className="w-[120px] h-[80px] rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="text-right space-y-2 shrink-0">
        <Skeleton className="h-6 w-20 ml-auto" />
        <Skeleton className="h-4 w-16 ml-auto" />
      </div>
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-3 ${
            i < Math.round(rating)
              ? "fill-[#f59e0b] text-[#f59e0b]"
              : "fill-[#e5e7eb] text-[#e5e7eb]"
          }`}
        />
      ))}
      <span className="font-montserrat text-xs text-[#999] ml-1">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

interface CartItemRowProps {
  course: WishlistCourse;
  onRemove: (id: number) => void;
  removing: number | null;
}

function CartItemRow({ course, onRemove, removing }: CartItemRowProps) {
  const hasDiscount =
    course.original_price > 0 && course.original_price > course.price;

  return (
    <div className="flex gap-4 py-5 border-b border-[#f0f0f0] last:border-0 group">
      {/* Thumbnail */}
      <div className="relative w-[120px] h-[80px] rounded-xl overflow-hidden shrink-0 bg-[#f0f4ff]">
        {course.image ? (
          <Image
            src={course.image}
            alt={course.title}
            fill
            className="object-cover"
            sizes="120px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="size-8 text-[#c7d4ff]" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-montserrat font-semibold text-[15px] text-[#0d0d0d] line-clamp-2 leading-snug">
          {course.title}
        </h3>
        {course.instructor && (
          <p className="font-montserrat text-xs text-[#888] mt-1">
            {course.instructor.full_name}
          </p>
        )}
        <div className="mt-2">
          <StarRating rating={course.rating ?? 0} />
        </div>
        {course.category && (
          <span className="inline-block mt-2 px-2 py-0.5 bg-[#f0f4ff] text-[#0B51FF] font-montserrat text-[11px] font-medium rounded-full">
            {course.category}
          </span>
        )}
      </div>

      {/* Price + Remove */}
      <div className="shrink-0 flex flex-col items-end justify-between">
        <div className="text-right">
          <p className="font-montserrat font-bold text-lg text-[#0d0d0d]">
            ${course.price.toFixed(2)}
          </p>
          {hasDiscount && (
            <p className="font-montserrat text-xs text-[#bbb] line-through mt-0.5">
              ${course.original_price.toFixed(2)}
            </p>
          )}
          {hasDiscount && course.discount_percent > 0 && (
            <span className="inline-block mt-1 px-2 py-0.5 bg-[#fff3e8] text-[#ff7f24] font-montserrat text-[11px] font-semibold rounded-full">
              -{course.discount_percent}%
            </span>
          )}
        </div>

        <button
          onClick={() => onRemove(course.id)}
          disabled={removing === course.id}
          className="flex items-center gap-1.5 font-montserrat text-xs text-[#bbb] hover:text-red-500 transition-colors mt-3 disabled:opacity-50"
        >
          <Trash2 className="size-3.5" />
          Remove
        </button>
      </div>
    </div>
  );
}

export default function CartView() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale ?? "en";

  const { data, isLoading, isError, refetch } = useStudentWishlist(1);
  const courses: WishlistCourse[] = data?.courses ?? [];

  // Local removal state (client-side hide — no DELETE API available yet)
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [removing, setRemoving] = useState<number | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);

  const visibleItems = courses.filter((c) => !removedIds.includes(c.id));

  const handleRemove = (id: number) => {
    setRemoving(id);
    setTimeout(() => {
      setRemovedIds((prev) => [...prev, id]);
      setRemoving(null);
    }, 300);
  };

  const subtotal = visibleItems.reduce((sum, c) => sum + (c.price ?? 0), 0);
  const originalTotal = visibleItems.reduce(
    (sum, c) => sum + (c.original_price ?? c.price ?? 0),
    0
  );
  const savedAmount = originalTotal - subtotal;
  const couponDiscount = couponApplied ? subtotal * 0.1 : 0;
  const total = subtotal - couponDiscount;

  /* ─── Loading ──────────────────────────────────────────── */
  if (isLoading) {
    return (
      <div className="min-h-[60vh]">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingCart className="size-7 text-[#ff7f24]" />
          <h1 className="font-montserrat font-bold text-2xl text-[#0d0d0d]">
            Shopping Cart
          </h1>
          <Skeleton className="h-7 w-10 rounded-full ml-1" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
            {Array.from({ length: 3 }, (_, i) => (
              <CartItemSkeleton key={i} />
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <Skeleton className="h-6 w-40 mb-6" />
              <div className="space-y-3">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="flex justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
              <Skeleton className="h-12 w-full mt-6 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Error ────────────────────────────────────────────── */
  if (isError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <AlertCircle className="size-12 text-red-400" />
        <h2 className="font-montserrat font-semibold text-lg text-[#0d0d0d]">
          Unable to load cart
        </h2>
        <p className="font-montserrat text-sm text-[#888]">
          Something went wrong fetching your cart items.
        </p>
        <button
          onClick={() => void refetch()}
          className="flex items-center gap-2 px-5 h-10 bg-[#ff7f24] text-white font-montserrat font-semibold text-sm rounded-lg hover:bg-[#e66d15] transition-colors"
        >
          <RefreshCw className="size-4" />
          Try Again
        </button>
      </div>
    );
  }

  /* ─── Empty ────────────────────────────────────────────── */
  if (visibleItems.length === 0) {
    return (
      <div className="min-h-[60vh]">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingCart className="size-7 text-[#ff7f24]" />
          <h1 className="font-montserrat font-bold text-2xl text-[#0d0d0d]">
            Shopping Cart
          </h1>
        </div>

        <div className="flex flex-col items-center justify-center py-24 gap-6 bg-white rounded-2xl shadow-sm">
          <div className="size-20 rounded-full bg-[#f0f4ff] flex items-center justify-center">
            <ShoppingCart className="size-9 text-[#0B51FF]" />
          </div>
          <div className="text-center">
            <h2 className="font-montserrat font-bold text-xl text-[#0d0d0d]">
              Your cart is empty
            </h2>
            <p className="font-montserrat text-sm text-[#888] mt-2 max-w-xs mx-auto">
              Browse our course catalog and add courses you&apos;d like to
              purchase.
            </p>
          </div>
          <Link
            href={`/${locale}/courses`}
            className="flex items-center gap-2 px-6 h-12 bg-[#ff7f24] text-white font-montserrat font-semibold text-base rounded-xl hover:bg-[#e66d15] transition-colors"
          >
            Browse Courses
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  /* ─── Cart with items ──────────────────────────────────── */
  return (
    <div className="min-h-[60vh]">
      {/* Page heading */}
      <div className="flex items-center gap-3 mb-8">
        <ShoppingCart className="size-7 text-[#ff7f24]" />
        <h1 className="font-montserrat font-bold text-2xl text-[#0d0d0d]">
          Shopping Cart
        </h1>
        <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 bg-[#ff7f24] text-white font-montserrat font-bold text-sm rounded-full">
          {visibleItems.length}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left column: Course list ── */}
        <div className="lg:col-span-2 space-y-0">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-montserrat font-bold text-base text-[#0d0d0d] mb-4 pb-4 border-b border-[#f0f0f0]">
              {visibleItems.length}{" "}
              {visibleItems.length === 1 ? "Course" : "Courses"} in Your Cart
            </h2>

            <div>
              {visibleItems.map((course) => (
                <CartItemRow
                  key={course.id}
                  course={course}
                  onRemove={handleRemove}
                  removing={removing}
                />
              ))}
            </div>
          </div>

          {/* Browse more */}
          <div className="mt-4 flex items-center justify-between bg-[#f0f4ff] rounded-2xl px-6 py-4">
            <div>
              <p className="font-montserrat font-semibold text-sm text-[#0d0d0d]">
                Looking for more courses?
              </p>
              <p className="font-montserrat text-xs text-[#888] mt-0.5">
                Expand your knowledge with our full catalog
              </p>
            </div>
            <Link
              href={`/${locale}/courses`}
              className="flex items-center gap-2 px-5 h-10 bg-[#0B51FF] text-white font-montserrat font-semibold text-sm rounded-xl hover:bg-[#0940cc] transition-colors shrink-0"
            >
              Browse Courses
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* ── Right column: Order summary ── */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-28">
            <h2 className="font-montserrat font-bold text-base text-[#0d0d0d] mb-5">
              Order Summary
            </h2>

            {/* Coupon */}
            <div className="mb-5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#bbb]" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#e6e6e6] font-montserrat text-sm text-[#0d0d0d] placeholder:text-[#bbb] focus:outline-none focus:border-[#ff7f24] transition-colors"
                  />
                </div>
                <button
                  onClick={() => couponCode && setCouponApplied(true)}
                  disabled={!couponCode || couponApplied}
                  className="h-11 px-4 bg-[#0B51FF] text-white font-montserrat font-semibold text-sm rounded-xl hover:bg-[#0940cc] disabled:opacity-40 transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponApplied && (
                <div className="flex items-center justify-between mt-2">
                  <p className="font-montserrat text-xs text-green-600 font-semibold">
                    ✓ Coupon applied — 10% off
                  </p>
                  <button
                    onClick={() => {
                      setCouponApplied(false);
                      setCouponCode("");
                    }}
                    className="font-montserrat text-xs text-[#bbb] hover:text-red-500"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Price breakdown */}
            <div className="space-y-3 border-t border-[#f0f0f0] pt-4">
              <div className="flex justify-between font-montserrat text-sm">
                <span className="text-[#666]">
                  Subtotal ({visibleItems.length}{" "}
                  {visibleItems.length === 1 ? "item" : "items"})
                </span>
                <span className="text-[#0d0d0d] font-semibold">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              {savedAmount > 0 && (
                <div className="flex justify-between font-montserrat text-sm">
                  <span className="text-green-600">You save</span>
                  <span className="text-green-600 font-semibold">
                    -${savedAmount.toFixed(2)}
                  </span>
                </div>
              )}

              {couponApplied && (
                <div className="flex justify-between font-montserrat text-sm">
                  <span className="text-[#ff7f24]">Coupon (10%)</span>
                  <span className="text-[#ff7f24] font-semibold">
                    -${couponDiscount.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="flex justify-between font-montserrat border-t border-[#f0f0f0] pt-3 mt-1">
                <span className="font-bold text-[#0d0d0d] text-base">
                  Total
                </span>
                <span className="font-bold text-[#0d0d0d] text-lg">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Checkout CTA */}
            <Link
              href={`/${locale}/student/checkout`}
              className="flex items-center justify-center gap-2 w-full h-12 bg-[#ff7f24] text-white font-montserrat font-bold text-base rounded-xl hover:bg-[#e66d15] transition-colors mt-6"
            >
              Proceed to Checkout
              <ArrowRight className="size-5" />
            </Link>

            <p className="font-montserrat text-[11px] text-[#bbb] text-center mt-3 leading-relaxed">
              By completing your purchase you agree to our{" "}
              <span className="underline cursor-pointer hover:text-[#888]">
                Terms of Service
              </span>
            </p>

            {/* Security badges */}
            <div className="flex items-center justify-center gap-3 mt-4 pt-4 border-t border-[#f0f0f0]">
              <div className="flex items-center gap-1.5 text-[#888]">
                <svg
                  className="size-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                <span className="font-montserrat text-[11px]">
                  Secure Payment
                </span>
              </div>
              <div className="w-px h-4 bg-[#e6e6e6]" />
              <div className="flex items-center gap-1.5 text-[#888]">
                <svg
                  className="size-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <span className="font-montserrat text-[11px]">
                  Buyer Protected
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
