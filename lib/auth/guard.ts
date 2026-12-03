
import { redirect } from "next/navigation";
import {
  getCurrentUser,
  type AuthUser,
} from "@/lib/auth/session";

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(
  allowedRoles: Array<"owner" | "staf">
): Promise<AuthUser> {
  const user = await requireAuth();

  if (!allowedRoles.includes(user.role)) {
    redirect("/dashboard");
  }

  return user;
}

export async function requireOwner(): Promise<AuthUser> {
  return requireRole(["owner"]);
}

export async function requireStaf(): Promise<AuthUser> {
  return requireRole(["staf"]);
}
