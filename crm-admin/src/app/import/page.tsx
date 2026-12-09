import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export default async function ImportPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Import Excel (DM &amp; Event)</h1>
        <div className="flex flex-wrap gap-3">
          <a
            href="/api/import?template=DM"
            className="min-h-[44px] px-4 rounded-lg bg-blue-700 text-white text-sm font-semibold inline-flex items-center"
          >
            Unduh Template DM (.xlsx)
          </a>
          <a
            href="/api/import?template=EVENT"
            className="min-h-[44px] px-4 rounded-lg bg-slate-800 text-white text-sm font-semibold inline-flex items-center"
          >
            Unduh Template Event (.xlsx)
          </a>
        </div>
        <p className="text-sm text-slate-600">
          Unggah file .xlsx melalui endpoint <code>POST /api/import</code> dengan mode <code>preview</code> sebelum <code>commit</code>.
        </p>
      </div>
    </AppShell>
  );
}
