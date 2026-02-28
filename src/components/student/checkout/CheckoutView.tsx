"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight, Plus, Check, BookOpen, RefreshCw, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentCheckout, useStudentWebCheckout } from "@/hooks/student/useStudentDashboard";
import type { CheckoutPaymentChannel } from "@/types/student/dashboard.types";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SavedCard {
  id: string;
  label: string;
  expiry: string | null;
  holder: string | null;
  brand: "visa" | "mastercard" | "amex" | "other";
}

interface NewCardFormState {
  title: string;
  name: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
  makeDefault: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getBrandFromCode = (code: string): SavedCard["brand"] => {
  const lowerCode = code.toLowerCase();
  if (lowerCode.includes("visa")) return "visa";
  if (lowerCode.includes("master")) return "mastercard";
  if (lowerCode.includes("amex")) return "amex";
  return "other";
};

const mapChannelsToSavedCards = (
  channels: CheckoutPaymentChannel[]
): SavedCard[] => {
  return channels
    .filter((channel) => !channel.code.toLowerCase().includes("paypal"))
    .map((channel) => ({
      id: String(channel.id),
      label: channel.name,
      expiry: null,
      holder: channel.type,
      brand: getBrandFromCode(channel.code),
    }));
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function CardBrandBadge({ brand }: { brand: SavedCard["brand"] }) {
  if (brand === "visa") {
    return (
      <div className="flex items-center justify-center w-10 h-7 rounded border border-[#e6e6e6] bg-white px-1 shrink-0">
        <span className="font-bold text-[#1A1F71] text-sm leading-none tracking-wider">VISA</span>
      </div>
    );
  }
  if (brand === "mastercard") {
    return (
      <div className="flex items-center justify-center w-10 h-7 shrink-0">
        <div className="relative flex">
          <div className="w-5 h-5 rounded-full bg-[#EB001B]" />
          <div className="w-5 h-5 rounded-full bg-[#F79E1B] -ml-2.5" />
        </div>
      </div>
    );
  }
  if (brand === "amex") {
    return (
      <div className="flex items-center justify-center w-10 h-7 rounded bg-[#006FCF] px-1 shrink-0">
        <span className="text-white font-bold text-[10px]">AMEX</span>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center w-10 h-7 rounded border border-[#e6e6e6] bg-[#f5f5f5] shrink-0">
      <svg className="w-5 h-5 text-[#999]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    </div>
  );
}

function PaypalIcon() {
  return (
    <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none">
      <path d="M19.5 6.5c.5 1.5 0 3.5-2 5-1.5 1.2-3.5 1.5-5.5 1.5H11l-1 5H7.5L9.5 6h5c2 0 4 0 5 .5z" fill="#009CDE"/>
      <path d="M17.5 4c.5 1.5 0 3.5-2 5C14 10.2 12 10.5 10 10.5H9l-1 5H5.5L7.5 4h5c2 0 4 0 5 0z" fill="#003087"/>
    </svg>
  );
}

function SelectCircle({ selected }: { selected: boolean }) {
  return (
    <div className={`size-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
      selected ? "bg-[#23bd33] border-[#23bd33]" : "border-[#e9eaf0] bg-white"
    }`}>
      {selected && <Check className="size-3.5 text-white stroke-[3]" />}
    </div>
  );
}

function FormField({
  label, placeholder, value, onChange, maxLength, type = "text",
}: {
  label: string; placeholder: string; value: string;
  onChange: (v: string) => void; maxLength?: number; type?: string;
}) {
  return (
    <div className="flex flex-col gap-1 flex-1 min-w-0">
      <label className="font-montserrat font-semibold text-xs text-[#0d0d0d]">
        {label}<span className="text-[#dc3545] ml-0.5">*</span>
      </label>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} maxLength={maxLength}
        className="h-9 px-3 border border-[#e7eaec] rounded-lg bg-white font-montserrat text-sm
          text-[#0d0d0d] placeholder:text-[#b3b3b3] focus:outline-none focus:border-[#ff7f24] transition-colors"
      />
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CheckoutView() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale ?? "en";
  const [discountInput, setDiscountInput] = useState("");
  const [appliedDiscountId, setAppliedDiscountId] = useState<number | undefined>(undefined);

  const {
    data: checkoutData,
    isLoading: checkoutLoading,
    isError: checkoutError,
    refetch,
  } = useStudentCheckout(appliedDiscountId);
  const { mutateAsync: generateWebCheckout, isPending: isGeneratingCheckout } =
    useStudentWebCheckout();

  const savedCards = useMemo(
    () => mapChannelsToSavedCards(checkoutData?.payment_channels ?? []),
    [checkoutData?.payment_channels]
  );
  const hasPaypalOption = useMemo(
    () =>
      (checkoutData?.payment_channels ?? []).some((channel) =>
        channel.code.toLowerCase().includes("paypal")
      ),
    [checkoutData?.payment_channels]
  );
  const courses = checkoutData?.order.items ?? [];

  const [selectedId, setSelectedId] = useState<string>("paypal");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NewCardFormState>({
    title: "", name: "", cardNumber: "", expiry: "", cvc: "", makeDefault: false,
  });

  useEffect(() => {
    if (savedCards.length > 0) {
      setSelectedId(savedCards[0].id);
      return;
    }
    if (hasPaypalOption) {
      setSelectedId("paypal");
    }
  }, [savedCards, hasPaypalOption]);

  const subtotal = checkoutData?.pricing.subtotal ?? 0;
  const couponDiscountPercent = checkoutData?.pricing.discount_percent ?? 0;
  const couponDiscountAmount = checkoutData?.pricing.discount_amount ?? 0;
  const total = checkoutData?.pricing.total ?? subtotal;
  const currency = checkoutData?.pricing.currency ?? "USD";

  const selectCard = (id: string) => { setSelectedId(id); setShowForm(false); };

  const handleCompletePayment = async () => {
    try {
      const response = await generateWebCheckout(appliedDiscountId);
      if (!response.checkout_url) {
        toast.error("Checkout link is unavailable right now");
        return;
      }
      window.location.href = response.checkout_url;
    } catch {
      toast.error("Failed to create checkout session");
    }
  };

  const handleApplyDiscount = () => {
    const parsed = Number.parseInt(discountInput.trim(), 10);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      toast.error("Enter a valid discount ID");
      return;
    }
    setAppliedDiscountId(parsed);
    toast.success("Discount applied");
  };

  const handleClearDiscount = () => {
    setDiscountInput("");
    setAppliedDiscountId(undefined);
    toast.success("Discount cleared");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">

      {/* ── Blue banner ── */}
      <div className="relative bg-[#e5ebff] overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-[221px] opacity-30 pointer-events-none">
          <svg viewBox="0 0 221 299" fill="none" className="w-full h-full">
            <path d="M111 144L151 104L191 144L151 184Z" fill="#c7d4ff" />
            <path d="M181 192L221 152L261 192L221 232Z" fill="#c7d4ff" />
            <path d="M40 221L80 181L120 221L80 261Z" fill="#c7d4ff" />
          </svg>
        </div>
        <div className="max-w-[1280px] mx-auto px-10 py-8 flex flex-col items-center gap-4">
          <h1 className="font-montserrat font-bold text-[36px] leading-[1.25] text-[#1d2026] text-center">
            Checkout
          </h1>
          <nav className="flex items-center gap-1">
            <Link href={`/${locale}`} className="font-montserrat text-base text-[#999] hover:text-[#ff7f24] transition-colors">
              Home
            </Link>
            <ChevronRight className="size-4 text-[#999] shrink-0" />
            <Link href={`/${locale}/student/dashboard/cart`} className="font-montserrat text-base text-[#999] hover:text-[#ff7f24] transition-colors">
              Shopping Cart
            </Link>
            <ChevronRight className="size-4 text-[#999] shrink-0" />
            <span className="font-montserrat font-semibold text-base text-[#0d0d0d]">Check Out</span>
          </nav>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="max-w-[1280px] mx-auto w-full px-10 py-10 flex-1">
        {checkoutError ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <AlertCircle className="size-12 text-red-400" />
            <p className="font-montserrat font-semibold text-lg text-[#0d0d0d]">Unable to load checkout data</p>
            <button onClick={() => void refetch()}
              className="flex items-center gap-2 px-5 h-10 bg-[#ff7f24] text-white font-montserrat font-semibold text-sm rounded-lg hover:bg-[#e66d15] transition-colors">
              <RefreshCw className="size-4" /> Try Again
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row items-start gap-8">

            {/* ── LEFT: Payment Method ── */}
            <div className="flex flex-col gap-4 flex-1 min-w-0 w-full">
              <h2 className="font-montserrat font-semibold text-2xl text-[#0d0d0d]">
                Payment Method
              </h2>

              <div className="bg-white border border-[#f2f2f2] rounded-2xl p-4 flex flex-col gap-4">

                {/* Saved cards */}
                <div className="flex flex-col gap-2">
                  {checkoutLoading ? (
                    <>
                      {[0, 1].map((i) => (
                        <div key={i} className="flex gap-4 items-center px-[18px] py-3 border border-[#e9eaf0]">
                          <Skeleton className="w-10 h-7 rounded shrink-0" />
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="h-4 w-12" />
                          <Skeleton className="h-4 flex-1" />
                          <Skeleton className="size-6 rounded-full shrink-0" />
                        </div>
                      ))}
                    </>
                  ) : (
                    savedCards.map((card) => {
                      const sel = selectedId === card.id && !showForm;
                      return (
                        <button key={card.id} onClick={() => selectCard(card.id)}
                          className={`flex gap-4 items-center px-[18px] py-3 border transition-colors text-left w-full ${
                            sel ? "border-[#23bd33]" : "border-[#e9eaf0] hover:border-[#ccc]"
                          }`}
                        >
                          <CardBrandBadge brand={card.brand} />
                          <span className="font-montserrat text-sm text-[#1d2026] w-40 shrink-0">
                            {card.label}
                          </span>
                          <span className="font-montserrat text-sm text-[#1d2026] w-16 shrink-0">
                            {card.expiry ?? "—"}
                          </span>
                          <span className="font-montserrat text-sm text-[#4d4d4d] flex-1 truncate">
                            {card.holder ?? "—"}
                          </span>
                          <SelectCircle selected={sel} />
                        </button>
                      );
                    })
                  )}

                  {hasPaypalOption && (
                    <button onClick={() => selectCard("paypal")}
                      className={`flex items-center justify-between px-[18px] py-3 border rounded-lg transition-colors text-left w-full ${
                        selectedId === "paypal" && !showForm ? "border-[#23bd33]" : "border-[#f2f2f2] hover:border-[#ccc]"
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <PaypalIcon />
                        <span className="font-montserrat text-xs text-[#666]">
                          You will be redirected to the PayPal site after reviewing your order.
                        </span>
                      </div>
                      <SelectCircle selected={selectedId === "paypal" && !showForm} />
                    </button>
                  )}
                </div>

                {/* Divider */}
                <div className="border-t border-[#f2f2f2]" />

                {/* Add New Card button */}
                <button onClick={() => setShowForm((v) => !v)}
                  type="button"
                  className="flex items-center justify-center gap-2 h-12 w-full border border-[#ff7f24] rounded-lg bg-white hover:bg-[#fff8f3] transition-colors"
                >
                  <Plus className="size-5 text-[#0d0d0d]" />
                  <span className="font-montserrat font-semibold text-sm text-[#0d0d0d]">Add New Card</span>
                </button>

                {/* New card form */}
                {showForm && (
                  <div className="bg-white border border-[#f2f2f2] rounded-2xl px-6 py-5 flex flex-col gap-4">
                    <h3 className="font-montserrat font-semibold text-base text-[#0d0d0d]">Add new card</h3>

                    {/* Title */}
                    <FormField label="Title" placeholder="UI/UX Designer"
                      value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />

                    {/* Name + Card number */}
                    <div className="flex gap-4">
                      <FormField label="Name" placeholder="name on card"
                        value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
                      <FormField label="Card number" placeholder="•••• •••• •••• ••••"
                        value={form.cardNumber} onChange={(v) => setForm((f) => ({ ...f, cardNumber: v }))} maxLength={19} />
                    </div>

                    {/* MM/YY + CVC */}
                    <div className="flex gap-4">
                      <FormField label="MM / YY" placeholder="MM / YY"
                        value={form.expiry} onChange={(v) => setForm((f) => ({ ...f, expiry: v }))} maxLength={5} />
                      <FormField label="CVC" placeholder="Security Code"
                        value={form.cvc} onChange={(v) => setForm((f) => ({ ...f, cvc: v }))} maxLength={4} />
                    </div>

                    {/* Make default checkbox */}
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <button type="button" onClick={() => setForm((f) => ({ ...f, makeDefault: !f.makeDefault }))}
                        className={`size-5 rounded flex items-center justify-center border-2 transition-colors shrink-0 ${
                          form.makeDefault
                            ? "bg-[#0d6efd] border-[#0a58ca] shadow-[0_1px_1px_rgba(0,0,0,0.14)]"
                            : "bg-white border-[#cdd0d5]"
                        }`}
                      >
                        {form.makeDefault && <Check className="size-3 text-white stroke-[3]" />}
                      </button>
                      <span className="font-montserrat text-sm text-[#0a1929]">make this card default</span>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* ── RIGHT: Courses + Order Summary ── */}
            <div className="flex flex-col gap-4 w-full lg:w-[536px] shrink-0">
              <h2 className="font-montserrat font-semibold text-2xl text-[#0d0d0d]">
                Courses{" "}
                <span className="text-[#ff7f24]">
                  ({checkoutLoading ? "—" : courses.length})
                </span>
              </h2>

              <div className="bg-white border border-[#f2f2f2] rounded-2xl py-6 flex flex-col gap-6">

                {/* Course list */}
                <div className="flex flex-col gap-4 px-6">
                  {checkoutLoading ? (
                    Array.from({ length: 3 }, (_, i) => (
                      <div key={i} className="flex gap-3 items-center">
                        <Skeleton className="w-[100px] h-[66px] rounded-lg shrink-0" />
                        <div className="flex flex-col gap-2 flex-1">
                          <Skeleton className="h-3 w-40" />
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                      </div>
                    ))
                  ) : courses.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 py-6">
                      <BookOpen className="size-10 text-[#c7d4ff]" />
                      <p className="font-montserrat text-sm text-[#888]">No courses in cart</p>
                      <Link href={`/${locale}/courses`}
                        className="font-montserrat font-semibold text-sm text-[#ff7f24] hover:underline">
                        Browse Courses
                      </Link>
                    </div>
                  ) : (
                    courses.map((course) => (
                      <div key={course.id} className="flex gap-3 items-center">
                        <div className="relative w-[100px] h-[66px] rounded-lg overflow-hidden shrink-0 bg-[#f0f4ff]">
                          {course.image ? (
                            <Image src={course.image} alt={course.title} fill className="object-cover" sizes="100px" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="size-6 text-[#c7d4ff]" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-3 flex-1 min-w-0">
                          <div className="flex flex-col gap-1">
                            <div className="flex gap-1.5 items-center flex-wrap">
                              <span className="font-montserrat font-normal text-sm text-[#999]">Course by:</span>
                              <span className="font-montserrat text-sm text-[#4d4d4d]">
                                {course.instructor_name ?? "—"}
                              </span>
                            </div>
                            <p className="font-montserrat font-medium text-sm text-[#0d0d0d] line-clamp-2 leading-[1.25]">
                              {course.title}
                            </p>
                          </div>
                          <p className="font-montserrat font-semibold text-base text-[#ff7f24]">
                            ${course.price.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Divider */}
                <div className="border-t border-[#f2f2f2] mx-6" />

                <div className="px-6 flex flex-col gap-3">
                  <label className="font-montserrat font-medium text-sm text-[#0d0d0d]">
                    Discount ID (optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value)}
                      placeholder="Enter discount_id"
                      className="h-10 px-3 flex-1 border border-[#e7eaec] rounded-lg bg-white font-montserrat text-sm text-[#0d0d0d] placeholder:text-[#b3b3b3] focus:outline-none focus:border-[#ff7f24] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleApplyDiscount}
                      className="h-10 px-4 rounded-lg bg-[#0B51FF] text-white font-montserrat font-semibold text-sm hover:bg-[#0940cc] transition-colors"
                    >
                      Apply
                    </button>
                    {appliedDiscountId && (
                      <button
                        type="button"
                        onClick={handleClearDiscount}
                        className="h-10 px-4 rounded-lg border border-[#e7eaec] bg-white text-[#0d0d0d] font-montserrat font-semibold text-sm hover:bg-[#f9f9f9] transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {appliedDiscountId && (
                    <p className="font-montserrat text-xs text-[#11a75c]">
                      Applied discount_id: {appliedDiscountId}
                    </p>
                  )}
                </div>

                {/* Order Summary */}
                <div className="flex flex-col gap-4 px-6">
                  <h3 className="font-montserrat font-medium text-xl text-[#0d0d0d] leading-[1.5]">
                    Order Summary
                  </h3>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between text-base">
                      <span className="font-montserrat font-normal text-[#666]">Subtotal</span>
                      {checkoutLoading ? <Skeleton className="h-5 w-24" /> : (
                        <span className="font-montserrat font-medium text-[#0d0d0d]">
                          ${subtotal.toFixed(2)} {currency}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-base">
                      <span className="font-montserrat font-normal text-[#666]">Coupon Discount</span>
                      {checkoutLoading ? <Skeleton className="h-5 w-16" /> : (
                        <span className="font-montserrat font-medium text-[#0d0d0d]">
                          {couponDiscountPercent > 0 ? `-${couponDiscountPercent}%` : "$0.00"}
                        </span>
                      )}
                    </div>

                    {couponDiscountAmount > 0 && (
                      <div className="flex items-center justify-between text-base">
                        <span className="font-montserrat font-normal text-[#666]">Discount Amount</span>
                        <span className="font-montserrat font-medium text-[#0d0d0d]">
                          -${couponDiscountAmount.toFixed(2)} {currency}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-[#f2f2f2]" />

                    <div className="flex items-center justify-between">
                      <span className="font-montserrat font-medium text-2xl text-[#0d0d0d] leading-[1.5]">Total:</span>
                      {checkoutLoading ? <Skeleton className="h-7 w-36" /> : (
                        <span className="font-montserrat font-semibold text-2xl text-[#0d0d0d] leading-[1.5]">
                          ${total.toFixed(2)} {currency}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="px-6">
                  <button
                    type="button"
                    onClick={() => void handleCompletePayment()}
                    disabled={isGeneratingCheckout || checkoutLoading || courses.length === 0}
                    className="w-full h-14 bg-[#ff7f24] hover:bg-[#e66d15] active:bg-[#cc5e10] text-white
                      font-montserrat font-semibold text-lg rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isGeneratingCheckout ? "Redirecting..." : "Complete Payment"}
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <footer className="border-t border-[#f5f5f5]">
        <div className="max-w-[1280px] mx-auto px-10 h-[60px] flex items-center justify-center">
          <p className="font-montserrat font-medium text-sm text-[#6e7485] text-center">
            © {new Date().getFullYear()} - Delveng. All rights reserved
          </p>
        </div>
      </footer>
    </div>
  );
}
