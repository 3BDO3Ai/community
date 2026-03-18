import Footer from "@/components/Landing/Footer"
import MainCommunityScreen from "@/components/Landing/community/MainCommunityScreen"

export const metadata = {
  title: "Community | Delveng",
  description: "Join Delveng community discussions, questions, and project sharing.",
}

export default function CommunityPage() {
  return (
    <>
      <MainCommunityScreen />
      <Footer />
    </>
  )
}