"use client";

import { Eye, EyeOff, Mail, KeyRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations, useLocale } from "next-intl";
import { useLogin } from "@/hooks/auth/useLogin";
import { useRouter, usePathname } from "@/i18n/routing";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LoginFormData {
  email: string;
  password: string;
}

export default function InstructorLoginForm() {
  const t = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [showPassword, setShowPassword] = useState(false);

  const { mutate, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = (data: LoginFormData) => {
    mutate(data);
  };

  const toggleLanguage = () => {
    const newLocale = locale === "en" ? "ar" : "en";
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <div className="min-h-screen w-full flex bg-white rounded-3xl overflow-hidden">
      {/* Left Side - Illustration */}
      <div className="hidden lg:flex w-[55%] relative items-center justify-center p-10 border-[10px] border-white rounded-3xl overflow-hidden">
        {/* Background Image */}
        <Image
          src="/images/login-bg.png"
          alt="Background"
          fill
          className="absolute inset-0 object-cover"
          priority
          sizes="(min-width: 1024px) 55vw, 0px"
        />

        {/* Content Card */}
        <div className="relative z-10 backdrop-blur-[28px] bg-white/30 border-[3px] border-white rounded-3xl p-8 max-w-[480px]">
          {/* Stats Card */}
          <div className="bg-white rounded-2xl p-5 shadow-sm mb-10 w-full">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <p className="text-sm font-medium text-[#666D80] tracking-[0.28px] uppercase mb-1">
                  SALES GROWTH
                </p>
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-[32px] font-semibold text-[#0D0D12] leading-[1.25]">
                    +29.4%
                  </span>
                  <span className="inline-flex items-center gap-1 bg-[#E7FEF8] border border-[#C6EDE5] text-[#40C4AA] text-xs font-semibold px-1 py-0.5 rounded-full h-[22px]">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8 14a.75.75 0 01-.75-.75V4.612L3.29 8.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158v9.638A.75.75 0 018 14z"
                        clipRule="evenodd"
                      />
                    </svg>
                    10.5%
                  </span>
                </div>
                <p className="text-sm text-[#666D80] tracking-[0.28px]">
                  from last week
                </p>
              </div>
              <div className="p-2 bg-white border border-[#DFE1E6] rounded-[10px] shadow-[0px_1px_2px_0px_rgba(13,13,18,0.06)] size-[40px] flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-[#0D0D12]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex bg-[#F9F9FB] border border-[#DFE1E6] rounded-[10px] overflow-hidden mb-6 h-[40px]">
              <button className="flex-1 bg-white border-r border-[#DFE1E6] text-sm font-semibold text-[#0D0D12] tracking-[0.28px] rounded-l-[10px]">
                Week
              </button>
              <button className="flex-1 border-r border-[#DFE1E6] text-sm font-medium text-[#0D0D12] tracking-[0.28px]">
                Month
              </button>
              <button className="flex-1 text-sm font-medium text-[#0D0D12] tracking-[0.28px] rounded-r-[10px]">
                Year
              </button>
            </div>

            {/* Chart with grid lines and line graph */}
            <div className="relative h-[113px] w-full">
              {/* Horizontal grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between">
                <div className="h-px bg-[#DFE1E6]" />
                <div className="h-px bg-[#DFE1E6]" />
                <div className="h-px bg-[#DFE1E6]" />
              </div>
              
              {/* Line chart */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 450 113" preserveAspectRatio="none">
                {/* Line path */}
                <path
                  d="M 18 90 L 100 76 L 171 81 L 247 67 L 318 77 L 392 46"
                  fill="none"
                  stroke="#54B6ED"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Dots */}
                <circle cx="18" cy="90" r="6" fill="#54B6ED" />
                <circle cx="100" cy="76" r="6" fill="#54B6ED" />
                <circle cx="171" cy="81" r="6" fill="#54B6ED" />
                <circle cx="247" cy="67" r="6" fill="#54B6ED" />
                <circle cx="318" cy="77" r="6" fill="#54B6ED" />
                <circle cx="392" cy="46" r="6" fill="#54B6ED" />
              </svg>
            </div>
          </div>

          {/* Text Content */}
          <div className="text-center">
            <h2 className="text-[32px] font-semibold text-[#0D0D0D] leading-[1.2] mb-4 font-['Montserrat',sans-serif]">
              Exceptional<br />Learning Journey
            </h2>
            <p className="text-base text-[#666D80] leading-[1.4] font-['Montserrat',sans-serif]">
              Invest in your career with our world-class programs, carefully
              designed to improve your skills and capabilities. Fuel up your
              ambitions to excel and achieve your future goals!
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex flex-col min-h-screen lg:w-[45%]">
        {/* Header with Language Switcher */}
        <div className="flex justify-end p-6">
          <button 
            onClick={toggleLanguage}
            type="button"
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2 hover:bg-gray-50 transition-colors"
          >
            <span className="text-xl text-gray-600">ع</span>
            <svg
              className="w-5 h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
              />
            </svg>
            <span className="text-sm text-gray-600">Change Language</span>
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 flex flex-col justify-center px-9 lg:px-36 pb-20">
          {/* Logo */}
          <div className="mb-8">
            <Image
              src="/images/logo.png"
              alt="MedAce Logo"
              width={168}
              height={50}
              className="h-[50px] w-auto"
            />
          </div>

          {/* Welcome Text */}
          <div className="mb-8">
            <h1 className="text-3xl font-medium text-gray-900 mb-2">
              Welcome back
            </h1>
            <p className="text-sm text-gray-400">
              Glad to see you again. Log in to your account.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-600">
                {t("Email")}
              </label>
              <div
                className={cn(
                  "flex items-center gap-4 px-4 h-[52px] bg-white border rounded-xl shadow-sm transition-colors",
                  errors.email ? "border-red-500" : "border-gray-200"
                )}
              >
                <Mail className="w-6 h-6 text-gray-400" />
                <div className="w-px h-full bg-gray-100" />
                <input
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  type="email"
                  placeholder="devonlane@gmail.com"
                  className="flex-1 outline-none text-base text-gray-900 placeholder:text-gray-400"
                />
              </div>
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-600">
                {t("Password")}
              </label>
              <div
                className={cn(
                  "flex items-center gap-4 px-4 h-[52px] bg-white border rounded-xl shadow-sm transition-colors",
                  errors.password ? "border-red-500" : "border-gray-200"
                )}
              >
                <KeyRound className="w-6 h-6 text-gray-400" />
                <div className="w-px h-full bg-gray-100" />
                <input
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="flex-1 outline-none text-base text-gray-900 placeholder:text-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-6 h-6" />
                  ) : (
                    <Eye className="w-6 h-6" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-4"
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
