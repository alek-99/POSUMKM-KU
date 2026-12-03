import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guard";

async function DashboardRedirect() {
  const user = await requireAuth();

  if (user.role === "owner") {
    return redirect("/dashboard/owner");
  }

  return redirect("/dashboard/staf");
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
          <p className="text-sm text-slate-500">Memuat dashboard...</p>
        </main>
      }
    >
      <DashboardRedirect />
    </Suspense>
  );
}
