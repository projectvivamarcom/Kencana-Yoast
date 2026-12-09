import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";
import { AppShell } from "@/components/AppShell";

export default async function EventDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!canAccessDashboard(user.role, "event")) redirect("/");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Event</h1>
          <a
            href="/api/export"
            className="min-h-[44px] px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold inline-flex items-center"
          >
            Export Excel
          </a>
        </div>
        <p className="text-sm text-slate-600">
          Menampilkan performa per Event (lead, peserta yang order, omset, konversi) tanpa catatan internal telemarketing. Data diambil dari <code>/api/dashboards/event</code>.
        </p>
      </div>
    </AppShell>
  );
}
