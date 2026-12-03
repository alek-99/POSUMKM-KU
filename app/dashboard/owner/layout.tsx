
import { requireRole } from "@/lib/auth/authirization";

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("owner");

  return children;
}
