import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { TelemarketingQueueClient } from "@/components/TelemarketingQueueClient";

export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  if (user.role === "TIM_DIGITAL_MARKETING") {
    redirect("/dashboards/digital");
  }
  if (user.role === "TIM_EVENT") {
    redirect("/dashboards/event");
  }

  return (
    <AppShell user={user}>
      <TelemarketingQueueClient />
    </AppShell>
  );
}
