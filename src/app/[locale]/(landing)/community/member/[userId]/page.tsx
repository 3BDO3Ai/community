import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"
import Footer from "@/components/Landing/Footer"
import PublicCommunityProfileScreen from "@/components/Landing/community/PublicCommunityProfileScreen"
import { getCommunityPublicProfilePageData } from "@/services/student/community-profile.server"

type PublicCommunityProfilePageProps = {
  params: Promise<{ locale: string; userId: string }>
}

export async function generateMetadata({ params }: PublicCommunityProfilePageProps): Promise<Metadata> {
  const { userId } = await params

  return {
    title: `Community Member ${decodeURIComponent(userId)} | Delveng`,
    description: "Public community profile showing posts, comments, and joined channels.",
  }
}

export default async function PublicCommunityProfilePage({ params }: PublicCommunityProfilePageProps) {
  const { locale, userId } = await params
  const cookieStore = await cookies()
  const token = cookieStore.get("token")?.value ?? process.env.NEXT_PUBLIC_API_TEST_TOKEN

  try {
    const data = await getCommunityPublicProfilePageData(userId, token)

    if (!data) {
      notFound()
    }

    return (
      <>
        <PublicCommunityProfileScreen locale={locale} userId={userId} data={data} />
        <Footer />
      </>
    )
  } catch {
    return (
      <>
        <section className="bg-[var(--primary-50)] px-4 py-12 sm:px-6 lg:px-[65px]">
          <div className="mx-auto max-w-[1120px] rounded-xl border border-[#F3D3D3] bg-[#FFF5F5] p-6 text-[#A11A1A]">
            Unable to load this community member profile right now.
          </div>
        </section>
        <Footer />
      </>
    )
  }
}
