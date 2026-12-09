"use client";

import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";

interface LeadRow {
  id: number;
  leadCode: string;
  name: string;
  phoneNormalized: string | null;
  location: string | null;
  status: string;
  orderCount: number;
  isFinished: boolean;
  needsCompletion: boolean;
  source?: { name: string } | null;
  pic?: { name: string } | null;
}

export function LeadsClient() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchLeads(search: string, p: number) {
    setLoading(true);
    const params = new URLSearchParams({ q: search, page: String(p), pageSize: "20" });
    const res = await fetch(`/api/leads?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setLeads(json.leads);
      setTotal(json.total);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchLeads(q, page);
  }, [page]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    fetchLeads(q, 1);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Daftar Lead ({total})</h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama / nomor HP..."
              className="min-h-[44px] pl-9 pr-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-lg bg-blue-700 text-white text-sm font-semibold"
          >
            Cari
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">No. HP</th>
              <th className="px-4 py-3">Lokasi</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">PIC</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Memuat data...
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada lead ditemukan.
                </td>
              </tr>
            ) : (
              leads.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{l.leadCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{l.name}</td>
                  <td className="px-4 py-3">
                    {l.phoneNormalized ?? (
                      <span className="text-amber-700 text-xs font-semibold">
                        Perlu dilengkapi
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{l.location ?? "-"}</td>
                  <td className="px-4 py-3">{l.source?.name ?? "-"}</td>
                  <td className="px-4 py-3">{l.pic?.name ?? "-"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        l.isFinished
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {l.isFinished ? "Selesai" : l.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">{l.orderCount}x</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="min-h-[44px] px-4 rounded-lg border border-slate-300 bg-white text-sm disabled:opacity-40"
        >
          Sebelumnya
        </button>
        <span className="text-sm text-slate-600">Halaman {page}</span>
        <button
          disabled={page * 20 >= total}
          onClick={() => setPage((p) => p + 1)}
          className="min-h-[44px] px-4 rounded-lg border border-slate-300 bg-white text-sm disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
