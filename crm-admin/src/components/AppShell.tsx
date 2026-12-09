"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Role } from "@prisma/client";
import {
  LayoutDashboard,
  PhoneCall,
  Users,
  Upload,
  Award,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Antrean Telemarketing",
    icon: <PhoneCall className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "MANAJER", "SUPERVISOR_TELE", "TELEMARKETING"],
  },
  {
    href: "/leads",
    label: "Daftar Lead",
    icon: <Users className="w-5 h-5" />,
    roles: [
      "SUPER_ADMIN",
      "MANAJER",
      "SUPERVISOR_TELE",
      "TELEMARKETING",
      "TIM_DIGITAL_MARKETING",
      "TIM_EVENT",
    ],
  },
  {
    href: "/dashboards/telemarketing",
    label: "Dashboard Telemarketing",
    icon: <LayoutDashboard className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "MANAJER", "SUPERVISOR_TELE", "TELEMARKETING"],
  },
  {
    href: "/dashboards/digital",
    label: "Dashboard Digital Marketing",
    icon: <LayoutDashboard className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "MANAJER", "TIM_DIGITAL_MARKETING"],
  },
  {
    href: "/dashboards/event",
    label: "Dashboard Event",
    icon: <LayoutDashboard className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "MANAJER", "TIM_EVENT"],
  },
  {
    href: "/kpi",
    label: "KPI & Insentif",
    icon: <Award className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "MANAJER", "SUPERVISOR_TELE", "TELEMARKETING"],
  },
  {
    href: "/import",
    label: "Import Excel",
    icon: <Upload className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "TIM_DIGITAL_MARKETING", "TIM_EVENT"],
  },
  {
    href: "/admin/settings",
    label: "Pengaturan & Audit",
    icon: <Settings className="w-5 h-5" />,
    roles: ["SUPER_ADMIN"],
  },
];

export function AppShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: Role };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between bg-slate-900 text-white px-4 py-3">
        <span className="font-bold text-lg">Kencana CRM</span>
        <button
          onClick={() => setOpen(!open)}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-slate-800"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          open ? "block" : "hidden"
        } md:block w-full md:w-64 bg-slate-900 text-slate-100 flex-shrink-0`}
      >
        <div className="p-5 border-b border-slate-800 hidden md:block">
          <div className="font-bold text-lg text-white">Kencana CRM</div>
          <div className="text-xs text-slate-400 mt-1">{user.name}</div>
          <div className="text-[11px] text-blue-300 font-medium">{user.role}</div>
        </div>

        <nav className="p-3 space-y-1">
          {visibleNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-blue-700 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium text-red-300 hover:bg-slate-800 hover:text-red-200 mt-4"
          >
            <LogOut className="w-5 h-5" />
            <span>Keluar</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-x-hidden">{children}</main>
    </div>
  );
}
