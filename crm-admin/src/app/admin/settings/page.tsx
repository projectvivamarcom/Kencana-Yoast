import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export default async function AdminSettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "SUPER_ADMIN") redirect("/");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan Bisnis &amp; Audit Log</h1>
        <p className="text-sm text-slate-600">
          Halaman khusus Super Admin untuk mengelola parameter bisnis (<code>/api/settings</code>), pengguna (<code>/api/users</code>), dan melihat Audit Log (<code>/api/audit-logs</code>).
        </p>
      </div>
    </AppShell>
  );
}
