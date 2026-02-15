"use client"

import Image from "next/image"
import Link from "next/link"
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube, FaTiktok } from "react-icons/fa6"

export default function Footer() {
  const disciplines = [
    "Mechanical",
    "Electrical",
    "Software",
    "Civil",
    "Chemical",
    "Industrial",
  ]

  const company = ["About", "Careers", "Blog"]
  const support = ["Help Center", "Contact", "FAQs", "Terms", "Privacy"]
  const bottomLinks = ["Terms of Service", "Privacy Policy", "Cookie Policy"]

  return (
    <footer className="bg-[#050c0d] w-full px-[80px] pt-[32px] pb-[36px]">
      <div className="max-w-[1280px] mx-auto">
        {/* Main Footer Content */}
        <div className="content-stretch flex gap-[116px] items-start py-[32px] relative size-full">
          {/* Brand Column */}
          <div className="lg:col-span-2 flex flex-col gap-[24px] justify-end">
            {/* Logo */}
            <div className="w-[160px] h-[48px] relative">
              <Image
                src="/images/Logo (1) 1.png"
                alt="Delveng"
                fill
                className="object-contain"
              />
            </div>
            {/* Description */}
            <p className="font-montserrat font-normal text-[16px] leading-[24px] text-[#d6dae1] max-w-[375px]">
              Practical engineering education built for job readiness. Master real-world skills through hands-on projects and industry-standard tools.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-[12px]">
              {[FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube, FaTiktok].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="w-9 h-9 rounded-[8px] bg-[rgba(255,255,255,0.05)] flex items-center justify-center text-white hover:bg-[rgba(255,255,255,0.15)] transition-colors"
                  aria-label="social link"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Disciplines Column */}
          <div className="content-stretch flex flex-col gap-[16px] h-[206px] items-start relative shrink-0 w-[228.797px]">
            <h4 className="font-montserrat font-semibold text-[14px] leading-[20px] text-white">
              Disciplines
            </h4>
            <ul className="flex flex-col gap-[10px]">
              {disciplines.map((item, index) => (
                <li key={index}>
                  <Link
                    href="#"
                    className="font-montserrat font-normal text-[14px] leading-[20px] text-[#99a1af] transition-colors hover:text-white"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Column */}
          <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-[228.797px]">
            <h4 className="font-montserrat font-semibold text-[14px] leading-[20px] text-white">
              Company
            </h4>
            <ul className="flex flex-col gap-[10px]">
              {company.map((item, index) => (
                <li key={index}>
                  <Link
                    href="#"
                    className="font-montserrat font-normal text-[14px] leading-[20px] text-[#99a1af] transition-colors hover:text-white"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Column */}
          <div className="absolute content-stretch flex flex-col gap-[16px] h-[206px] items-start left-[1107.19px] top-[32px] w-[228.813px]">
            <h4 className="font-montserrat font-semibold text-[14px] leading-[20px] text-white">
              Support
            </h4>
            <ul className="flex flex-col gap-[10px]">
              {support.map((item, index) => (
                <li key={index}>
                  <Link
                    href="#"
                    className="font-montserrat font-normal text-[14px] leading-[20px] text-[#99a1af] transition-colors hover:text-white"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-[rgba(255,255,255,0.1)] mb-[24px]" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-montserrat font-normal text-[14px] leading-[20px] text-[#99a1af]">
            © 2026 DELVENG. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {bottomLinks.map((item) => (
              <Link
                key={item}
                href="#"
                className="font-montserrat font-normal text-[14px] leading-[20px] text-[#99a1af] transition-colors hover:text-white"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
