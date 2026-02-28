"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { DollarSign, PlayCircle, CreditCard, Star, ShoppingBag, ArrowDown, ArrowUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentFinancial } from "@/hooks/student/useStudentDashboard";
import type { PurchaseTransaction } from "@/types/student/dashboard.types";

const PURCHASES_PER_PAGE = 6;

export default function WalletView() {
  const { data: financial, isLoading } = useStudentFinancial();
  const [currentPage, setCurrentPage] = useState(1);
  const balance = financial?.wallet_balance ?? 0;
  const currency = financial?.currency ?? "USD";
  const purchases = financial?.purchase_history ?? [];
  const totalPages = Math.max(1, Math.ceil(purchases.length / PURCHASES_PER_PAGE));
  const paginatedPurchases = purchases.slice(
    (currentPage - 1) * PURCHASES_PER_PAGE,
    currentPage * PURCHASES_PER_PAGE
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  if (isLoading) {
    return <WalletSkeleton />;
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="space-y-6">
      {/* ── Balance ── */}
      <div>
        <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5] mb-6">
          Balance
        </h2>
        <div className="bg-white border border-[#f2f2f2] border-l-4 border-l-[#ff7f24] rounded-2xl p-6 flex items-center justify-between h-[112px]">
          <div className="flex flex-col gap-3">
            <p className="font-montserrat text-base text-[#999] leading-[1.4]">Your balance</p>
            <div className="flex items-center gap-1.5">
              <DollarSign className="size-[38px] text-[#ff7f24]" />
              <span className="font-montserrat font-semibold text-[28px] text-[#4d4d4d] leading-[1.5]">
                {balance.toFixed(2)} {currency}
              </span>
            </div>
          </div>
          <button className="bg-[#ff7f24] hover:bg-[#e66d15] transition-colors text-white font-montserrat font-semibold text-base px-6 h-12 rounded-lg">
            Withdraw money
          </button>
        </div>
      </div>

      {/* ── Purchase History ── */}
      <div>
        <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5] mb-6">
          Purchase History
        </h2>
        <div className="flex flex-col gap-6">
          {purchases.length > 0 ? (
            paginatedPurchases.map((tx) => (
              <PurchaseItem key={tx.id} transaction={tx} currency={currency} />
            ))
          ) : (
            <div className="bg-white rounded-2xl border border-[#f2f2f2] p-12 text-center">
              <ShoppingBag className="size-12 mx-auto text-[#ccc] mb-4" />
              <p className="font-montserrat text-base text-[#666]">
                No purchase history yet.
              </p>
            </div>
          )}
        </div>

        {purchases.length > PURCHASES_PER_PAGE && (
          <div className="mt-6 flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="h-10 px-4 rounded-lg border border-[#f2f2f2] bg-white font-montserrat text-sm text-[#4d4d4d] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#f9fafb]"
            >
              Previous
            </button>

            {pageNumbers.map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`h-10 min-w-10 px-3 rounded-lg border font-montserrat text-sm transition-colors ${
                  currentPage === page
                    ? "bg-[#ff7f24] border-[#ff7f24] text-white"
                    : "bg-white border-[#f2f2f2] text-[#4d4d4d] hover:bg-[#f9fafb]"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="h-10 px-4 rounded-lg border border-[#f2f2f2] bg-white font-montserrat text-sm text-[#4d4d4d] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#f9fafb]"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function PurchaseItemMeta({ coursesCount, amount, currency, paymentMethod }: {
  coursesCount: number;
  amount: number;
  currency: string;
  paymentMethod: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1.5">
        <PlayCircle className="size-6 text-[#4d4d4d]" />
        <span className="font-montserrat text-base text-[#4d4d4d] leading-[1.4]">
          {coursesCount} Courses
        </span>
      </div>
        <div className="flex items-center gap-1.5">
        <DollarSign className="size-6 text-[#4d4d4d]" />
        <span className="font-montserrat text-base text-[#4d4d4d] leading-[1.4]">
          {amount.toFixed(2)} {currency}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <CreditCard className="size-6 text-[#4d4d4d]" />
        <span className="font-montserrat text-base text-[#4d4d4d] leading-[1.4]">
          {paymentMethod}
        </span>
      </div>
    </div>
  );
}

function PurchaseItem({ transaction, currency }: { transaction: PurchaseTransaction; currency: string }) {
  const [expanded, setExpanded] = useState(false);
  const formattedDate = formatTransactionDate(transaction.date);

  return (
    <div className={`bg-white rounded-2xl border border-[#f2f2f2] transition-shadow ${expanded ? "shadow-[0px_6px_16px_0px_rgba(0,0,0,0.06)]" : ""}`}>
      {/* Header row */}
      <div className="flex items-center justify-between px-6 py-[23px]">
        <div className="flex flex-col gap-3">
          <p className={`font-montserrat font-medium text-[20px] leading-[1.5] ${expanded ? "text-[#ff7f24]" : "text-[#0d0d0d]"}`}>
            {formattedDate}
          </p>
          <PurchaseItemMeta
            coursesCount={transaction.courses_count}
            amount={transaction.total_amount}
            currency={transaction.currency || currency}
            paymentMethod={transaction.payment_method}
          />
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className={`
            flex items-center justify-center p-3 transition-all
            ${expanded
              ? "bg-[#ff6636] shadow-[0px_6px_20px_0px_rgba(204,82,43,0.5)]"
              : "bg-[#f5f7fa] hover:bg-[#ebedf0]"
            }
          `}
        >
          {expanded
            ? <ArrowUp className="size-6 text-white" />
            : <ArrowDown className="size-6 text-[#4d4d4d]" />
          }
        </button>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="flex items-stretch border-t border-[#f2f2f2]">
          {/* Left: course list */}
          <div className="flex-1 px-6 py-6 flex flex-col gap-6">
            {transaction.courses.map((course) => (
              <div key={course.id} className="flex items-center gap-12">
                <div className="flex items-start gap-6 flex-1">
                  <div className="relative w-[160px] h-[120px] rounded-lg overflow-hidden shrink-0 bg-[#f5f7fa]">
                    <Image
                      src={course.image || "/images/icons/default-course.png"}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-between h-[119px]">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-1.5">
                        <Star className="size-6 text-[#ff7f24] fill-[#ff7f24]" />
                        <span className="font-montserrat font-medium text-sm text-[#0d0d0d]">
                          {course.rating.toFixed(1)}
                        </span>
                        <span className="font-montserrat text-sm text-[#999] tracking-[-0.28px]">
                          ({course.reviews_count.toLocaleString()} Review)
                        </span>
                      </div>
                      <p className="font-montserrat font-medium text-base text-[#0d0d0d] leading-[1.5] line-clamp-2">
                        {course.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 font-montserrat text-sm tracking-[-0.28px]">
                      <span className="text-[#999]">Course by:</span>
                      <span className="text-[#4d4d4d]">{course.instructor}</span>
                    </div>
                  </div>
                </div>
                <p className="font-montserrat font-semibold text-[20px] text-[#ff7f24] leading-[26px] shrink-0">
                  {course.price.toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="w-px bg-[#f2f2f2] shrink-0" />

          {/* Right: payment details */}
          <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-6">
            <div className="flex flex-col gap-3 items-center">
              <p className="font-montserrat font-medium text-[24px] text-[#0d0d0d] leading-[1.5] text-center">
                {formattedDate}
              </p>
              <PurchaseItemMeta
                coursesCount={transaction.courses_count}
                amount={transaction.total_amount}
                currency={transaction.currency || currency}
                paymentMethod={transaction.payment_method}
              />
            </div>
            {(transaction.card_holder || transaction.card_last_four) && (
              <div className="flex items-center gap-8 font-montserrat text-base text-[#0d0d0d]">
                {transaction.card_holder && (
                  <span>{transaction.card_holder}</span>
                )}
                {transaction.card_last_four && (
                  <span className="font-mono">{transaction.card_last_four} **** **** ****</span>
                )}
                {transaction.card_expiry && (
                  <span>{transaction.card_expiry}</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function formatTransactionDate(dateStr: string): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }) + " at " + d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return dateStr;
  }
}

function WalletSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-10 w-32 mb-6" />
        <Skeleton className="h-[112px] rounded-2xl" />
      </div>
      <div>
        <Skeleton className="h-10 w-56 mb-6" />
        <div className="flex flex-col gap-6">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-[112px] rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
