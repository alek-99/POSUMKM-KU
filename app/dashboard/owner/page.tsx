import { Suspense } from "react";
import { requireOwner } from "@/lib/auth/guard";
import LogoutButton from "@/components/LogoutButton";

async function OwnerDashboardContent() {
  const user = await requireOwner();

  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard Owner
          </h1>
          <p className="mt-2 text-slate-600">
            Selamat datang, <span className="font-medium">{user.nama}</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">{user.email}</p>
          <p className="mt-3 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
            Role: {user.role}
          </p>
        </div>

        <LogoutButton />
      </div>
    </div>
  );
}

export default function OwnerDashboard() {
  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-sm text-slate-500">
            Memuat dashboard owner...
          </div>
        }
      >
        <OwnerDashboardContent />
      </Suspense>
    </main>
  );
}
