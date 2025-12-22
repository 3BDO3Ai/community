'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

interface SplashScreenProps {
  onComplete: () => void
  duration?: number
}

export default function SplashScreen({
  onComplete,
  duration = 3000,
}: SplashScreenProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onComplete, 500)
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onComplete])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* animated background */}
          <motion.div
            className="absolute inset-0 opacity-10"
            animate={{
              background: [
                'radial-gradient(circle at 20% 50%, #FF7F24 0%, transparent 50%)',
                'radial-gradient(circle at 80% 50%, #FF7F24 0%, transparent 50%)',
              ],
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />

          <motion.div
            className="relative flex flex-col md:flex-row items-center gap-6 px-4"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {/* Text */}
            <div className="flex items-center gap-3 text-[#FF7F24]">
              <h1 className="text-4xl md:text-6xl font-light">
                DELV<span className="font-bold">ENG</span>
              </h1>
              <h2 className="text-4xl md:text-6xl font-medium">MENTORS</h2>
            </div>

            {/* Character */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Image
                src="/images/loader-instructor.svg"
                alt="Instructor"
                width={120}
                height={140}
                className="drop-shadow-lg"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
