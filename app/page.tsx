import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

async function HomeRedirect() {
  const user = await getCurrentUser();

  if (!user) {
    return redirect("/login");
  }

  return redirect(
    user.role === "owner" ? "/dashboard/owner" : "/dashboard/staf"
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
          <p className="text-sm text-slate-500">Mengarahkan...</p>
        </main>
      }
    >
      <HomeRedirect />
    </Suspense>
  );
}
