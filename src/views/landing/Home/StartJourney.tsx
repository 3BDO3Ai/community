"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import StartJourneyTitle from "@/components/Landing/Home/StartJourneyTitle"

export default function StartJourney() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      viewport={{ once: true }}
      className="w-full bg-white"
    >
      <div
        className=" 
          min-h-[70vh]
          grid grid-cols-1 lg:grid-cols-2
          items-center
          gap-12
        "
      >
        {/* ---------- LEFT CONTENT ---------- */}
        <StartJourneyTitle />

        {/* ---------- RIGHT VISUAL ---------- */}
        <div className="relative w-full h-65 sm:h-85 lg:hidden">
          <Image
            src="/images/courseTrack.png"
            alt="course track"
            fill
            priority
            className="object-contain"
          />
        </div>

        {/* Desktop */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="relative hidden lg:flex h-[420px]"
        >
          {/* Character */}
          <div className="absolute left-[15%] z-20 w-[165px] h-75">
            <Image
              src="/images/characterMove.gif"
              alt="motion"
              fill
              className="object-cover"
            />
          </div>

          {/* Track */}
          <div className="relative w-full h-full">
            <Image
              src="/images/courseTrack.png"
              alt="track"
              fill
              className="object-fill"
            />
          </div>
        </motion.div>
      </div>
    </motion.section>
  )
}
