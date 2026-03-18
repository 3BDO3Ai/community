import Footer from "@/components/Landing/Footer"
import AllChannelsScreen from "@/components/Landing/community/AllChannelsScreen"

export const metadata = {
  title: "All Community Channels | Delveng",
  description: "Browse all Delveng community channels by discipline and join the discussions.",
}

export default function CommunityChannelsPage() {
  return (
    <>
      <AllChannelsScreen />
      <Footer />
    </>
  )
}
