
import { requireAuth } from "@/lib/auth/authirization";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await requireAuth();

  redirect(`/dashboard/${user.role}`);
}
