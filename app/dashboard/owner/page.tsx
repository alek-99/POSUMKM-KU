
import Link from "next/link";
import { requireRole } from "@/lib/auth/authirization";

import {
  Wallet,
  ArrowLeftRight,
  CreditCard,
  Package,
  ShoppingCart,
  ClipboardList,
  Users,
  ChevronRight,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
} from "lucide-react";

export default async function OwnerDashboard() {
  const user = await requireRole("owner");

  const services = [
    {
      title: "Kasir",
      icon: ShoppingCart,
      color: "bg-rose-100 text-rose-600",
      href: "/dashboard/owner/transaksi",
    },
    {
      title: "Transfer",
      icon: ArrowLeftRight,
      color: "bg-sky-100 text-sky-600",
      href: "/dashboard/owner/transaksi",
    },
    {
      title: "Produk",
      icon: Package,
      color: "bg-amber-100 text-amber-600",
      href: "/dashboard/owner/produk",
    },
    {
      title: "Laporan",
      icon: ClipboardList,
      color: "bg-emerald-100 text-emerald-600",
      href: "/dashboard/owner/laporan",
    },
  ];

  const transactions = [
    {
      title: "Penjualan Produk",
      description: "Pembayaran diterima",
      amount: "+ Rp 250.000",
      time: "Hari ini",
      icon: ArrowDownLeft,
      color: "bg-pink-100 text-pink-600",
      positive: true,
    },
    {
      title: "Pembelian Stok",
      description: "Pembayaran stok produk",
      amount: "- Rp 150.000",
      time: "Hari ini",
      icon: Package,
      color: "bg-green-100 text-green-600",
      positive: false,
    },
    {
      title: "Transaksi Penjualan",
      description: "Pembayaran diterima",
      amount: "+ Rp 137.000",
      time: "Kemarin",
      icon: Receipt,
      color: "bg-indigo-100 text-indigo-600",
      positive: true,
    },
  ];

  return (
    <div className="space-y-7">

      {/* BALANCE CARD */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-5 text-white shadow-xl shadow-blue-200 sm:p-7">

        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-16 h-52 w-52 rounded-full border-[25px] border-white/5" />

        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-blue-100">
              Current Balance
            </p>

            <div className="flex">
              <span className="h-5 w-5 rounded-full bg-red-400/90" />
              <span className="-ml-2 h-5 w-5 rounded-full bg-amber-300/90" />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className="rounded bg-white/20 px-2 py-1 text-[9px] font-bold">
              IDR
            </span>

            <h2 className="text-3xl font-bold tracking-wide">
              8.500.000
            </h2>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm tracking-[0.2em] text-white/70">
            •••• •••• •••• 1474
          </div>

          <div className="mt-5 flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold">{user.nama}</p>
              <p className="mt-1 text-[10px] text-blue-100">
                POS Management Account
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-blue-100">Account Type</p>
              <p className="text-xs font-semibold capitalize">
                {user.role}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">
            Services
          </h2>

          <Link
            href="/dashboard/owner/produk"
            className="flex items-center gap-1 text-xs font-semibold text-blue-600"
          >
            See all <ChevronRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-3 sm:gap-6">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <Link
                href={service.href}
                key={service.title}
                className="group flex flex-col items-center gap-2"
              >
                <div className={`flex aspect-square w-full max-w-[68px] items-center justify-center rounded-xl transition duration-200 group-hover:-translate-y-1 group-hover:shadow-md ${service.color}`}>
                  <Icon size={25} strokeWidth={2} />
                </div>

                <span className="text-[11px] font-medium text-slate-600 sm:text-xs">
                  {service.title}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* QUICK STATISTICS */}
      <section>
        <h2 className="mb-4 text-base font-bold text-slate-800">
          Overview
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <ShoppingCart size={20} />
              </div>
              <TrendingUp size={17} className="text-emerald-500" />
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Total Transaksi
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-800">
              256
            </h3>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-purple-50 p-2.5 text-purple-600">
                <Users size={20} />
              </div>
              <TrendingUp size={17} className="text-emerald-500" />
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Total Staf
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-800">
              12
            </h3>
          </div>
        </div>
      </section>

      {/* RECENT TRANSACTIONS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">
            Recent Transactions
          </h2>

          <Link
            href="/dashboard/owner/riwayat"
            className="text-xs font-semibold text-blue-600"
          >
            See all
          </Link>
        </div>

        <div className="space-y-3">
          {transactions.map((transaction, index) => {
            const Icon = transaction.icon;

            return (
              <div
                key={index}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 transition hover:bg-slate-50 sm:p-4"
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${transaction.color}`}>
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-slate-800">
                    {transaction.title}
                  </h3>

                  <p className="mt-1 truncate text-[11px] text-slate-400">
                    {transaction.description}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className={`text-xs font-bold ${transaction.positive ? "text-emerald-500" : "text-slate-700"}`}>
                    {transaction.amount}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {transaction.time}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
