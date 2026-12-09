import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";
import { AppShell } from "@/components/AppShell";

export default async function KpiPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!canAccessDashboard(user.role, "kpi")) redirect("/");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">KPI &amp; Insentif Telemarketing</h1>
        <p className="text-sm text-slate-600">
          Perhitungan AR Sales, AR Call, Poin (maks 100), dan kelayakan insentif berdasarkan parameter di Settings. Data diambil dari <code>/api/kpi</code>.
        </p>
      </div>
    </AppShell>
  );
}
