
import {
  ShoppingCart,
  Package,
  History,
  Sparkles,
} from "lucide-react";

import { requireRole } from "@/lib/auth/authirization";

export default async function StafDashboard() {
  const user = await requireRole("staf");

  const menus = [
    {
      title: "Transaksi Baru",
      description: "Mulai transaksi penjualan",
      icon: ShoppingCart,
      color: "bg-violet-100 text-violet-600",
    },
    {
      title: "Daftar Produk",
      description: "Lihat produk yang tersedia",
      icon: Package,
      color: "bg-pink-100 text-pink-600",
    },
    {
      title: "Riwayat Transaksi",
      description: "Periksa transaksi sebelumnya",
      icon: History,
      color: "bg-blue-100 text-blue-600",
    },
  ];

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-pink-400 p-7 text-white sm:p-10">
        <div className="relative z-10">
          <div className="mb-4 flex items-center gap-2 text-xs font-medium">
            <Sparkles size={15} />
            Staff Dashboard
          </div>

          <h1 className="text-2xl font-black sm:text-3xl">
            Welcome, {user.nama}! 🌸
          </h1>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            Selamat bekerja! Semoga aktivitas hari ini
            berjalan lancar dan menyenangkan.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-3 -top-8 text-9xl opacity-20">
          🌸
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800">
          Menu Operasional
        </h2>

        <p className="mt-1 text-xs text-slate-400">
          Pilih aktivitas yang ingin kamu lakukan.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {menus.map((menu) => {
            const Icon = menu.icon;

            return (
              <div
                key={menu.title}
                className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-100"
              >
                <div className={`mb-5 inline-flex rounded-2xl p-4 ${menu.color}`}>
                  <Icon size={25} />
                </div>

                <h3 className="font-bold text-slate-800">
                  {menu.title}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  {menu.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
