"use client"

import Image from "next/image"

interface Step {
  number: number
  title: string
  description: string
}

export default function LearningProcessSection() {
  const steps: Step[] = [
    {
      number: 1,
      title: "Purpose of Task",
      description: "Understand the impact of engineering decisions on performance, efficiency, safety, and reliability, and apply theory in real project contexts.",
    },
    {
      number: 2,
      title: "Foundation",
      description: "Build strong knowledge of core engineering principles, system behavior, and design methods that support effective analysis and decision-making.",
    },
    {
      number: 3,
      title: "The Task",
      description: "Analyze a realistic engineering scenario, apply suitable methodologies, and develop solutions aligned with industry standards and best practices.",
    },
    {
      number: 4,
      title: "Task Input",
      description: "Work with real engineering constraints, requirements, system resources, and environmental limitations.",
    },
    {
      number: 5,
      title: "Task Steps",
      description: "Choose the right method, perform analysis or simulation, verify performance, and justify decisions using data and standards.",
    },
    {
      number: 6,
      title: "Practice",
      description: "Reinforce learning through concept checks and practical questions with instant feedback linked to real-world engineering applications.",
    },
  ]

  return (
    <section className="w-full px-5 md:px-10 lg:px-20 py-16 md:py-20 lg:py-24">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center gap-4 mb-12 md:mb-16">
          {/* Badge */}
          <div className="bg-[rgba(255,135,49,0.1)] border border-[rgba(255,127,36,0.25)] rounded-[14px] px-4 py-1.5">
            <span className="font-montserrat font-semibold text-[12px] leading-[18px] text-[#ff7f24] text-center">
              Sample Practical Task
            </span>
          </div>
          {/* Title */}
          <h2 className="font-montserrat font-bold text-[28px] md:text-[32px] lg:text-[36px] leading-[36px] md:leading-[40px] lg:leading-[44px] text-[#050c0d] text-center">
            How Our Practical Tasks Work
          </h2>
        </div>

        {/* Steps Grid - Figma zigzag layout */}
        <div className="flex flex-col gap-1">
          {/* Row 1: Steps 1 & 2 with right arrow */}
          <div className="flex items-stretch gap-1">
            <StepCard step={steps[0]} />
            
            <div className="hidden md:flex items-center justify-center w-[41px] shrink-0">
              <Image
                src="/icons/arrow-right.svg"
                alt="next"
                width={41}
                height={16}
                className="object-contain"
              />
            </div>

            <StepCard step={steps[1]} />
          </div>

          {/* Arrow Down pointing to middle - Desktop only */}
          <div className="hidden md:flex justify-end pr-[calc(50%-20px)]">
            <div className="h-[41px] w-[41px] flex items-center justify-center">
              <Image
                src="/icons/arrow-down.svg"
                alt="next"
                width={16}
                height={41}
                className="object-contain"
              />
            </div>
          </div>

          {/* Row 2: Steps 4 & 3 (reversed with left arrow) */}
          <div className="flex items-stretch gap-1">
            <StepCard step={steps[3]} tall />
            
            <div className="hidden md:flex items-center justify-center w-[41px] shrink-0">
              <Image
                src="/icons/arrow-left.svg"
                alt="next"
                width={41}
                height={16}
                className="object-contain"
              />
            </div>

            <StepCard step={steps[2]} tall />
          </div>

          {/* Arrow Down pointing to bottom - Desktop only */}
          <div className="hidden md:flex justify-start pl-[calc(50%-20px)]">
            <div className="h-[41px] w-[41px] flex items-center justify-center">
              <Image
                src="/icons/arrow-down.svg"
                alt="next"
                width={16}
                height={41}
                className="object-contain"
              />
            </div>
          </div>

          {/* Row 3: Steps 5 & 6 with right arrow */}
          <div className="flex items-stretch gap-1">
            <StepCard step={steps[4]} tall />
            
            <div className="hidden md:flex items-center justify-center w-[41px] shrink-0">
              <Image
                src="/icons/arrow-right.svg"
                alt="next"
                width={41}
                height={16}
                className="object-contain"
              />
            </div>

            <StepCard step={steps[5]} tall />
          </div>
        </div>
      </div>
    </section>
  )
}

interface StepCardProps {
  step: Step
  tall?: boolean
}

function StepCard({ step, tall = false }: StepCardProps) {
  return (
    <div
      className={`bg-[#f5f8ff] border border-[#edf2ff] rounded-lg px-2 py-3.5 flex-1 flex flex-col gap-2 ${
        tall ? "h-[156px]" : ""
      }`}
    >
      {/* Step Title with Orange Label */}
      <p className="font-montserrat font-semibold text-[14px] leading-[20px]">
        <span className="text-[#ff7f24]">Step {step.number}  </span>
        <span className="text-[#050c0d]">{step.title}</span>
      </p>
      {/* Description */}
      <p className="font-montserrat font-normal text-[14px] leading-[20px] text-[#4a5568]">
        {step.description}
      </p>
    </div>
  )
}
