import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import LoginForm from "@/components/LoginForm";

async function LoginContent() {
  const user = await getCurrentUser();

  if (user) {
    redirect(
      user.role === "owner" ? "/dashboard/owner" : "/dashboard/staf"
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          POS Management
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Silakan login untuk melanjutkan
        </p>
      </div>

      <LoginForm />

      <p className="mt-8 text-center text-xs text-slate-400">
        POS Management System
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center text-sm text-slate-500">
            Memeriksa sesi login...
          </div>
        }
      >
        <LoginContent />
      </Suspense>
    </main>
  );
}
