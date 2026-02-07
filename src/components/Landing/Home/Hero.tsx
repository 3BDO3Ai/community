"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"

export default function Hero() {
  const t = useTranslations("home")
  return (
    <section className="relative w-full min-h-[screen] overflow-hidden">
      {/* Background Image with Figma Overlay */}
      <Image
        src="/images/home-new/Frame 16.png"
        alt="Hero background"
        fill
        priority
        className="object-cover"
      />
      {/* Figma Overlay: rgba(21,31,88,0.8) */}
      <div className="absolute inset-0 bg-[rgba(21,31,88,0.8)]" />

      {/* Content - Figma Exact Specs */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full px-5 md:px-10 lg:px-20 pt-[162px] pb-[120px]">
        <div className="flex flex-col items-center gap-[60px] max-w-[1200px] w-full">
          {/* Text Content */}
          <div className="flex flex-col items-center gap-6 text-center text-white w-full">
            {/* Title - Figma: 56px Bold, leading 72px */}
            <h1 className="font-montserrat font-bold text-[32px] sm:text-[40px] md:text-[48px] lg:text-[56px] leading-[40px] sm:leading-[52px] md:leading-[60px] lg:leading-[72px] text-center">
              Learn from Engineering Projects with Delveng Created by{" "}
              <span className="text-[#FF7F24]">professional Engineers</span>
            </h1>
            
            {/* Subtitle - Figma: 20px Medium, leading 30px, width 788px */}
            <p className="font-montserrat font-medium text-[16px] md:text-[18px] lg:text-[20px] leading-[24px] md:leading-[28px] lg:leading-[30px] max-w-[788px] text-center">
              Practical, industry-focused courses for Mechanical, Electrical, Civil, and Architecture engineers — designed to prepare you for the job market.
            </p>
          </div>

          {/* Figma Button - Exact 3D Style */}
          <button className="bg-[#0B51FF] border-[#0037D6] border-t-[0.5px] border-r-[1.5px] border-b-[4.5px] border-l-[1.5px] border-solid rounded-[16px] shadow-[0px_2px_2px_0px_rgba(0,0,0,0.2)] px-8 py-3 hover:bg-[#0037D6] transition-colors">
            <span className="font-montserrat font-semibold text-[18px] md:text-[20px] text-white capitalize">
              Start Training
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
