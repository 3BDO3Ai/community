"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useTranslations } from "next-intl"

export default function Hero() {
  const t = useTranslations("home")
  return (
    <section className="relative w-full min-h-[90vh] overflow-hidden">
      {/* Background Image / GIF */}
      <Image
        src="/images/hero.gif"
        alt="Hero background"
        fill
        priority
        className="object-cover"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/80" />

      {/* Content */}
      <div className="relative z-10  h-[90vh]">
        <div className="flex items-center h-full">
          <div className="container mx-auto px-4 md:px-8">
            <div className="max-w-2xl text-center md:text-left">
              <div className="flex items-center justify-center max-w-lg mb-4">
                <Image
                  src="/images/delving-charcater.png"
                  alt={"image"}
                  width={50}
                  height={60}
                />
              </div>
              {/* Heading */}
              <h1
                className="text-white font-bold leading-tight
              text-3xl sm:text-4xl md:text-5xl xl:text-6xl"
              >
                {t("heroTitle")}
              </h1>
              {/* Description */}
              <p
                className="mt-4 text-white/80
              text-sm sm:text-base md:text-lg"
              >
                {t("heroSubtitle")}
              </p>

              {/* Actions */}
              <div
                className="mt-12 flex flex-col sm:flex-row gap-3 sm:gap-4
              justify-center md:justify-start"
              >
                <Button className="w-full sm:w-auto md:w-56">
                  {t("getStartedCTA")}
                </Button>

                <Button variant="outline" className="w-full sm:w-auto md:w-56 border-white text-white hover:bg-white hover:text-black">
                  {t("exploreCoursesCTA")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
