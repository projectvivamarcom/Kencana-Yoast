"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";

export function TeleDashboardClient() {
  const [data, setData] = useState<{
    kpi: {
      totalOmset: number;
      totalOrders: number;
      leadsContacted: number;
      totalLeads: number;
      winRate: number;
    };
    bySource: Array<{
      sourceName: string;
      totalDatabase: number;
      realisasiQty: number;
      capaianRp: number;
      persenCapaian: number;
    }>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/dashboards/telemarketing")
      .then((r) => (r.ok ? r.json() : null))
      .then(setData);
  }, []);

  if (!data) {
    return <div className="p-6 text-slate-600">Memuat Dashboard Telemarketing...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Telemarketing</h1>
        <a
          href="/api/export"
          className="min-h-[44px] px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Export Excel
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500">Total Omset</div>
          <div className="text-xl font-bold text-slate-900 mt-1">
            Rp {data.kpi.totalOmset.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500">Jumlah Order</div>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {data.kpi.totalOrders}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500">Lead Dihubungi</div>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {data.kpi.leadsContacted} / {data.kpi.totalLeads}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500">Win Rate</div>
          <div className="text-xl font-bold text-blue-700 mt-1">
            {data.kpi.winRate}%
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-200 font-semibold text-slate-900">
          Performa per Database Source
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Database Source</th>
              <th className="px-4 py-3">Total Database</th>
              <th className="px-4 py-3">Realisasi Qty</th>
              <th className="px-4 py-3">Capaian (Rp)</th>
              <th className="px-4 py-3">% Capaian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.bySource.map((s) => (
              <tr key={s.sourceName}>
                <td className="px-4 py-3 font-medium text-slate-900">{s.sourceName}</td>
                <td className="px-4 py-3">{s.totalDatabase}</td>
                <td className="px-4 py-3">{s.realisasiQty}</td>
                <td className="px-4 py-3">Rp {s.capaianRp.toLocaleString("id-ID")}</td>
                <td className="px-4 py-3">{s.persenCapaian}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
