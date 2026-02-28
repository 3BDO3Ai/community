import Header from "@/components/Landing/Header"

export default function StudentLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      <main className="w-full">{children}</main>
    </>
  )
}
