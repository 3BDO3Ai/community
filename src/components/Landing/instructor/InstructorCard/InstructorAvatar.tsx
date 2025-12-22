import Image from 'next/image'
import { useState } from 'react'

export function InstructorAvatar({
  src,
  size = 90,
  alt,
}: {
  src?: string
  size?: number
  alt: string
}) {
  const [loading, setLoading] = useState(true)

  return (
    <div
      className="rounded-2xl p-1"
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(135deg,#FF861E,#0B51FF)',
      }}
    >
      <div className="bg-white rounded-2xl overflow-hidden relative w-full h-full flex items-center justify-center">
        {loading && src && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <span className="w-5 h-5 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            className="object-cover"
            onLoad={() => setLoading(false)}
          />
        ) : (
          <svg
            className="w-8 sm:w-10 h-8 sm:h-10 text-blue-500"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>
    </div>
  )
}
