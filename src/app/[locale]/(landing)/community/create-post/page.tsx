import Footer from "@/components/Landing/Footer"
import NewPostCreationPage from "@/components/Landing/community/NewPostCreationPage"

export const metadata = {
  title: "Create Post | Delveng Community",
  description: "Create a new community post with channel, topic, tags, and detailed context.",
}

export default function CommunityCreatePostPage() {
  return (
    <>
      <NewPostCreationPage />
      <Footer />
    </>
  )
}
