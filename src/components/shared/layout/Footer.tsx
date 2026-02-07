"use client"

import Image from "next/image"
import Link from "next/link"

export default function Footer() {
  const disciplines = [
    "Mechanical",
    "Electrical", 
    "Civil",
    "Architecture",
    "Interior Design",
    "Landscape",
  ]

  const resources = [
    "Courses",
    "Practical Tasks",
    "Engineering Blog",
    "Community",
    "Support",
  ]

  const company = [
    "About Us",
    "Careers",
    "Contact",
    "Partners",
  ]

  const socialLinks = [
    { icon: "/icons/linkedin.svg", href: "#", label: "LinkedIn" },
    { icon: "/icons/twitter.svg", href: "#", label: "Twitter" },
    { icon: "/icons/facebook.svg", href: "#", label: "Facebook" },
    { icon: "/icons/instagram.svg", href: "#", label: "Instagram" },
    { icon: "/icons/youtube.svg", href: "#", label: "YouTube" },
  ]

  return (
    <footer className="bg-[#050c0d] w-full px-5 md:px-10 lg:px-20 py-12 md:py-16">
      <div className="max-w-[1280px] mx-auto">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 relative">
                <Image
                  src="/images/logo.svg"
                  alt="Delveng"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
              <span className="font-montserrat font-bold text-[20px] text-white">
                Delveng
              </span>
            </div>
            {/* Description */}
            <p className="font-montserrat font-normal text-[14px] leading-[20px] text-[#a0aec0] max-w-[320px]">
              The Home of Experience. Learn engineering from real projects, created by professional engineers.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-2">
              {socialLinks.map((social, index) => (
                <Link
                  key={index}
                  href={social.href}
                  className="bg-[rgba(255,255,255,0.05)] w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[rgba(255,255,255,0.1)] transition-colors"
                  aria-label={social.label}
                >
                  <div className="w-4 h-4 relative">
                    <Image
                      src={social.icon}
                      alt={social.label}
                      width={16}
                      height={16}
                      className="object-contain"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Disciplines Column */}
          <div className="flex flex-col gap-4">
            <h4 className="font-montserrat font-semibold text-[14px] leading-[20px] text-white">
              Disciplines
            </h4>
            <ul className="flex flex-col gap-3">
              {disciplines.map((item, index) => (
                <li key={index}>
                  <Link
                    href="#"
                    className="font-montserrat font-normal text-[14px] leading-[20px] text-[#a0aec0] hover:text-white transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Column */}
          <div className="flex flex-col gap-4">
            <h4 className="font-montserrat font-semibold text-[14px] leading-[20px] text-white">
              Resources
            </h4>
            <ul className="flex flex-col gap-3">
              {resources.map((item, index) => (
                <li key={index}>
                  <Link
                    href="#"
                    className="font-montserrat font-normal text-[14px] leading-[20px] text-[#a0aec0] hover:text-white transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Column */}
          <div className="flex flex-col gap-4">
            <h4 className="font-montserrat font-semibold text-[14px] leading-[20px] text-white">
              Company
            </h4>
            <ul className="flex flex-col gap-3">
              {company.map((item, index) => (
                <li key={index}>
                  <Link
                    href="#"
                    className="font-montserrat font-normal text-[14px] leading-[20px] text-[#a0aec0] hover:text-white transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-[rgba(255,255,255,0.1)] mb-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-montserrat font-normal text-[14px] leading-[20px] text-[#a0aec0]">
            © 2024 Delveng. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="#"
              className="font-montserrat font-normal text-[14px] leading-[20px] text-[#a0aec0] hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="#"
              className="font-montserrat font-normal text-[14px] leading-[20px] text-[#a0aec0] hover:text-white transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
