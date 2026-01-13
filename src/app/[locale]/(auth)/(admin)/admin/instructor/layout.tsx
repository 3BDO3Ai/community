import RequireAuth from "@/components/auth/require-auth"
import AdminInstructorShell from "@/components/admin/admin-instructor-shell"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AdminInstructorShell>{children}</AdminInstructorShell>
    </RequireAuth>
  )
}
