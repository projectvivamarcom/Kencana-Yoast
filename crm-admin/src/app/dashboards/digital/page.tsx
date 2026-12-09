import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";
import { AppShell } from "@/components/AppShell";

export default async function DigitalDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!canAccessDashboard(user.role, "digital")) redirect("/");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard Digital Marketing
          </h1>
          <a
            href="/api/export"
            className="min-h-[44px] px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold inline-flex items-center"
          >
            Export Excel
          </a>
        </div>
        <p className="text-sm text-slate-600">
          Menampilkan metrik lead, order, dan omset per Source Digital Marketing, Website, Organic, dan Sosmed tanpa catatan internal telemarketing. Data diambil dari <code>/api/dashboards/digital</code>.
        </p>
      </div>
    </AppShell>
  );
}
