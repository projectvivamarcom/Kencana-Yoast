import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";
import { AppShell } from "@/components/AppShell";
import { TeleDashboardClient } from "@/components/TeleDashboardClient";

export default async function TeleDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!canAccessDashboard(user.role, "telemarketing")) redirect("/");
  return (
    <AppShell user={user}>
      <TeleDashboardClient />
    </AppShell>
  );
}
