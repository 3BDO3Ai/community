import RequireAuth from "@/components/auth/require-auth"
import InstructorLayoutWrapper from "@/components/admin/dashboard-layout/InstructorLayoutWrapper"
import StyledComponentsRegistry from "@/lib/registry"

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  return (
    <RequireAuth>
      <StyledComponentsRegistry>
        <InstructorLayoutWrapper locale={locale}>
          {children}
        </InstructorLayoutWrapper>
      </StyledComponentsRegistry>
    </RequireAuth>
  )
}
