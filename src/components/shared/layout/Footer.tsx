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
    <footer className="bg-[#050c0d] w-full px-5 md:px-10 xl:px-[80px] pt-[32px] pb-[36px]">
      <div className="max-w-[1280px] mx-auto">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1fr_auto_auto_auto] gap-10 xl:gap-[116px] py-[32px] w-full">
          {/* Brand Column */}
          <div className="sm:col-span-2 xl:col-span-1 flex flex-col gap-[24px]">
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
              {[
                { icon: FaLinkedinIn, href: "https://www.linkedin.com/company/delveng-llc/?viewAsMember=true" },
                { icon: FaFacebookF, href: "https://www.facebook.com/profile.php?id=61554502213661" },
                { icon: FaYoutube, href: "https://www.youtube.com/@Delveng" },
                { icon: FaInstagram, href: "https://www.instagram.com/delveng_engineering/" },
                { icon: FaTiktok, href: "https://www.tiktok.com/@delveng.com" },
              ].map(({ icon: Icon, href }, index) => (
                <a
                  key={index}
                  href={href}
                  className="w-9 h-9 rounded-[8px] bg-[rgba(255,255,255,0.05)] flex items-center justify-center text-white hover:bg-[rgba(255,255,255,0.15)] transition-colors"
                  aria-label="social link"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Disciplines Column */}
          <div className="flex flex-col gap-[16px] items-start">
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
          <div className="flex flex-col gap-[16px] items-start">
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
          <div className="flex flex-col gap-[16px] items-start">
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
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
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
