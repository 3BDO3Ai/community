"use client"

export default function SingleChannelError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="bg-white px-4 py-16 sm:px-6 lg:px-[65px]">
      <div className="mx-auto max-w-[1440px] rounded-2xl border border-[#F3D3D3] bg-[#FFF5F5] px-6 py-8 text-center">
        <h1 className="font-montserrat text-2xl font-semibold text-[#A11A1A]">Unable to load this channel</h1>
        <p className="mt-2 text-[#7A1F1F]">{error.message || "Something went wrong while loading channel details."}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    </main>
  )
}
