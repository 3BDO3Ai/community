'use client'

import { motion } from 'framer-motion'

export function FullPageLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/90 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6">
        {/* Spinner */}
        <motion.div
          aria-label="Loading"
          className="relative h-14 w-14"
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: 'linear',
          }}
        >
          <div className="absolute inset-0 rounded-full border-[3px] border-primary/20" />
          <div className="absolute inset-0 rounded-full border-[3px] border-primary border-t-transparent" />
        </motion.div>

        {/* Text */}
        <p className="text-sm font-medium text-gray-600 tracking-wide">
          Loading content...
        </p>
      </div>
    </div>
  )
}
