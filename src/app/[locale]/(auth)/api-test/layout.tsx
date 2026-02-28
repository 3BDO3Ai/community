import RequireAuth from "@/components/auth/require-auth";

export const metadata = {
  title: "API Test - Delveng",
  description: "API endpoint testing tool for development",
};

export default async function ApiTestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-[#f2f2f2]">
        <div className="max-w-[1280px] mx-auto px-10 py-10">
          {children}
        </div>
      </div>
    </RequireAuth>
  );
}
