"use client"

import Image from "next/image"
import { useState } from "react"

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
    <>
    <section className="bg-white px-[80px] py-[96px]">
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col gap-[48px] items-start">
        <div className="flex flex-col gap-[20px] items-start max-w-[940px] w-full">
          <div className="bg-[rgba(255,135,49,0.1)] border border-[rgba(255,127,36,0.25)] border-solid flex items-center justify-center px-[16px] py-[6px] relative rounded-[14px] shrink-0">
            <p className="font-montserrat font-semibold leading-[18px] relative shrink-0 text-[#ff7f24] text-[12px] text-center">
              Sample Practical Task
            </p>
          </div>
          <p className="font-montserrat font-bold leading-[52.8px] min-w-full relative shrink-0 text-[#050c0d] text-[48px] tracking-[-1.2px] w-[min-content] whitespace-pre-wrap">
            <span>How Delveng Delivers Interactive </span>
            <span className="text-[#0b51ff]">Engineering Experience? </span>
          </p>
        </div>
        <div className="flex flex-col lg:flex-row gap-[32px] items-stretch w-full">
          <div className="flex flex-col items-start justify-center w-full flex-1 order-2 lg:order-1">
            <div className="grid grid-cols-[minmax(320px,1fr)_56px_minmax(320px,1fr)] gap-x-[16px] gap-y-[48px] w-full">
              <StepCard step={steps[0]} />
              <ArrowConnector direction="right" />
              <StepCard step={steps[1]} />

              <div aria-hidden />
              <div aria-hidden />
              <ArrowConnector direction="down" wrapperClassName="col-start-3" />

              <StepCard step={steps[3]} />
              <ArrowConnector direction="left" />
              <StepCard step={steps[2]} />

              <ArrowConnector direction="down" wrapperClassName="col-start-1" />
              <div aria-hidden />
              <div aria-hidden />

              <StepCard step={steps[4]} />
              <ArrowConnector direction="right" />
              <StepCard step={steps[5]} />
            </div>
          </div>
          <div className="bg-[#1e1e1e] flex flex-col h-[566px] items-center justify-center relative rounded-[24px] shrink-0 w-full max-w-[612px] order-1 lg:order-2 overflow-hidden">
            <Image
              src="/images/hero.gif"
              alt="Delveng learning preview"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 612px"
            />
          </div>
        </div>
        <div className="mt-[32px] bg-[#ff7f24] border-[#c75300] border-b-[4.5px] border-l-[1.5px] border-r-[1.5px] border-solid border-t-[0.5px] flex flex-col items-start overflow-clip px-[18px] py-[6px] relative rounded-[16px] shadow-[0px_2px_2px_0px_rgba(0,0,0,0.2)] shrink-0">
          <div className="flex gap-[0px] h-[36px] items-center justify-center p-[8px] relative shrink-0 w-full">
            <div className="capitalize flex flex-col font-inter font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-white whitespace-nowrap">
              <p className="leading-[normal]" dir="auto">
                start learning now
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </section>

    <section className="bg-[var(--Primary-Blue-50,#F5F8FF)] w-full px-[80px] py-[96px] flex flex-col items-center gap-[24px]">
      <div className="bg-[rgba(255,135,49,0.1)] border border-[rgba(255,127,36,0.25)] border-solid flex items-center justify-center px-[16px] py-[6px] relative rounded-[14px] shrink-0">
        <p className="font-montserrat font-semibold leading-[18px] relative shrink-0 text-[#ff7f24] text-[12px] text-center">
          Built for Real Engineers
        </p>
      </div>
      <p className="font-montserrat font-bold leading-[44px] relative shrink-0 text-[#050c0d] text-[36px] text-center">
        <span>why Choose </span>
        <span className="text-[#ff7f24]">Us</span>
      </p>
    </section>

    <section className="bg-[var(--Primary-Blue-50,#F5F8FF)] w-full px-[80px] py-[48px] flex flex-col items-center gap-[32px]">
      <div className="flex gap-[48px] items-center justify-center w-full">
        <FlipCard number="01" title="Practical, Job-Ready Learning" backText="Learn complex engineering concepts in your native language, with Arabic-first explanations and English technical terms — localized, not translated." />
        <FlipCard number="02" title="Track Your Market Value" backText="Learn complex engineering concepts in your native language, with Arabic-first explanations and English technical terms — localized, not translated." />
      </div>
      <div className="flex gap-[48px] items-center justify-center w-full">
        <FlipCard number="03" title="Career-Relevant Certification Paths" backText="Learn complex engineering concepts in your native language, with Arabic-first explanations and English technical terms — localized, not translated." />
        <FlipCard number="04" title="Specialized Engineering Topics" backText="Learn complex engineering concepts in your native language, with Arabic-first explanations and English technical terms — localized, not translated." />
      </div>
    </section>

    <section className="bg-[var(--Primary-Blue-50,#F5F8FF)] w-full px-[80px] py-[96px] flex items-center justify-center">
      <div className="bg-[#ff7f24] border-[#c75300] border-b-[4.5px] border-l-[1.5px] border-r-[1.5px] border-solid border-t-[0.5px] flex flex-col items-start overflow-clip px-[18px] py-[6px] relative rounded-[16px] shadow-[0px_2px_2px_0px_rgba(0,0,0,0.2)] shrink-0">
        <div className="flex gap-[0px] h-[36px] items-center justify-center p-[8px] relative shrink-0 w-full">
          <div className="capitalize flex flex-col font-inter font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-white whitespace-nowrap">
            <p className="leading-[normal]" dir="auto">
              start learning now
            </p>
          </div>
        </div>
      </div>
    </section>
    </>
  )
}

interface StepCardProps {
  step: Step
}

const StepCard = ({ step }: StepCardProps) => {
  return (
    <div className="bg-[#f5f8ff] border border-[#edf2ff] rounded-[8px] px-[20px] py-[20px] flex flex-col gap-[8px] min-h-[156px] shadow-[0px_12px_30px_rgba(10,42,105,0.08)] w-full">
      <p className="font-montserrat font-semibold text-[14px] leading-[20px]">
        <span className="text-[#ff7f24]">Step {step.number}&nbsp; </span>
        <span className="text-[#050c0d]">{step.title}</span>
      </p>
      <p className="font-montserrat font-normal text-[14px] leading-[20px] text-[#4a5568]">
        {step.description}
      </p>
    </div>
  )
}

interface ArrowConnectorProps {
  direction: "right" | "left" | "down"
  wrapperClassName?: string
}

const ArrowConnector = ({ direction, wrapperClassName = "" }: ArrowConnectorProps) => {
  const isVertical = direction === "down"
  const rotation = direction === "left" ? 180 : 0
  const length = 64
  const strokeWidth = 2.5

  const alignment = isVertical
    ? "justify-center"
    : direction === "right"
    ? "justify-start"
    : "justify-end"

  const offsetClass = isVertical
    ? "-mt-[32px] -mb-[32px]"
    : direction === "right"
    ? "-ml-[5px]"
    : "-mr-[5px]"

  return (
    <div
      className={`flex items-center self-center w-full ${alignment} ${offsetClass} ${wrapperClassName}`}
      style={isVertical ? { height: `${length}px` } : undefined}
      aria-hidden
    >
      {isVertical ? (
        <svg width="8" height={length} viewBox={`0 0 8 ${length}`} fill="none">
          <path d={`M4 0V${length - 10}`} stroke="#FF7F24" strokeWidth={strokeWidth} strokeLinecap="round" />
          <path d={`M4 ${length}L1 ${length - 8}H7L4 ${length}`} fill="#FF7F24" />
        </svg>
      ) : (
        <svg
          width={length}
          height="8"
          viewBox={`0 0 ${length} 8`}
          fill="none"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <path d={`M0 4H${length - 10}`} stroke="#FF7F24" strokeWidth={strokeWidth} strokeLinecap="round" />
          <path d={`M${length} 4L${length - 8} 1V7L${length} 4Z`} fill="#FF7F24" />
        </svg>
      )}
    </div>
  )
}

interface FlipCardProps {
  number: string
  title: string
  backText: string
}

const FlipCard = ({ number, title, backText }: FlipCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <div className="h-[240px] w-[350px] relative" style={{ perspective: '1000px' }}>
      <div
        className="absolute inset-0 w-full h-full transition-transform duration-700"
        style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)', transformStyle: 'preserve-3d' }}
        onMouseEnter={() => setIsFlipped(true)}
        onMouseLeave={() => setIsFlipped(false)}
      >
        {/* Front */}
        <div className="absolute inset-0 w-full h-full bg-[#edf2ff] border border-[#a6c0ff] border-solid rounded-[12px] flex flex-col gap-[36px] items-start justify-center pb-[40px] pt-[32px] px-[32px]" style={{ backfaceVisibility: 'hidden' }}>
          <p className="font-montserrat font-semibold leading-[60px] text-[#0b51ff] text-[48px]">{number}</p>
          <p className="font-montserrat font-medium leading-[32px] text-[#050c0d] text-[24px] w-full whitespace-pre-wrap">{title}</p>
        </div>
        {/* Back */}
        <div className="absolute inset-0 w-full h-full bg-[#151f58] rounded-[12px] flex flex-col items-start pb-[40px] pt-[32px] px-[32px] justify-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
          <p className="font-montserrat font-medium leading-[28px] text-white text-[18px] w-full whitespace-pre-wrap">{backText}</p>
        </div>
      </div>
    </div>
  )
}
