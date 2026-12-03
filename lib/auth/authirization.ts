
import { redirect } from "next/navigation";
import { getCurrentUser, type AuthUser } from "@/lib/auth/session";

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(
  role: "owner" | "staf"
): Promise<AuthUser> {
  const user = await requireAuth();

  if (user.role !== role) {
    redirect(`/dashboard/${user.role}`);
  }

  return user;
}
