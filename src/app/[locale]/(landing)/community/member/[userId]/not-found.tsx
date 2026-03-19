import Link from "next/link"

export default function PublicCommunityMemberNotFound() {
  return (
    <section className="bg-[var(--primary-50)] px-4 py-16 sm:px-6 lg:px-[65px]">
      <div className="mx-auto max-w-[900px] rounded-[14px] border border-[var(--gray-200)] bg-white px-6 py-10 text-center">
        <h1 className="font-montserrat text-2xl font-semibold text-[#050C0D]">Community Member Not Found</h1>
        <p className="mt-3 text-base text-[var(--gray-700)]">
          The requested member profile is unavailable or does not exist.
        </p>
        <Link
          href="/community"
          className="mt-6 inline-flex rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Community
        </Link>
      </div>
    </section>
  )
}
