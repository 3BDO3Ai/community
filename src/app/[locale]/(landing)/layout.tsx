
import Footer from "@/components/Landing/Footer"
import Header from "@/components/Landing/Header"

export default function LandingLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      <main className="w-full">{children}</main>
      <Footer  />
    </>
  )
}
