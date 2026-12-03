
"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import type { AuthUser } from "@/lib/auth/session";

import DashboardSidebar from "./Sidebar";
import DashboardNavbar from "./Navbar";

interface Props {
  user: AuthUser;
  children: ReactNode;
}

export default function DashboardShell({
  user,
  children,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#f8f7ff]">
      {/* Sidebar */}
      <DashboardSidebar
        role={user.role}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Navbar */}
        <DashboardNavbar
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Page */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-violet-100 bg-white/70 px-5 py-4 text-center">
          <p className="text-[11px] text-slate-400">
            © {new Date().getFullYear()} POS Management.
            Made with 💜
          </p>
        </footer>
      </div>
    </div>
  );
}
