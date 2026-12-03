
import { requireAuth } from "@/lib/auth/authirization";
import DashboardShell from "@/components/dashboard/Shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  return (
    <DashboardShell user={user}>
      {children}
    </DashboardShell>
  );
}
