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
    <section className="w-full px-5 md:px-10 lg:px-20 py-16 md:py-20 lg:py-24 bg-[var(--Primary-Blue-50,#F5F8FF)]">
      {/* Header */}
      <div className="max-w-[1280px] mx-auto flex flex-col items-center gap-4 mb-8 md:mb-12">
        {/* Title - Figma: 36px Bold */}
        <h2 className="font-montserrat font-bold text-[36px] leading-[44px] text-[#050c0d] text-center">
          Choose Your<span className="text-[#ff7f24]"> Engineering Path</span>
        </h2>
        {/* Subtitle - Figma exact text */}
        <p className="font-montserrat font-normal text-[18px] leading-[28px] text-[#4a5568] text-center max-w-[830px]">
          Structured learning paths across core engineering fields — designed to match industry expectations, not textbooks.
        </p>
      </div>

      {/* Filter Buttons - Figma: design & supervision */}
      <div className="max-w-[1280px] mx-auto flex items-center justify-center mb-8 md:mb-12">
        <div className="bg-[var(--Primary-Blue-50,#F5F8FF)] flex gap-[6px] items-center p-[4px] relative rounded-[37px] w-full justify-center">
          <button
            onClick={() => setActiveFilter("design")}
            className={`flex items-center gap-[10px] px-[20px] py-[14px] rounded-[31px] transition-all ${
              activeFilter === "design"
                ? "bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.03)]"
                : "px-[20px] py-[10px]"
            }`}
          >
            <div className="w-6 h-6 relative">
              <Image
                src="/icons/ai-sheets-stroke-rounded 1.svg"
                alt="design"
                width={24}
                height={24}
                className="object-contain"
              />
            </div>
            <span className={`font-heebo font-normal text-[16px] ${
              activeFilter === "design" ? "text-black" : "text-[#5a5a5a]"
            }`}>
              design
            </span>
          </button>
          
          <button
            onClick={() => setActiveFilter("supervision")}
            className={`flex items-center gap-[10px] px-[20px] py-[10px] rounded-[31px] transition-all ${
              activeFilter === "supervision"
                ? "bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.03)] py-[14px]"
                : ""
            }`}
          >
            <div className="w-6 h-6 relative">
              <Image
                src="/icons/Group 32.svg"
                alt="supervision"
                width={24}
                height={24}
                className="object-contain"
              />
            </div>
            <span className={`font-heebo font-normal text-[16px] ${
              activeFilter === "supervision" ? "text-black" : "text-[#5a5a5a]"
            }`}>
              supervision
            </span>
          </button>
        </div>
      </div>

      {/* Discipline Grid */}
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
        {disciplines.map((discipline, index) => (
          <div key={index} className="bg-[#edf2ff] border-[#0b51ff] border-solid border-t-2 flex flex-col gap-[24px] items-center justify-center pb-[24px] pt-[50px] px-[24px] relative rounded-[24px] w-full">
            <div className="absolute bg-[#0037d6] border-0 border-[#edf2ff] border-solid left-[21px] rounded-[24px] top-[-26px] w-[197px]">
              <div className="flex gap-[8px] items-center px-[20px] py-[10px] relative w-full">
                <div className="relative shrink-0 size-[32px]">
                  <Image
                    src={discipline.icon}
                    alt={discipline.title}
                    width={32}
                    height={32}
                    className="object-contain"
                  />
                </div>
                <p className="font-montserrat font-semibold leading-[28px] relative shrink-0 text-[18px] text-center text-white">
                  {discipline.title}
                </p>
              </div>
            </div>
            <div className="relative rounded-bl-[6px] rounded-tl-[6px] shrink-0 w-[254.5px]">
              <div className="flex flex-col gap-[12px] items-start relative w-full">
                <div className="flex flex-col gap-[12px] items-start relative shrink-0 w-full">
                  {discipline.categories.map((category, catIndex) => (
                    <div key={catIndex} className="bg-white flex items-center p-[18px] relative rounded-[10px] shadow-[0px_4px_6px_0px_rgba(0,0,0,0.1),0px_2px_4px_0px_rgba(0,0,0,0.1)] w-full">
                      <div className="flex-[1_0_0] min-h-px min-w-px relative">
                        <div className="flex gap-[14px] items-center relative w-full">
                          <div className="bg-[#eceef2] flex items-center justify-center p-[12px] relative rounded-[9px] shrink-0 size-[70px]">
                            <Image
                              src={category.icon}
                              alt={category.title}
                              width={48}
                              height={48}
                              className="object-contain"
                            />
                          </div>
                          <div className="flex flex-row items-center self-stretch">
                            <div className="flex flex-[1_0_0] flex-col h-full items-start justify-between min-h-px min-w-px relative shrink-0">
                              <p className="font-montserrat font-semibold leading-[24px] relative text-[#101828] text-[16px] whitespace-pre-wrap">
                                {category.title}
                              </p>
                              <div className="flex gap-[4px] items-center relative shrink-0 w-full">
                                <div className="relative shrink-0 size-[16px]">
                                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#4a5568]">
                                    <path d="M8 1.5C4.41 1.5 1.5 4.41 1.5 8C1.5 11.59 4.41 14.5 8 14.5C11.59 14.5 14.5 11.59 14.5 8C14.5 4.41 11.59 1.5 8 1.5ZM8 13.5C4.96 13.5 2.5 11.04 2.5 8C2.5 4.96 4.96 2.5 8 2.5C11.04 2.5 13.5 4.96 13.5 8C13.5 11.04 11.04 13.5 8 13.5Z" fill="currentColor"/>
                                    <path d="M8 4.5C7.72 4.5 7.5 4.72 7.5 5V7.5H5C4.72 7.5 4.5 7.72 4.5 8C4.5 8.28 4.72 8.5 5 8.5H8C8.28 8.5 8.5 8.28 8.5 8V5C8.5 4.72 8.28 4.5 8 4.5Z" fill="currentColor"/>
                                  </svg>
                                </div>
                                <p className="font-montserrat font-medium leading-[20px] relative shrink-0 text-[#4a5568] text-[14px]">
                                  {category.courses} courses
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
