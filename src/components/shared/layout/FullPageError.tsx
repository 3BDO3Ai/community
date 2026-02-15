'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export function FullPageError({
  message,
}: {
  message?: string
}) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-lg"
      >
        {/* Icon */}
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
          <AlertTriangle className="h-7 w-7 text-red-500" />
        </div>

        {/* Title */}
        <h2 className="text-xl font-semibold text-gray-900">
          Oops! Something went wrong
        </h2>

        {/* Message */}
        <p className="mt-2 text-sm text-gray-600">
          {message || 'We couldn’t load the data. Please try again.'}
        </p>

        {/* Action */}
        <Button
          className="mt-6 w-full"
          onClick={() => window.location.reload()}
        >
          Try Again
        </Button>
      </motion.div>
    </div>
  )
}
