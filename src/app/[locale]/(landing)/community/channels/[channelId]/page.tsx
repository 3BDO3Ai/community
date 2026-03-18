import type { Metadata } from "next"
import SingleChannelScreen from "@/components/Landing/community/SingleChannelScreen"

type SingleChannelPageProps = {
  params: Promise<{ locale: string; channelId: string }>
}

export async function generateMetadata({ params }: SingleChannelPageProps): Promise<Metadata> {
  const { channelId } = await params
  return {
    title: `${decodeURIComponent(channelId)} | Delveng Community`,
    description: "Community channel details, posts, members, and activity.",
  }
}

export default async function SingleChannelPage({ params }: SingleChannelPageProps) {
  const { channelId } = await params
  return <SingleChannelScreen channelSlug={decodeURIComponent(channelId)} />
}
