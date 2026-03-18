"use client"

import { useEffect } from "react"

export default function CommunityPostDetailsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="bg-[var(--primary-50)] px-4 py-20 sm:px-6 lg:px-[65px]">
      <div className="mx-auto max-w-3xl rounded-[24px] border border-[#D6DAE1] bg-white p-8 text-center shadow-[0_8px_30px_rgba(0,0,0,0.05)] sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--secondary)]">
          Post details unavailable
        </p>
        <h1 className="mt-3 font-montserrat text-3xl font-bold text-[#101828]">
          The selected post could not be loaded.
        </h1>
        <p className="mt-4 text-base leading-7 text-[#4A5568]">
          Try reloading the page. If the problem continues, check API connectivity and environment variables.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 rounded-2xl border-x-[1.5px] border-b-[4.5px] border-t-[0.5px] border-[#0037D6] bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_25px_rgba(0,0,0,0.1)]"
        >
          Try again
        </button>
      </div>
    </section>
  )
}
