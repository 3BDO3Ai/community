import type { Metadata } from "next"
import { cookies } from "next/headers"
import Footer from "@/components/Landing/Footer"
import PostDetailsScreen from "@/components/Landing/community/PostDetailsScreen"
import { getCommunityPostDetailsPageData } from "@/services/student/community-post-details.server"

type CommunityPostDetailsPageProps = {
  params: Promise<{ locale: string; postId: string }>
}

export async function generateMetadata({ params }: CommunityPostDetailsPageProps): Promise<Metadata> {
  const { postId } = await params

  return {
    title: `Post ${decodeURIComponent(postId)} | Delveng Community`,
    description: "Post details with comments, likes, and related posts.",
  }
}

export default async function CommunityPostDetailsPage({ params }: CommunityPostDetailsPageProps) {
  const { locale, postId } = await params
  const cookieStore = await cookies()
  const token = cookieStore.get("token")?.value ?? process.env.NEXT_PUBLIC_API_TEST_TOKEN
  const isAuthenticated = Boolean(token)
  const postData = await getCommunityPostDetailsPageData(postId, token)

  return (
    <>
      <PostDetailsScreen locale={locale} data={postData} isAuthenticated={isAuthenticated} authToken={token ?? null} />
      <Footer />
    </>
  )
}
