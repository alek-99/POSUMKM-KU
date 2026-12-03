
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { AuthUser } from "@/lib/auth/session";
import { logoutAction } from "@/app/actions/auth";

import {
  Home,
  Package,
  ShoppingCart,
  UserRound,
  Search,
  Bell,
  User2Icon,
  LogOut,
} from "lucide-react";

interface Props {
  user: AuthUser;
  children: ReactNode;
}

export default function DashboardShell({ user, children }: Props) {
  const base = `/dashboard/${user.role}`;

  const menus = [
    { name: "Home", href: base, icon: Home },
    { name: "Produk", href: `${base}/produk`, icon: Package },
    { name: "Staf", href: `${base}/kasir`, icon: User2Icon },
    { name: "Profil", href: `${base}/profil`, icon: UserRound },
  ];

  const initials = user.nama
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-800">
      <div className="mx-auto min-h-screen max-w-5xl bg-white shadow-sm">

        {/* HEADER */}
        <header className="flex items-center justify-between px-5 pb-5 pt-7 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-blue-100">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.nama}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
                  {initials}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-800">
                {user.nama}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`${base}/transaksi`}
              aria-label="Cari transaksi"
              className="rounded-full p-2.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
            >
              <Search size={20} />
            </Link>

            <Link
              href={`${base}/notifikasi`}
              aria-label="Notifikasi"
              className="relative rounded-full p-2.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </Link>

            <form action={logoutAction}>
              <button
                type="submit"
                title="Logout"
                className="rounded-full p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-500"
              >
                <LogOut size={19} />
              </button>
            </form>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="min-h-[calc(100vh-160px)] px-5 pb-28 sm:px-8 sm:pb-10">
          {children}
        </main>

        {/* BOTTOM NAVIGATION */}
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-100 bg-white/95 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:hidden">
          <div className="mx-auto flex max-w-md items-center justify-around">
            {menus.map((menu) => {
              const Icon = menu.icon;

              return (
                <Link
                  key={menu.name}
                  href={menu.href}
                  className="flex min-w-0 flex-col items-center gap-1.5 px-4 py-1 text-slate-400 transition hover:text-blue-600"
                >
                  <Icon size={21} strokeWidth={2} />
                  <span className="text-[10px] font-medium">
                    {menu.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>

      </div>
    </div>
  );
}
