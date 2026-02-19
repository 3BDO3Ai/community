"use client"

import Image from "next/image"

export default function BuiltByEngineersSection() {
  const stats = [
    { value: "13", label: "Engineering Disciplines" },
    { value: "200–300", label: "Interactive Topics" },
    { value: "15-20", label: "Countries / Global Markets" },
    { value: "30–50", label: "Founder Mentors" },
  ]

  const features = [
    {
      icon: "/images/home-new/Frame-10.svg",
      title: "Bridge the Gap Between Theory and Practice",
      description: "Learn engineering as it's done in the real world, not just in textbooks.",
    },
    {
      icon: "/images/home-new/Frame-11.svg",
      title: "Hands-On Learning by Real Engineers",
      description: "Get guidance and insights from professionals with practical industry experience.",
    },
    {
      icon: "/images/home-new/Frame-13.svg",
      title: "Global Projects,\nReal Tools",
      description: "Work on real projects from around the world using the same standards and tools professionals use.",
    },
    {
      icon: "/images/home-new/Frame-14.svg",
      title: "Interactive, Project-Based Platform",
      description: "Engage with learning that's immersive, practical, and execution-focused.",
    },
  ]

  return (
    <section className="bg-[#f5f8ff] w-full px-5 md:px-10 lg:px-20 py-16 md:py-20 lg:py-24">
      <div className="max-w-[1280px] mx-auto flex flex-col lg:flex-row items-start justify-between gap-12 lg:gap-16">
        {/* Left Side - Content */}
        <div className="flex flex-col gap-11 w-full max-w-[510px]">
          {/* Text Content */}
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-6">
              {/* Title - Figma: 36px Bold */}
              <h2 className="font-montserrat font-bold text-[28px] md:text-[32px] lg:text-[36px] leading-[36px] md:leading-[40px] lg:leading-[44px] text-[#050c0d]">
                Built by Engineers, for Engineers
              </h2>
              {/* Description - Figma: 18px Regular, leading 28px */}
              <p className="font-montserrat font-normal text-[16px] md:text-[18px] leading-[24px] md:leading-[28px] text-[#4a5568]">
                Delveng bridges the gap between theory and real engineering practice. Built by engineers with hands-on experience, it prepares students and graduates for real-world work, while helping practicing engineers gain insights from global projects—{" "}
                <span className="font-semibold">making Delveng the Home of Experience.</span>
              </p>
            </div>

            {/* Stats Grid */}
            <div className="flex flex-col gap-8 w-full max-w-[396px]">
              {/* Row 1 */}
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex flex-col gap-1 min-w-[140px]">
                  <p className="font-montserrat font-bold text-[36px] leading-[44px] text-[#ff7f24]">
                    13
                  </p>
                  <p className="font-montserrat font-medium text-[14px] leading-[20px] text-[#4a5568]">
                    Engineering Disciplines
                  </p>
                </div>
                <div className="bg-[#d6e1ff] h-12 w-px" />
                <div className="flex flex-col gap-1">
                  <p className="font-montserrat font-bold text-[36px] leading-[44px] text-[#ff7f24]">
                    200–300
                  </p>
                  <p className="font-montserrat font-medium text-[14px] leading-[20px] text-[#4a5568]">
                    Interactive Topics
                  </p>
                </div>
              </div>

              {/* Row 2 */}
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex flex-col gap-1">
                  <p className="font-montserrat font-bold text-[36px] leading-[44px] text-[#ff7f24]">
                    15-20
                  </p>
                  <p className="font-montserrat font-medium text-[14px] leading-[20px] text-[#4a5568]">
                    Countries / Global Markets
                  </p>
                </div>
                <div className="bg-[#d6e1ff] h-12 w-px" />
                <div className="flex flex-col gap-1">
                  <p className="font-montserrat font-bold text-[36px] leading-[44px] text-[#ff7f24]">
                    30–50
                  </p>
                  <p className="font-montserrat font-medium text-[14px] leading-[20px] text-[#4a5568]">
                    Founder Mentors
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Orange CTA Button - Figma: bg-[#ff7f24] */}
          <button className="bg-[#FF7F24] border-[#C75300] border-t-[0.5px] border-r-[1.5px] border-b-[4.5px] border-l-[1.5px] border-solid rounded-[16px] shadow-[0px_2px_2px_0px_rgba(0,0,0,0.2)] px-[18px] py-[6px] hover:bg-[#C75300] transition-colors w-fit">
            <span className="font-montserrat font-semibold text-[18px] text-white capitalize">
              start learning now
            </span>
          </button>
        </div>

        {/* Right Side - Feature Cards (2x2 Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-4 w-full lg:w-[636px]">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white border-2 border-[#eceef2] rounded-[12px] p-6 flex flex-col gap-4 h-[224px]"
            >
              {/* Icon Container - Figma: bg-[#edf2ff], 40px */}
              <div className="bg-[#edf2ff] w-10 h-10 rounded-lg flex items-center justify-center">
                <div className="w-6 h-6 relative">
                  <Image
                    src={feature.icon}
                    alt={feature.title}
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                </div>
              </div>

              {/* Text Content */}
              <div className="flex flex-col gap-3">
                {/* Title - Figma: 16px SemiBold, leading 24px */}
                <h3 className="font-montserrat font-semibold text-[16px] leading-[24px] text-[#050c0d] whitespace-pre-wrap">
                  {feature.title}
                </h3>
                {/* Description - Figma: 14px Regular, leading 20px */}
                <p className="font-montserrat font-normal text-[14px] leading-[20px] text-[#4a5568]">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
