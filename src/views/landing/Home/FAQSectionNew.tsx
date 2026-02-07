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
    <section className="w-full px-5 md:px-10 lg:px-20 py-16 md:py-20 lg:py-24">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center gap-4 mb-12">
          <h2 className="font-montserrat font-bold text-[28px] md:text-[32px] lg:text-[36px] leading-[36px] md:leading-[40px] lg:leading-[44px] text-[#050c0d] text-center">
            Frequently Asked Questions
          </h2>
          <p className="font-montserrat font-normal text-[16px] md:text-[18px] leading-[24px] md:leading-[28px] text-[#4a5568] text-center max-w-[600px]">
            Everything you need to know about learning with Delveng
          </p>
        </div>

        {/* FAQ Items */}
        <div className="flex flex-col gap-3 max-w-[900px] mx-auto">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-[#f5f8ff] rounded-xl px-6 py-2 cursor-pointer"
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            >
              <div className="flex items-center justify-between py-5">
                {/* Question - Figma: font-bold, 16px */}
                <h3 className="font-montserrat font-bold text-[16px] leading-[24px] text-[#050c0d] pr-4">
                  {faq.question}
                </h3>
                {/* Toggle Button - Figma: bg-white, border-[#edf2ff], rounded-[4px], 38x38px */}
                <div className="bg-white border border-[#edf2ff] rounded w-[38px] h-[38px] flex items-center justify-center shrink-0">
                  <div className="w-6 h-6 relative">
                    <Image
                      src={openIndex === index ? "/icons/chevron-up.svg" : "/icons/chevron-down.svg"}
                      alt={openIndex === index ? "collapse" : "expand"}
                      width={24}
                      height={24}
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>
              {/* Answer */}
              {openIndex === index && (
                <p className="font-montserrat font-normal text-[14px] md:text-[16px] leading-[20px] md:leading-[24px] text-[#4a5568] pb-5 pt-2 border-t border-[#d6e1ff]">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
