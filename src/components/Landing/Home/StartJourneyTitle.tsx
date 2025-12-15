import React from 'react'

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function StartJourneyTitle() {
  return (
    <div>
         <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.15 }
            }
          }}
          className="flex flex-col items-center lg:items-start text-center lg:text-left gap-6"
        >
          {/* Badge */}
          <Link
            href="#"
            className="
              inline-flex items-center
              rounded-full
              bg-orange-50
              px-4 py-2
              text-sm
              font-medium
              text-primary
            "
          >
            Electrical Engineering
          </Link>

          {/* Title */}
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            className="
              text-3xl sm:text-4xl xl:text-5xl
              font-bold
              leading-tight
              text-foreground
            "
          >
            A Complete <span className="text-primary">Learning</span>
            <br />& <span className="text-primary">Career</span> Journey
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            className="
              max-w-xl
              text-base sm:text-lg
              text-secondary-foreground
              leading-relaxed
            "
          >
            Our platform supports students, graduates, and professionals at
            every stage to achieve their educational and career goals.
          </motion.p>

          {/* CTA */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
          >
            <Button asChild fullWidth className="md:w-56">
              <Link href="/en/courses">Start Now</Link>
            </Button>
          </motion.div>
        </motion.div>

    </div>
  )
}
