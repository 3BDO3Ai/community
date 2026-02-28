import RequireAuth from "@/components/auth/require-auth";
import StudentDashboardShell from "@/components/student/StudentDashboardShell";

export const metadata = {
  title: "Student Dashboard - Delveng",
  description: "Student learning dashboard for MedAce educational platform",
};

export default async function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <StudentDashboardShell>{children}</StudentDashboardShell>
    </RequireAuth>
  );
}
