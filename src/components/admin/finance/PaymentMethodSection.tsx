"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/Card";
import { Check } from "lucide-react";

interface PaymentMethodSectionProps {
  currentBalance: number;
  onWithdraw: () => void;
}

export function PaymentMethodSection({
  currentBalance,
  onWithdraw,
}: PaymentMethodSectionProps) {
  const t = useTranslations("paymentMethods");
  const [selectedMethod, setSelectedMethod] = useState<string>("paypal");

  return (
    <Card className="bg-white p-3 sm:p-4 border-none rounded-xl">
      <h3 
        className="font-semibold leading-[1.25] text-[#0d0d0d] mb-3 sm:mb-4 text-lg sm:text-xl" 
        style={{ fontFamily: 'Montserrat, sans-serif' }}
      >
        {t("withdrawYourMoney")}
      </h3>

      <div className="mb-4 sm:mb-6">
        <p 
          className="font-normal leading-[1.25] text-[#666] mb-3 sm:mb-4 text-xs sm:text-sm" 
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {t("paymentMethod")}
        </p>

        {/* VISA Option */}
        <div
          onClick={() => setSelectedMethod("visa")}
          className={`flex items-center gap-3 p-3 mb-3 border rounded-xl cursor-pointer transition-all ${
            selectedMethod === "visa"
              ? "border-[#FF7F24] bg-[#fff0e5]"
              : "border-gray-200 hover:border-gray-300"
          }`}
        >
          <div className="flex items-center justify-center w-6 h-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect width="24" height="24" rx="4" fill="#1A1F71" />
              <text
                x="12"
                y="16"
                textAnchor="middle"
                fill="white"
                fontSize="10"
                fontWeight="bold"
              >
                VISA
              </text>
            </svg>
          </div>
          <span className="text-sm text-gray-700 flex-1">
            4855 **** **** ****
          </span>
          {selectedMethod === "visa" && (
            <Check size={20} className="text-[#FF7F24]" />
          )}
        </div>

        {/* Mastercard Option */}
        <div
          onClick={() => setSelectedMethod("mastercard")}
          className={`flex items-center gap-3 p-3 mb-3 border rounded-xl cursor-pointer transition-all ${
            selectedMethod === "mastercard"
              ? "border-[#FF7F24] bg-[#fff0e5]"
              : "border-gray-200 hover:border-gray-300"
          }`}
        >
          <div className="flex items-center justify-center w-6 h-6">
            <div className="flex">
              <div className="w-3 h-3 rounded-full bg-red-500 opacity-80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80 -ml-2"></div>
            </div>
          </div>
          <span className="text-sm text-gray-700 flex-1">
            2855 **** **** ****
          </span>
          {selectedMethod === "mastercard" && (
            <Check size={20} className="text-[#FF7F24]" />
          )}
        </div>

        {/* PayPal Option */}
        <div
          onClick={() => setSelectedMethod("paypal")}
          className={`flex items-center gap-3 p-2.5 border rounded-xl cursor-pointer transition-all ${
            selectedMethod === "paypal"
              ? "border-[#FF7F24] bg-[#fff0e5]"
              : "border-gray-200 hover:border-gray-300"
          }`}
        >
          <div className="flex items-center justify-center w-6 h-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M7 7h10c2.76 0 5 2.24 5 5s-2.24 5-5 5h-2l-1 4H7l2-8H7l1-4z"
                fill="#003087"
              />
            </svg>
          </div>
          <span className="text-xs text-gray-600 flex-1">
            {t("redirectedToPayPal")}
          </span>
          {selectedMethod === "paypal" && (
            <Check size={20} className="text-[#FF7F24]" />
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4 mt-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p 
              className="font-semibold leading-[1.2] text-[#0d0d0d]" 
              style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '28px' }}
            >
              ${currentBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p 
              className="font-normal leading-[1.25] text-[#666] mt-1" 
              style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}
            >
              {t("currentBalance")}
            </p>
          </div>
          <button
            onClick={onWithdraw}
            className="bg-[#FF7F24] hover:bg-[#ff6f14] text-white px-6 py-2.5 rounded-lg h-10 font-semibold transition-colors"
            style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}
          >
            {t("withdrawMoney")}
          </button>
        </div>
      </div>
    </Card>
  );
}
