"use client";

import React, { useEffect, useState } from "react";
import { PhoneCall, ShoppingBag, CheckCircle2, Clock, AlertCircle } from "lucide-react";

interface QueueLead {
  id: number;
  leadCode: string;
  name: string;
  phoneNormalized: string | null;
  location: string | null;
  need: string | null;
  status: string;
  orderCount: number;
  nextFollowUpAt: string | null;
  source?: { name: string } | null;
  pic?: { name: string } | null;
}

export function TelemarketingQueueClient() {
  const [data, setData] = useState<{
    terlambat: QueueLead[];
    hariIni: QueueLead[];
    terjadwal: QueueLead[];
    summary: { callsToday: number; dailyCallTarget: number; ordersToday: number };
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [callLead, setCallLead] = useState<QueueLead | null>(null);
  const [orderLead, setOrderLead] = useState<QueueLead | null>(null);

  // Call form
  const [callResult, setCallResult] = useState("Follow Up");
  const [callNote, setCallNote] = useState("");

  // Order form
  const [spNumber, setSpNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [orderNeed, setOrderNeed] = useState("");
  const [formError, setFormError] = useState("");

  async function loadQueue() {
    setLoading(true);
    const res = await fetch("/api/telemarketing/queue");
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    loadQueue();
  }, []);

  async function submitCall(e: React.FormEvent) {
    e.preventDefault();
    if (!callLead) return;
    setFormError("");
    const res = await fetch("/api/telemarketing/call", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: callLead.id,
        result: callResult,
        note: callNote,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFormError(json.error || "Gagal mencatat call");
      return;
    }
    setCallLead(null);
    setCallNote("");
    loadQueue();
  }

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!orderLead) return;
    setFormError("");
    const res = await fetch("/api/telemarketing/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: orderLead.id,
        spNumber,
        amount: Number(amount),
        need: orderNeed,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFormError(json.error || "Gagal mencatat order");
      return;
    }
    setOrderLead(null);
    setSpNumber("");
    setAmount("");
    setOrderNeed("");
    loadQueue();
  }

  if (loading) {
    return <div className="p-6 text-slate-600">Memuat antrean telemarketing...</div>;
  }

  if (!data) {
    return <div className="p-6 text-red-600">Gagal memuat antrean.</div>;
  }

  const renderGroup = (
    title: string,
    leads: QueueLead[],
    badgeClass: string,
    icon: React.ReactNode
  ) => (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          {icon}
          <span>{title}</span>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClass}`}>
          {leads.length} Lead
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">No. HP</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Tidak ada lead dalam kelompok ini.
                </td>
              </tr>
            ) : (
              leads.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{l.leadCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{l.name}</td>
                  <td className="px-4 py-3 text-slate-700">{l.phoneNormalized ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-700">{l.source?.name ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-700">{l.orderCount}x</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => {
                        setFormError("");
                        setCallLead(l);
                      }}
                      className="min-h-[44px] px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <PhoneCall className="w-4 h-4" /> Catat Call
                    </button>
                    <button
                      onClick={() => {
                        setFormError("");
                        setOrderLead(l);
                      }}
                      className="min-h-[44px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <ShoppingBag className="w-4 h-4" /> Catat Order
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h1 className="text-2xl font-bold text-slate-900">Antrean Telemarketing</h1>
      </div>

      {/* Daily Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Call Hari Ini</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.summary.callsToday} / {data.summary.dailyCallTarget}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Order Hari Ini</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">
            {data.summary.ordersToday}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Total Antrean Aktif</div>
          <div className="text-2xl font-bold text-blue-700 mt-1">
            {data.terlambat.length + data.hariIni.length + data.terjadwal.length}
          </div>
        </div>
      </div>

      {renderGroup(
        "Terlambat",
        data.terlambat,
        "bg-red-100 text-red-800",
        <AlertCircle className="w-5 h-5 text-red-600" />
      )}
      {renderGroup(
        "Hari Ini",
        data.hariIni,
        "bg-amber-100 text-amber-800",
        <Clock className="w-5 h-5 text-amber-600" />
      )}
      {renderGroup(
        "Terjadwal",
        data.terjadwal,
        "bg-blue-100 text-blue-800",
        <CheckCircle2 className="w-5 h-5 text-blue-600" />
      )}

      {/* Modal Catat Call */}
      {callLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={submitCall}
            className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Catat Call: {callLead.name}
            </h2>
            {formError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                {formError}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Hasil Call
              </label>
              <select
                value={callResult}
                onChange={(e) => setCallResult(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3"
              >
                <option value="Follow Up">Follow Up (+3 bulan)</option>
                <option value="No Order">No Order (+3 bulan)</option>
                <option value="Visit">Visit (+3 bulan)</option>
                <option value="Waiting">Waiting (+3 bulan)</option>
                <option value="Tanya Harga">Tanya Harga (+3 bulan)</option>
                <option value="Invalid">Invalid (keluar antrean)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Catatan
              </label>
              <textarea
                value={callNote}
                onChange={(e) => setCallNote(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCallLead(null)}
                className="min-h-[44px] px-4 rounded-lg border border-slate-300 text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-lg bg-blue-700 text-white font-semibold"
              >
                Simpan Call
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Catat Order */}
      {orderLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={submitOrder}
            className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Catat Order: {orderLead.name}
            </h2>
            {formError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                {formError}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                No. SP (Wajib, Unik)
              </label>
              <input
                type="text"
                required
                value={spNumber}
                onChange={(e) => setSpNumber(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Omset (Rp)
              </label>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Kebutuhan
              </label>
              <input
                type="text"
                value={orderNeed}
                onChange={(e) => setOrderNeed(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOrderLead(null)}
                className="min-h-[44px] px-4 rounded-lg border border-slate-300 text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-lg bg-emerald-700 text-white font-semibold"
              >
                Simpan Order
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
