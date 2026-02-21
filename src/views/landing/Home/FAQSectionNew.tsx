"use client"

import { useState } from "react"
import Image from "next/image"

interface FAQItem {
  question: string
  answer: string
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const faqs: FAQItem[] = [
    {
      question: "How is DELVENG different from university education?",
      answer: "DELVENG bridges the gap between theory and real engineering practice. While universities focus on academic foundations, DELVENG provides hands-on experience with real-world projects, industry tools, and professional mentorship from practicing engineers.",
    },
    {
      question: "Who are the instructors and mentors?",
      answer: "Our instructors and mentors are professional engineers with years of hands-on experience in their respective fields. They bring real-world insights, industry best practices, and practical knowledge from global projects.",
    },
    {
      question: "What disciplines and topics are covered?",
      answer: "We cover 13 engineering disciplines including Mechanical (HVAC, Plumbing, Fire Fighting), Electrical (Power, Light Current, BMS), Architecture (Design, Landscape, Interior), and Civil (Structure, Infrastructure). Each discipline has 12-15 specialized courses.",
    },
    {
      question: "How does the practical task system work?",
      answer: "Our 6-step practical task system guides you through real engineering scenarios: Purpose → Foundation → The Task → Task Input → Task Steps → Practice. Each step builds on the previous one, giving you complete project experience.",
    },
    {
      question: "Is the platform suitable for beginners?",
      answer: "Yes! DELVENG is designed for students, fresh graduates, and practicing engineers at all levels. Our structured learning paths adapt to your experience level, whether you're building foundations or expanding expertise.",
    },
  ]

  return (
    <>
    <section className="bg-white content-stretch flex flex-col xl:flex-row gap-8 xl:gap-[48px] items-start justify-center px-5 md:px-10 xl:px-[80px] py-16 xl:py-[96px] relative w-full">
      <div className="content-stretch flex flex-col gap-[32px] items-start relative w-full xl:w-[420px] xl:shrink-0">
        <div className="content-stretch flex flex-col gap-[24px] items-start relative w-full">
          <div className="bg-[rgba(255,135,49,0.1)] border border-[rgba(255,127,36,0.25)] border-solid flex items-center justify-center px-[16px] py-[6px] relative rounded-[14px] shrink-0">
            <p className="font-montserrat font-semibold leading-[18px] relative shrink-0 text-[#ff7f24] text-[12px] text-center">
              Course Catalog
            </p>
          </div>
          <p className="font-montserrat font-semibold text-[32px] xl:text-[48px] leading-[40px] xl:leading-[60px] relative shrink-0 text-[#050c0d] w-full whitespace-pre-wrap">
            Frequently Asked Questions
          </p>
        </div>
        <div className="bg-[#f5f8ff] border border-[#edf2ff] border-solid content-stretch flex flex-col gap-[24px] items-start p-[24px] relative rounded-[24px] w-full">
          <div className="content-stretch flex flex-col gap-[14px] items-start relative shrink-0 w-full">
            <p className="font-montserrat font-semibold leading-[32px] text-[#151f58] text-[24px]">
              Still have questions?
            </p>
            <p className="font-montserrat font-medium leading-[28px] min-w-full relative shrink-0 text-[#4a5568] text-[18px] w-[min-content] whitespace-pre-wrap">
              Everything you need to know about DELVENG. Still have questions?
            </p>
          </div>
          <div className="bg-[#ff7f24] hover:bg-[#c75300] border-[#c75300] border-b-[4.5px] border-l-[1.5px] border-r-[1.5px] border-solid border-t-[0.5px] flex flex-col items-start overflow-clip px-[18px] py-[6px] relative rounded-[16px] shadow-[0px_2px_2px_0px_rgba(0,0,0,0.2)] shrink-0 transition-colors">
            <div className="flex gap-[0px] h-[36px] items-center justify-center p-[8px] relative shrink-0 w-full">
              <div className="capitalize flex flex-col font-inter font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-white whitespace-nowrap">
                <p className="leading-[normal]" dir="auto">
                  Contact Us
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch w-full flex-1 flex flex-col gap-[16px] items-start relative">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index
          return (
            <div
              key={index}
              className={`${
                isOpen
                  ? "bg-[#0b51ff] border-2 border-[#0b51ff] border-solid flex flex-col p-[24px] relative rounded-[12px] shrink-0 w-full"
                  : "bg-[#f5f8ff] flex flex-col items-start px-[24px] py-[8px] relative rounded-[12px] shrink-0 w-full"
              } cursor-pointer`}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            >
              <div className={`flex items-center justify-between ${isOpen ? "pb-[20px] pt-[8px]" : "py-[20px]"} relative rounded-[6px] shrink-0 w-full`}>
                <div className="flex items-center justify-start shrink-0 flex-1 min-w-0 pr-3">
                  <p className={`font-montserrat font-bold leading-[24px] relative text-[16px] text-left ${isOpen ? "text-white" : "text-[#050c0d]"}`}>
                    {faq.question}
                  </p>
                </div>
                <div className="bg-white border border-[#edf2ff] border-solid flex flex-col items-center justify-center relative rounded-[4px] shrink-0 size-[38px]">
                  <div className="relative shrink-0 size-[24px]">
                    <Image
                      src={isOpen ? "/icons/FQAup.svg" : "/icons/FQAdown.svg"}
                      alt={isOpen ? "collapse" : "expand"}
                      width={24}
                      height={24}
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>
              {isOpen && (
                <p className="font-montserrat font-medium leading-[20px] relative shrink-0 text-[14px] text-white w-full whitespace-pre-wrap">
                  {faq.answer}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>

    <section className="relative overflow-hidden w-full bg-gradient-to-b from-[#0b51ff] to-[#0026b2] px-5 md:px-10 xl:px-[80px] py-12 xl:py-[60px] flex flex-col items-center gap-8 xl:gap-[48px]">
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.15)_0,rgba(255,255,255,0.15)_1px,transparent_1px,transparent_80px)]" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.12)_0,rgba(255,255,255,0.12)_1px,transparent_1px,transparent_80px)]" />
      </div>
      <div className="max-w-[1090px] text-center flex flex-col items-center gap-[16px]">
        <h2 className="font-montserrat font-bold text-[32px] xl:text-[48px] leading-[40px] xl:leading-[60px] text-white max-w-[1004px]">
          Are You Ready for the Real Engineering Job Market?
        </h2>
        <p className="font-montserrat font-medium text-[18px] leading-[28px] text-[#d6dae1]">
          With Delveng, you become truly ready for the real engineering job market by gaining hands-on experience through structured tasks, working on real projects from global markets, and learning within an interactive system that seamlessly integrates theory with practical application.
        </p>
      </div>
      <div className="bg-[#ff7f24] hover:bg-[#c75300] border-[#c75300] border-b-[4.5px] border-l-[1.5px] border-r-[1.5px] border-solid border-t-[0.5px] flex flex-col items-start overflow-clip px-[18px] py-[6px] relative rounded-[16px] shadow-[0px_2px_2px_0px_rgba(0,0,0,0.2)] transition-colors">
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
