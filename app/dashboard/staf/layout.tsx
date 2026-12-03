
import { requireRole } from "@/lib/auth/authirization";

export default async function StafLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("staf");

  return children;
}
