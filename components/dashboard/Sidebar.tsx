
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Package,
  ClipboardList,
  ChartNoAxesCombined,
  Settings,
  Store,
  X,
  Sparkles,
  Wallet,
  History,
} from "lucide-react";

interface Props {
  role: "owner" | "staf";
  open: boolean;
  onClose: () => void;
}

const ownerMenus = [
  {
    title: "MENU UTAMA",
    items: [
      {
        name: "Dashboard",
        href: "/dashboard/owner",
        icon: LayoutDashboard,
      },
      {
        name: "Data Staf",
        href: "/dashboard/owner/staf",
        icon: Users,
      },
      {
        name: "Produk",
        href: "/dashboard/owner/produk",
        icon: Package,
      },
      {
        name: "Transaksi",
        href: "/dashboard/owner/transaksi",
        icon: ShoppingCart,
      },
      {
        name: "Laporan",
        href: "/dashboard/owner/laporan",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "LAINNYA",
    items: [
      {
        name: "Riwayat",
        href: "/dashboard/owner/riwayat",
        icon: History,
      },
      {
        name: "Pengaturan",
        href: "/dashboard/owner/pengaturan",
        icon: Settings,
      },
    ],
  },
];

const stafMenus = [
  {
    title: "MENU UTAMA",
    items: [
      {
        name: "Dashboard",
        href: "/dashboard/staf",
        icon: LayoutDashboard,
      },
      {
        name: "Produk",
        href: "/dashboard/staf/produk",
        icon: Package,
      },
      {
        name: "Transaksi",
        href: "/dashboard/staf/transaksi",
        icon: ShoppingCart,
      },
      {
        name: "Riwayat Transaksi",
        href: "/dashboard/staf/riwayat",
        icon: History,
      },
    ],
  },
];

export default function DashboardSidebar({
  role,
  open,
  onClose,
}: Props) {
  const pathname = usePathname();

  const menus = role === "owner" ? ownerMenus : stafMenus;

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-[270px] flex-col
          border-r border-violet-100
          bg-white
          shadow-xl shadow-violet-100/40
          transition-transform duration-300
          lg:sticky lg:top-0 lg:h-screen
          lg:translate-x-0 lg:shadow-none
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* Logo */}
        <div className="flex h-[76px] items-center justify-between border-b border-violet-100 px-6">
          <Link
            href={`/dashboard/${role}`}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-400 text-white shadow-lg shadow-violet-200">
              <Store size={23} />
            </div>

            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-800">
                POS<span className="text-violet-500">.Manga</span>
              </h1>
              <p className="text-[10px] font-medium tracking-widest text-slate-400">
                MANAGEMENT SYSTEM
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-violet-50 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Profile mini card */}
        <div className="mx-4 mt-5 rounded-2xl bg-gradient-to-br from-violet-50 via-pink-50 to-blue-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-pink-400 text-sm font-bold text-white">
              {role === "owner" ? "OW" : "ST"}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-700">
                {role === "owner" ? "Owner Panel" : "Staf Panel"}
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Welcome back!
              </p>
            </div>

            <Sparkles
              size={17}
              className="ml-auto shrink-0 text-violet-400"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {menus.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-400">
                {group.title}
              </p>

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const active =
                    pathname === item.href ||
                    (item.href !== `/dashboard/${role}` &&
                      pathname.startsWith(item.href + "/"));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`
                        group flex items-center gap-3
                        rounded-xl px-3 py-3
                        text-sm font-semibold
                        transition-all duration-200
                        ${
                          active
                            ? "bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg shadow-violet-200"
                            : "text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                        }
                      `}
                    >
                      <Icon
                        size={19}
                        className={
                          active
                            ? "text-white"
                            : "text-slate-400 group-hover:text-violet-500"
                        }
                      />

                      <span>{item.name}</span>

                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom decoration */}
        <div className="p-4">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-pink-400 p-4 text-white">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles size={17} />
              <span className="text-xs font-bold">
                Keep Growing!
              </span>
            </div>

            <p className="text-[11px] leading-relaxed text-white/80">
              Manage your business and make every day productive.
            </p>

            <div className="mt-3 flex justify-end">
              <span className="text-xl">🌸</span>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] text-slate-400">
            POS.Manga v1.0.0
          </p>
        </div>
      </aside>
    </>
  );
}
