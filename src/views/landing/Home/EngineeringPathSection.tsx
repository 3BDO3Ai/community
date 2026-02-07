"use client"

import Image from "next/image"
import { useState } from "react"

interface CategoryNode {
  icon: string
  title: string
  courses: number
}

interface DisciplineColumn {
  title: string
  icon: string
  categories: CategoryNode[]
}

export default function EngineeringPathSection() {
  const [activeFilter, setActiveFilter] = useState<"design" | "supervision">("design")
  const disciplines: DisciplineColumn[] = [
    {
      title: "Mechanical",
      icon: "/icons/mechanical.svg",
      categories: [
        { icon: "/icons/hvac.svg", title: "HVAC", courses: 12 },
        { icon: "/icons/plumbing.svg", title: "Plumbing", courses: 12 },
        { icon: "/icons/fire-fighting.svg", title: "Fire Fighting", courses: 12 },
      ],
    },
    {
      title: "Electrical",
      icon: "/icons/electrical.svg",
      categories: [
        { icon: "/icons/electrical-main.svg", title: "Electrical", courses: 12 },
        { icon: "/icons/light-current.svg", title: "Light Current", courses: 12 },
        { icon: "/icons/bms.svg", title: "BMS", courses: 12 },
      ],
    },
    {
      title: "Architecture",
      icon: "/icons/architecture.svg",
      categories: [
        { icon: "/icons/architecture-main.svg", title: "Architecture", courses: 12 },
        { icon: "/icons/landscape.svg", title: "Landscape", courses: 12 },
        { icon: "/icons/interior.svg", title: "Interior design", courses: 12 },
      ],
    },
    {
      title: "Civil",
      icon: "/icons/civil.svg",
      categories: [
        { icon: "/icons/structure.svg", title: "Structure", courses: 12 },
        { icon: "/icons/infrastructure.svg", title: "Infrastructure", courses: 12 },
        { icon: "/icons/infrastructure-dry.svg", title: "Infrastructure dry utilities", courses: 12 },
      ],
    },
  ]

  return (
    <section className="w-full px-5 md:px-10 lg:px-20 py-16 md:py-20 lg:py-24">
      {/* Header */}
      <div className="max-w-[1280px] mx-auto flex flex-col items-center gap-4 mb-8 md:mb-12">
        {/* Title - Figma: 36px Bold */}
        <h2 className="font-montserrat font-bold text-[28px] md:text-[32px] lg:text-[36px] leading-[36px] md:leading-[40px] lg:leading-[44px] text-[#050c0d] text-center">
          Choose Your Engineering Path
        </h2>
        {/* Subtitle - Figma exact text */}
        <p className="font-montserrat font-normal text-[16px] md:text-[18px] leading-[24px] md:leading-[28px] text-[#4a5568] text-center max-w-[830px]">
          Specialized courses designed by industry experts — structured to match real-world engineering roles.
        </p>
      </div>

      {/* Filter Buttons - Figma: design & supervision */}
      <div className="max-w-[1280px] mx-auto flex items-center justify-center gap-2 mb-8 md:mb-12">
        <button
          onClick={() => setActiveFilter("design")}
          className={`flex items-center gap-3 px-5 py-3 rounded-full transition-all ${
            activeFilter === "design"
              ? "bg-[#f5f8ff] border-2 border-[#0b51ff]"
              : "bg-white border border-[#eceef2]"
          }`}
        >
          <div className="w-6 h-6 relative">
            <Image
              src="/icons/ai-sheets.svg"
              alt="design"
              width={24}
              height={24}
              className="object-contain"
            />
          </div>
          <span className={`font-montserrat font-medium text-[16px] ${activeFilter === "design" ? "text-[#0b51ff]" : "text-[#4a5568]"}`}>
            design
          </span>
        </button>
        
        <button
          onClick={() => setActiveFilter("supervision")}
          className={`flex items-center gap-3 px-5 py-3 rounded-full transition-all ${
            activeFilter === "supervision"
              ? "bg-[#f5f8ff] border-2 border-[#0b51ff]"
              : "bg-white border border-[#eceef2]"
          }`}
        >
          <div className="w-6 h-6 relative">
            <Image
              src="/icons/supervision.svg"
              alt="supervision"
              width={24}
              height={24}
              className="object-contain"
            />
          </div>
          <span className={`font-montserrat font-medium text-[16px] ${activeFilter === "supervision" ? "text-[#0b51ff]" : "text-[#4a5568]"}`}>
            supervision
          </span>
        </button>
      </div>

      {/* Discipline Grid */}
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
        {disciplines.map((discipline, index) => (
          <div key={index} className="flex flex-col">
            {/* Discipline Header - Figma: positioned above cards */}
            <div className="flex items-center gap-3 bg-[#f5f8ff] rounded-lg px-5 py-3 mb-6">
              <div className="w-8 h-8 relative">
                <Image
                  src={discipline.icon}
                  alt={discipline.title}
                  width={32}
                  height={32}
                  className="object-contain"
                />
              </div>
              <span className="font-montserrat font-semibold text-[16px] text-[#050c0d]">
                {discipline.title}
              </span>
            </div>

            {/* Category Cards */}
            <div className="flex flex-col gap-3">
              {discipline.categories.map((category, catIndex) => (
                <div
                  key={catIndex}
                  className="bg-white p-[18px] rounded-[10px] shadow-[0px_4px_6px_0px_rgba(0,0,0,0.1),0px_2px_4px_0px_rgba(0,0,0,0.1)] flex items-center gap-3.5 hover:shadow-lg transition-shadow cursor-pointer h-[106px]"
                >
                  {/* Icon Container - Figma: bg-[#eceef2], 70x70px */}
                  <div className="bg-[#eceef2] w-[70px] h-[70px] rounded-[9px] flex items-center justify-center shrink-0">
                    <div className="w-12 h-12 relative">
                      <Image
                        src={category.icon}
                        alt={category.title}
                        width={48}
                        height={48}
                        className="object-contain"
                      />
                    </div>
                  </div>

                  {/* Text Content */}
                  <div className="flex flex-col gap-2">
                    {/* Category Title - Figma: 16px SemiBold, #050C0D */}
                    <h4 className="font-montserrat font-semibold text-[16px] leading-[24px] text-[#050c0d]">
                      {category.title}
                    </h4>
                    {/* Course Count - Figma: 14px Medium, with icon */}
                    <div className="flex items-center gap-1">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#4a5568]">
                        <path d="M8 1.5C4.41 1.5 1.5 4.41 1.5 8C1.5 11.59 4.41 14.5 8 14.5C11.59 14.5 14.5 11.59 14.5 8C14.5 4.41 11.59 1.5 8 1.5ZM8 13.5C4.96 13.5 2.5 11.04 2.5 8C2.5 4.96 4.96 2.5 8 2.5C11.04 2.5 13.5 4.96 13.5 8C13.5 11.04 11.04 13.5 8 13.5Z" fill="currentColor"/>
                        <path d="M8 4.5C7.72 4.5 7.5 4.72 7.5 5V7.5H5C4.72 7.5 4.5 7.72 4.5 8C4.5 8.28 4.72 8.5 5 8.5H8C8.28 8.5 8.5 8.28 8.5 8V5C8.5 4.72 8.28 4.5 8 4.5Z" fill="currentColor"/>
                      </svg>
                      <span className="font-montserrat font-medium text-[14px] leading-[20px] text-[#4a5568]">
                        {category.courses} courses
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
