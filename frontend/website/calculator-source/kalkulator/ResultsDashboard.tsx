/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Printer, 
  Sparkles, 
  Compass, 
  SquareDot, 
  Info, 
  User, 
  MapPin, 
  Phone, 
  X,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Activity,
  FileSpreadsheet,
  ArrowRight,
  Lock,
  ShieldCheck,
  Check,
  MessageCircle
} from 'lucide-react';
import { 
  CalculationResults, 
  RoofInputs,
  ParaParaInputs,
  ParaParaResults,
  FuringInputs,
  FuringResults,
  MaterialCostConfig,
  DEFAULT_PRICES,
  AtapInputs,
  AtapPrices,
  AtapResults
} from '../types';
import { formatRupiah, formatNumber, getAtapProfileLabel } from '../utils';
import ConsultationBanner from './ConsultationBanner';

interface ResultsDashboardProps {
  activeTab: 'rangkaAtap' | 'paraPara' | 'furing' | 'kebutuhanAtap';
  roofInputs: RoofInputs;
  roofResults: CalculationResults | null;
  roofPrices?: MaterialCostConfig;
  paraParaInputs?: ParaParaInputs;
  paraParaResults?: ParaParaResults | null;
  furingInputs?: FuringInputs;
  furingResults?: FuringResults | null;
  atapInputs?: AtapInputs;
  atapResults?: AtapResults | null;
  atapPrices?: AtapPrices;
  isLoggedIn?: boolean;
  onTriggerLogin?: () => void;
}

export default function ResultsDashboard({ 
  activeTab, 
  roofInputs, 
  roofResults,
  roofPrices,
  paraParaInputs,
  paraParaResults,
  furingInputs,
  furingResults,
  atapInputs,
  atapResults,
  atapPrices,
  isLoggedIn = false,
  onTriggerLogin
}: ResultsDashboardProps) {
  
  const currentPrices = roofPrices || DEFAULT_PRICES;
  
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [clientName, setClientName] = useState('Bpk / Ibu Pelanggan Kencana');
  const [clientPhone, setClientPhone] = useState('0812-3456-7890');
  const [clientAddress, setClientAddress] = useState('Jl. Utama No. 123, Jakarta');
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Generate unique document code
  const docNo = useRef(`KK/EST/${Math.floor(1000 + Math.random() * 9000)}`);

  // State variables for Submit Estimate Flow
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('6281234567890'); // Default PT Kencana WhatsApp sales support
  const [additionalNotes, setAdditionalNotes] = useState('');

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      onTriggerLogin?.();
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API storage / processing delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    setIsSubmitting(false);
    setSubmitSuccess(true);

    // Prepare WhatsApp Message text
    let resultsText = '';
    if (activeTab === 'rangkaAtap' && roofResults) {
      resultsText = `
- Luas Volume Atap: ${roofResults.volumeAtap} m²
- Kencana Kanal C: ${roofResults.jumlahKanalCRounded} Batang
- Kencana Reng: ${roofResults.jumlahRengRounded} Batang
- Sekrup Kencana: ${formatNumber(roofResults.jumlahSekrup)} Pcs
      `.trim();
    } else if (activeTab === 'paraPara' && paraParaResults) {
      resultsText = `
- Luas Area: ${formatNumber(paraParaResults.area, 1)} m²
- Profil Hollow: ${formatNumber(paraParaResults.jumlahParaPara)} Batang
- Gantungan Hanger: ${formatNumber(paraParaResults.jumlahHanger)} Batang
- Braket L Penahan: ${formatNumber(paraParaResults.braketL)} Pcs
      `.trim();
    } else if (activeTab === 'furing' && furingResults) {
      resultsText = `
- Area Plafon: ${formatNumber(((furingInputs?.lebarArea || 0) * (furingInputs?.panjangArea || 0)) / 1000000, 1)} m²
- Batang Furing: ${formatNumber(furingResults.jumlahBatangFuring)} Batang
- Bracket L Penahan: ${formatNumber(furingResults.jumlahBracketL)} Pcs
- Aksesoris Tie Rod: ${formatNumber(furingResults.jumlahTieRod)} Pcs
      `.trim();
    } else if (activeTab === 'kebutuhanAtap' && atapResults) {
      resultsText = `
- Jenis Profil Atap: ${getAtapProfileLabel(atapInputs?.jenisAtap)} (Lebar Efektif: ${formatNumber((atapResults.lebarEfektif || 0.75) * 1000)} mm)
- Model Konstruksi: ${atapResults.modelAtap}
- Panjang Lereng x Lebar Bentang: ${atapResults.panjangAtap} m x ${atapResults.lebarAtap} m
- Total Lembar Kencana: ${formatNumber(atapResults.totalLembarOrder)} Lembar
- Total Meter Order (m'): ${formatNumber(atapResults.totalMeterOrder, 1)} m'
- Fixing Strap (Clip-lock): ${formatNumber(atapResults.fixingStrap)} Pcs
      `.trim();
    }

    const fullMessage = `
Yth. Sales PT Kencana Maju Bersama,

Saya ingin mengajukan penawaran resmi untuk estimasi proyek berikut:
------------------------------------------
No. Dokumen: ${docNo.current}
Kategori Proyek: Kalkulator ${activeTab === 'rangkaAtap' ? 'Rangka Atap' : activeTab === 'paraPara' ? 'Para-Para' : activeTab === 'furing' ? 'Furing' : 'Kebutuhan Atap'}
Nama Pelanggan: ${clientName}
No. WhatsApp: ${clientPhone}
Alamat Proyek: ${clientAddress}
Catatan: ${additionalNotes || '-'}

RINCIAN ESTIMASI STRUKTUR KENCANA:
${resultsText}
------------------------------------------
Mohon informasi ketersediaan stok, diskon member terbaru, serta estimasi pengiriman material ke lokasi saya.

Terima kasih.
    `.trim();

    // Store this in database / WordPress Custom Functions hook
    try {
      console.log("Submitting estimate to database:", {
        documentNo: docNo.current,
        category: activeTab,
        clientName,
        clientPhone,
        clientAddress,
        notes: additionalNotes,
        results: resultsText
      });
      
      // Integrasi WordPress AJAX: developer bisa mengubah ini sesuka hati
      if ((window as any).jQuery) {
        (window as any).jQuery.post((window as any).ajaxurl || '/wp-admin/admin-ajax.php', {
          action: 'kencana_save_user_estimate',
          document_no: docNo.current,
          category: activeTab,
          client_name: clientName,
          client_phone: clientPhone,
          client_address: clientAddress,
          notes: additionalNotes,
          estimate_data: resultsText,
          total_price: activeTab === 'rangkaAtap' && roofResults ? roofResults.totalSemua : 0
        }).done((response: any) => {
          console.log("WordPress DB Save response successful:", response);
        });
      }
    } catch (e) {
      console.error("Database submission failed:", e);
    }

    // Redirect to WhatsApp
    setTimeout(() => {
      const waUrl = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(fullMessage)}`;
      window.open(waUrl, '_blank');
    }, 1000);
  };

  // Handle print trigger
  const handlePrint = () => {
    const printContent = invoiceRef.current?.innerHTML;
    if (printContent) {
      const win = window.open('', '', 'height=800,width=1000');
      if (win) {
        win.document.write('<html><head><title>Dokumen Hasil Estimasi Kencana</title>');
        win.document.write('<script src="https://cdn.tailwindcss.com"></script>');
        win.document.write('<style>body { font-family: sans-serif; padding: 40px; } @media print { .no-print { display: none; } }</style>');
        win.document.write('</head><body>');
        win.document.write(printContent);
        win.document.write('</body></html>');
        win.document.close();
        setTimeout(() => {
          win.print();
        }, 600);
      }
    }
  };

  // --- RENDERING OPTION A: ROOF ESTIMATES (PHYSICAL ESTIMATE ONLY, NO COST) ---
  if (activeTab === 'rangkaAtap' && roofResults) {
    return (
      <div className="space-y-6" id="results-roof-view">
        {/* Physical Requirement Banner */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-red-600 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="space-y-2 z-10">
            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-white font-mono text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                <Sparkles size={10} />
                ESTIMASI SELESAI
              </span>
              <span className="text-xs text-slate-500 font-medium">Berdasarkan Dimensi Atap {roofInputs.roofType || 'Pelana'}</span>
            </div>
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-tighter block">Luas Volume Atap</span>
            <h2 className="text-3xl sm:text-4xl font-mono font-bold text-red-600 tracking-tight">
              {formatNumber(roofResults.volumeAtap, 1)} m²
            </h2>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              Estimasi mencakup kebutuhan material profil Kanal C, Reng pengikat, serta sekrup Kencana tersertifikasi SNI.
            </p>
          </div>
        </div>

        {/* Detailed Material Specifications Card (Replaces Price Donut & Cost Table) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 tracking-tight mb-4">Rincian Kebutuhan Material Kencana</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Deskripsi Produk</th>
                  <th className="pb-3">Peruntukan / Fungsi</th>
                  <th className="pb-3 text-right">Volume Kebutuhan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                <tr>
                  <td className="py-3.5 pr-2">
                    <div className="font-bold text-slate-800">KENCANA Kanal C</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Profil Baja Ringan C75 / C80</div>
                  </td>
                  <td className="py-3.5 text-slate-500 italic text-[11px]">Rangka Atap Utama KENCANA (Kuda-kuda & Usuk)</td>
                  <td className="py-3.5 text-right font-mono font-extrabold text-slate-900">{roofResults.jumlahKanalCRounded} Batang</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-2">
                    <div className="font-bold text-slate-800">KENCANA Reng</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Profil Reng Pengikat</div>
                  </td>
                  <td className="py-3.5 text-slate-500 italic text-[11px]">Reng Tumpuan Genteng / Atap KENCANA</td>
                  <td className="py-3.5 text-right font-mono font-extrabold text-slate-900">{roofResults.jumlahRengRounded} Batang</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-2">
                    <div className="font-bold text-slate-800">Sekrup KENCANA</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Self-Drilling Screw (SDS) Baja Ringan</div>
                  </td>
                  <td className="py-3.5 text-slate-500 italic text-[11px]">Sekrup Pengikat Sambungan Profil & Reng</td>
                  <td className="py-3.5 text-right font-mono font-extrabold text-slate-900">{formatNumber(roofResults.jumlahSekrup)} Pcs</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-red-50/50 border border-red-100 rounded-xl p-3.5 flex gap-2.5 mt-5 text-[11px] text-red-800 leading-relaxed italic">
            <Info size={16} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">Catatan KENCANA:</span>
              <span>Batang profil SNI dan pengencang dibulatkan ke atas demi kepraktisan & kemudahan transaksi riil di lapangan.</span>
            </div>
          </div>
        </div>

        {/* WhatsApp Consultation Banner at Bottom */}
        <ConsultationBanner
          activeTab={activeTab}
          roofInputs={roofInputs}
          roofResults={roofResults}
          paraParaInputs={paraParaInputs}
          paraParaResults={paraParaResults}
          furingInputs={furingInputs}
          furingResults={furingResults}
          atapInputs={atapInputs}
          atapResults={atapResults}
        />
      </div>
    );
  }

  // --- RENDERING OPTION C: KEBUTUHAN ATAP (PHYSICAL ESTIMATE ONLY, NO COST) ---
  if (activeTab === 'kebutuhanAtap' && atapResults) {
    return (
      <div className="space-y-6" id="results-atap-view">
        {/* Total Price Banner (Now showing Physical Requirement Summary) */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-red-600 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="space-y-2 z-10">
            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-white font-mono text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                <Sparkles size={10} />
                ESTIMASI SELESAI
              </span>
              <span className="text-xs text-slate-500 font-medium">Berdasarkan Dimensi Bentangan Penutup Atap</span>
            </div>
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-tighter block">Kebutuhan Utama Atap</span>
            <h2 className="text-3xl sm:text-4xl font-mono font-bold text-red-600 tracking-tight">
              {formatNumber(atapResults.totalMeterOrder, 1)} m'
            </h2>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              Estimasi mencakup lembar penutup atap KENCANA serta aksesoris pengikat.
            </p>
          </div>
        </div>

        {/* Detailed breakdown and specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Visual breakdown and engineering specs */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Compass className="text-red-600" size={16} />
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Detail Geometris &amp; Spesifikasi Atap
                </h4>
              </div>

              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Panjang Miring Lembar</span>
                  <span className="font-mono font-bold text-slate-800">{atapResults.panjangAtap} m</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Lebar Bentangan Nok/Nore</span>
                  <span className="font-mono font-bold text-slate-800">{atapResults.lebarAtap} m</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Kebutuhan Lembar</span>
                  <span className="font-mono font-bold text-slate-800">{formatNumber(Math.ceil(atapResults.totalLembarDesimal))} lembar</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Jumlah Lembar per Sisi</span>
                  <span className="font-mono font-bold text-slate-800">{atapResults.jumlahLembarSatuSisi} lembar</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Kebutuhan Meter Persegi</span>
                  <span className="font-mono font-bold text-slate-800">{formatNumber(atapResults.meterLariDesimal, 2)} m'</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Aksesoris Fixing Strap</span>
                  <span className="font-mono font-bold text-slate-800">{atapResults.fixingStrap > 0 ? `${atapResults.fixingStrap} Pcs` : 'Tidak Diperlukan'}</span>
                </div>
              </div>
            </div>


          </div>

          {/* Right Column: Detailed Material List Table (NO COST/PRICE columns) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <SquareDot className="text-red-600" size={16} />
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Rincian Daftar Kebutuhan Material Utama
                </h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-2.5 font-bold">Nama Barang</th>
                      <th className="py-2.5 text-right font-bold">Volume / Jumlah Kebutuhan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    <tr>
                      <td className="py-3.5 pr-2">
                        <div className="font-bold text-slate-800">Atap KENCANA {getAtapProfileLabel(atapInputs?.jenisAtap)}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Profil {getAtapProfileLabel(atapInputs?.jenisAtap)} tebal standar SNI</div>
                      </td>
                      <td className="py-3.5 text-right font-semibold text-slate-800">
                        {formatNumber(atapResults.totalMeterOrder, 1)} m' <span className="text-slate-400 text-[10px]">({formatNumber(atapResults.totalLembarOrder)} lembar)</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-2">
                        <div className="font-bold text-slate-800">Aksesoris Fixing Strap KENCANA</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Aksesoris clip-lock penahan angin kencang (khusus profil clip-lock/kancing)</div>
                      </td>
                      <td className="py-3.5 text-right font-semibold text-slate-800">
                        {atapResults.fixingStrap > 0 ? `${formatNumber(atapResults.fixingStrap)} Pcs` : 'Tidak Diperlukan'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-red-50/50 border border-red-100 rounded-xl p-3.5 flex gap-2.5 mt-4 text-[11px] text-red-800 leading-relaxed italic">
              <Info size={16} className="text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5">Catatan Penutup Atap KENCANA:</span>
                <span>Dimensi lembar atap dan pengikat dihitung presisi berdasarkan kelipatan lebar efektif profil.</span>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Consultation Banner at Bottom */}
        <ConsultationBanner
          activeTab={activeTab}
          roofInputs={roofInputs}
          roofResults={roofResults}
          paraParaInputs={paraParaInputs}
          paraParaResults={paraParaResults}
          furingInputs={furingInputs}
          furingResults={furingResults}
          atapInputs={atapInputs}
          atapResults={atapResults}
        />

        {/* Submit Estimate Modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
              <button onClick={() => setShowSubmitModal(false)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-all cursor-pointer">
                <X size={18} />
              </button>
              {submitSuccess ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl font-bold">✓</div>
                  <h3 className="text-base font-bold text-slate-800">Estimasi Berhasil Dikirim!</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Estimasi Anda dengan No Dokumen <b>{docNo.current}</b> telah tersimpan di sistem data member PT Kencana. Mengalihkan Anda ke percakapan WhatsApp Sales Support kami...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <ShieldCheck className="text-red-600" size={18} />
                    <h3 className="text-sm font-bold text-slate-800">Hubungkan Proyek ke Sales KENCANA</h3>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Kirimkan rincian kebutuhan material Anda ke tim sales kami untuk penentuan ongkir, validasi ketersediaan barang, dan info pemesanan.
                  </p>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Catatan Tambahan untuk Proyek</label>
                    <textarea value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs outline-none focus:border-red-600" placeholder="Contoh: Tolong kirim ke daerah Surabaya Barat, minta info ketersediaan barang profil KR-9 warna merah maroon." />
                  </div>
                  <button type="submit" disabled={isSubmitting} className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-md shadow-emerald-600/15 flex items-center justify-center gap-1.5 cursor-pointer">
                    {isSubmitting ? 'Mengirim Data...' : 'Kirim WhatsApp Sekarang'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- RENDERING OPTION B: NO COST / PHYSICAL ESTIMATE ONLY (ParaPara, Furing) ---
  
  // Extract specific properties for the current non-cost module
  let mainItemName = '';
  let mainItemSpecs = '';
  let subitem1Name = '';
  let subitem1Qty = '';
  let subitem1Desc = '';
  let subitem2Name = '';
  let subitem2Qty = '';
  let subitem2Desc = '';
  let subitem3Name = '';
  let subitem3Qty = '';
  let subitem3Desc = '';

  let detailArea = 0;
  let detailTitle = '';
  let detailSubtitle = '';
  let detailIcon = <Layers className="text-red-500" size={32} />;

  // Card stats definitions
  let stat1Label = '';
  let stat1Val = '';
  let stat1Unit = '';
  let stat2Label = '';
  let stat2Val = '';
  let stat2Unit = '';
  let stat3Label = '';
  let stat3Val = '';
  let stat3Unit = '';
  let stat4Label = '';
  let stat4Val = '';
  let stat4Unit = '';

  // Safe checks declarations
  let safetyStatus: 'safe' | 'warning' = 'safe';
  let safetyMsg = '';
  let checkLabel1 = '';
  let checkVal1 = '';
  let checkLabel2 = '';
  let checkVal2 = '';

  if (activeTab === 'paraPara' && paraParaResults && paraParaInputs) {
    const mappedSpasi = paraParaInputs.jarakSpasi === 0 ? 42 : paraParaInputs.jarakSpasi === 1 ? 54 : paraParaInputs.jarakSpasi === 2 ? 60 : paraParaInputs.jarakSpasi === 3 ? 75 : paraParaInputs.jarakSpasi;
    detailTitle = "Daftar Spesifikasi Grid Para-Para";
    detailSubtitle = `Tipe Para-Para: KENCANA ${paraParaInputs.tipeParaPara} • Spasi Grid: ${mappedSpasi} mm (Opsi ${paraParaInputs.jarakSpasi})`;
    detailArea = paraParaResults.area;
    detailIcon = <Compass className="text-red-600" size={28} />;

    stat1Label = "Luas Area Kerja";
    stat1Val = formatNumber(paraParaResults.area, 1);
    stat1Unit = "m²";

    stat2Label = "Profil Hollow";
    stat2Val = formatNumber(paraParaResults.jumlahParaPara);
    stat2Unit = "Batang";

    stat3Label = "Gantungan Hanger";
    stat3Val = formatNumber(paraParaResults.jumlahHanger);
    stat3Unit = "Batang";

    stat4Label = "Aksesoris Fiksasi";
    stat4Val = formatNumber(paraParaResults.braketL);
    stat4Unit = "Pcs";

    mainItemName = `KENCANA Hollow ${paraParaInputs.tipeParaPara}`;
    mainItemSpecs = `Profil utama rangka grid gantung (standar panjang 4m)`;
    subitem1Name = "KENCANA Profil Hanger";
    subitem1Qty = `${paraParaResults.jumlahHanger} Batang`;
    subitem1Desc = `Kawat / Profil penggantung kaku vertikal (pjg 4m)`;
    subitem2Name = "Braket L Penahan";
    subitem2Qty = `${paraParaResults.braketL} Pcs`;
    subitem2Desc = `Fiksasi sambungan atas / wall jointing connector`;
    subitem3Name = "Aksesoris Tie Rod";
    subitem3Qty = `${paraParaResults.tieRod} Pcs`;
    subitem3Desc = `Angkur penahan beban gantung langit-langit`;

    safetyStatus = 'safe';
    safetyMsg = "Konfigurasi grid aman. Beban gantung terdistribusi merata.";
    checkLabel1 = "Jarak Hanger";
    checkVal1 = `${paraParaInputs.jarakHanger} mm`;
    checkLabel2 = "Jarak Spasi Grid";
    checkVal2 = `${mappedSpasi} mm (Opsi ${paraParaInputs.jarakSpasi})`;
  }
  else if (activeTab === 'furing' && furingResults && furingInputs) {
    detailTitle = "Daftar Spesifikasi Rangka Plafon Furing";
    detailSubtitle = `Tipe Furing: KENCANA ${furingInputs.tipeFuring} • Jarak Furing: ${furingInputs.jarakFuring} mm`;
    detailArea = Number(((furingInputs.panjangArea * furingInputs.lebarArea) / 1000000).toFixed(2));
    detailIcon = <Activity className="text-red-600" size={28} />;

    stat1Label = "Volume Luas Plafon";
    stat1Val = formatNumber(detailArea, 1);
    stat1Unit = "m²";

    stat2Label = "Furing";
    stat2Val = formatNumber(furingResults.jumlahBatangFuring);
    stat2Unit = "Batang";

    stat3Label = "Hanger";
    stat3Val = formatNumber(furingResults.jumlahBatangHanger);
    stat3Unit = "Batang";

    stat4Label = "Lendutan Maks";
    stat4Val = formatNumber(furingResults.lendutanMaksimum, 4);
    stat4Unit = "mm";

    mainItemName = `KENCANA Furing ${furingInputs.tipeFuring}`;
    mainItemSpecs = `Batang rangka furing utama (Tebal: ${furingResults.tebalFuring} mm • SNI pjg 4m)`;
    subitem1Name = "KENCANA Furing Hanger";
    subitem1Qty = `${furingResults.jumlahBatangHanger} Batang`;
    subitem1Desc = `Furing pendukung gantungan atas (panjang 4m)`;
    subitem2Name = "Siku Bracket L";
    subitem2Qty = `${furingResults.jumlahBracketL} Pcs`;
    subitem2Desc = `Siku L fiksasi tumpuan penggantung vertikal`;
    subitem3Name = "Aksesoris Tie Rod";
    subitem3Qty = `${furingResults.jumlahTieRod} Pcs`;
    subitem3Desc = `Angkur besi fiksasi kokoh ke dak beton/atap`;

    safetyStatus = furingResults.statusIzin === '🟢 AMAN' ? 'safe' : 'warning';
    safetyMsg = furingResults.statusIzin === '🟢 AMAN'
      ? "Rangka furing kokoh. Lendutan aktual berada di bawah batas izin aman L/240."
      : "BAHAYA: Rangka berpotensi melendut berlebih! Kurangi jarak furing atau tambah ketebalan baja.";

    checkLabel1 = "Lendutan Aktual";
    checkVal1 = `${formatNumber(furingResults.lendutanMaksimum, 4)} mm`;
    checkLabel2 = "Batas Izin (L/240)";
    checkVal2 = `${formatNumber(furingResults.izin, 4)} mm`;
  }

  return (
    <div className="space-y-6" id="results-physical-view">
      {/* Physical Results Banner (NO COST) */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-red-600 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2">
            <span className="bg-red-600 text-white font-mono text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
              <CheckCircle2 size={10} />
              ANALISIS STRUKTUR SELESAI
            </span>
            <span className="text-xs text-slate-500 font-medium">Kalkulator Fisik KENCANA</span>
          </div>
          <span className="text-[10px] font-bold text-red-500 uppercase tracking-tighter block">Spesifikasi Konstruksi Rangka</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {detailTitle}
          </h2>
          <p className="text-xs text-slate-500 max-w-xl leading-relaxed">
            {detailSubtitle}
          </p>
        </div>
      </div>

      {/* Summary Cards Grid */}
      {activeTab === 'paraPara' && paraParaResults ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Jumlah Para-Para (Batang) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Jumlah Para-Para</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.jumlahParaPara)}
              </span>
              <span className="text-xs font-semibold text-slate-500">Batang</span>
            </div>
            <div className="absolute top-4 right-4 text-slate-200 group-hover:text-red-500/10 transition-colors">
              <Compass size={24} />
            </div>
          </div>

          {/* 2. Panjang Para-Para (m) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Panjang Para-Para</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.panjangParaPara, 2)}
              </span>
              <span className="text-xs font-semibold text-slate-500">m</span>
            </div>
          </div>

          {/* 3. Total Panjang Para-Para (m) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Panjang Para-Para</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.totalPanjangParaPara, 2)}
              </span>
              <span className="text-xs font-semibold text-slate-500">m</span>
            </div>
          </div>

          {/* 4. Jumlah Tutup Para-Para (Pcs) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Jumlah Tutup Para-Para</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.jumlahTutupParaPara)}
              </span>
              <span className="text-xs font-semibold text-slate-500">Pcs</span>
            </div>
          </div>

          {/* 5. Jumlah Hanger (Batang) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Jumlah Hanger</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.jumlahHanger)}
              </span>
              <span className="text-xs font-semibold text-slate-500">Batang</span>
            </div>
          </div>

          {/* 6. Panjang Hanger (m) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Panjang Hanger</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.panjangHanger, 2)}
              </span>
              <span className="text-xs font-semibold text-slate-500">m</span>
            </div>
          </div>

          {/* 7. Total Panjang Hanger (m) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Panjang Hanger</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.totalPanjangHanger, 2)}
              </span>
              <span className="text-xs font-semibold text-slate-500">m</span>
            </div>
          </div>

          {/* 8. Braket L (Pcs) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Braket L</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.braketL)}
              </span>
              <span className="text-xs font-semibold text-slate-500">Pcs</span>
            </div>
          </div>

          {/* 9. Tie Rod (Pcs) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[110px] group hover:border-red-200 transition-colors">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Tie Rod</span>
            <div>
              <span className="text-2xl font-mono font-bold text-slate-800 tracking-tight block">
                {formatNumber(paraParaResults.tieRod)}
              </span>
              <span className="text-xs font-semibold text-slate-500">Pcs</span>
            </div>
          </div>
        </div>
      ) : activeTab === 'furing' && furingResults ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="furing-results-dual-panels">
          {/* Box 1: Perhitungan Furing */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-red-200 transition-colors">
            <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 block"></span>
                Perhitungan Furing
              </span>
              <Layers className="text-slate-400" size={16} />
            </div>
            <div className="p-5 space-y-4 flex-1">
              
              {/* 1. Status Izin */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status Izin</span>
                <div className="sm:col-span-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-mono tracking-wide border ${
                    furingResults.statusIzin === '🟢 AMAN' 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}>
                    {furingResults.statusIzin === '🟢 AMAN' ? "🟢 AMAN (OK)" : "🔴 BAHAYA !!!"}
                  </span>
                </div>
              </div>

              {/* 2. Lendutan Maksimum < Izin */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lendutan Maksimum & Izin</span>
                <div className="sm:col-span-2 flex items-center gap-3">
                  <div className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-xs">
                    {formatNumber(furingResults.lendutanMaksimum, 4)}
                  </div>
                  <span className="text-slate-400 font-bold font-mono text-xs">&lt;</span>
                  <div className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-xs">
                    {formatNumber(furingResults.izin, 4)}
                  </div>
                </div>
              </div>

              {/* 3. Total Panjang Furing (m) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Panjang Furing (m)</span>
                <div className="sm:col-span-2">
                  <div className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-sm">
                    {formatNumber(furingResults.totalPanjangFuringM, 0)}
                  </div>
                </div>
              </div>

              {/* 4. Jumlah Batang Furing (Batang) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jumlah Batang Furing (Batang)</span>
                <div className="sm:col-span-2">
                  <div className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-sm">
                    {furingResults.jumlahBatangFuring}
                  </div>
                </div>
              </div>

              {/* 5. Total Panjang Hanger (m) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Panjang Hanger (m)</span>
                <div className="sm:col-span-2">
                  <div className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-sm">
                    {formatNumber(furingResults.totalPanjangHangerM, 0)}
                  </div>
                </div>
              </div>

              {/* 6. Jumlah Batang Hanger (Batang) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jumlah Batang Hanger (Batang)</span>
                <div className="sm:col-span-2">
                  <div className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-sm">
                    {furingResults.jumlahBatangHanger}
                  </div>
                </div>
              </div>

              {/* 7. Jumlah Bracket L (Pcs) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jumlah Bracket L (Pcs)</span>
                <div className="sm:col-span-2">
                  <div className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-sm">
                    {furingResults.jumlahBracketL}
                  </div>
                </div>
              </div>

              {/* 8. Jumlah Tie Rod (Pcs) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-center border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jumlah Tie Rod (Pcs)</span>
                <div className="sm:col-span-2">
                  <div className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50/50 font-mono font-bold text-slate-800 text-sm">
                    {furingResults.jumlahTieRod}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Box 2: Ringkasan Detail Desain */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-blue-200 transition-colors">
            <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#001931] block"></span>
                Ringkasan Detail Desain
              </span>
              <Layers className="text-slate-400" size={16} />
            </div>
            <div className="p-5 space-y-4 flex-1">
              <div className="space-y-3">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Tipe Furing</span>
                  <span className="text-xs font-bold text-slate-800">KENCANA {furingInputs?.tipeFuring}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Tebal Furing</span>
                  <span className="text-xs font-bold text-slate-800">{furingInputs?.tebalFuring} mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Jarak Antar Furing</span>
                  <span className="text-xs font-bold text-slate-800">{furingInputs?.jarakFuring} mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Jarak Gantungan Hanger</span>
                  <span className="text-xs font-bold text-slate-800">{furingInputs?.jarakHanger} mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Dimensi Ruangan (P x L)</span>
                  <span className="text-xs font-bold text-slate-800">
                    {furingInputs ? `${furingInputs.panjangArea / 1000} m x ${furingInputs.lebarArea / 1000} m` : '-'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Beban Plafon</span>
                  <span className="text-xs font-bold text-slate-800">{furingInputs?.beratPlafon} kg/m²</span>
                </div>
              </div>
              <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed">
                <span className="font-bold text-slate-800 block mb-1">Catatan Pemasangan:</span>
                Spesifikasi di atas disesuaikan dengan standar mekanika bahan KENCANA. Selalu gunakan sekrup berkualitas tinggi dan pastikan penggantung tie rod terpasang kokoh pada tumpuan beton atau gording rangka atap utama.
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stat Card 1 */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[120px]">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{stat1Label}</span>
            <div>
              <span className="text-2xl sm:text-3xl font-mono font-bold text-slate-800 tracking-tight block">
                {stat1Val}
              </span>
              <span className="text-xs font-semibold text-slate-500">{stat1Unit}</span>
            </div>
            <div className="absolute top-4 right-4 text-red-500/10">{detailIcon}</div>
          </div>

          {/* Stat Card 2 */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[120px]">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{stat2Label}</span>
            <div>
              <span className="text-2xl sm:text-3xl font-mono font-bold text-slate-800 tracking-tight block">
                {stat2Val}
              </span>
              <span className="text-xs font-semibold text-slate-500">{stat2Unit}</span>
            </div>
          </div>

          {/* Stat Card 3 */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[120px]">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{stat3Label}</span>
            <div>
              <span className="text-2xl sm:text-3xl font-mono font-bold text-slate-800 tracking-tight block">
                {stat3Val}
              </span>
              <span className="text-xs font-semibold text-slate-500">{stat3Unit}</span>
            </div>
          </div>

          {/* Stat Card 4 */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative flex flex-col justify-between min-h-[120px]">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{stat4Label}</span>
            <div>
              <span className={`text-2xl sm:text-3xl font-mono font-bold tracking-tight block ${
                activeTab === 'furing' && furingResults?.statusIzin === '🔴 BAHAYA' ? 'text-rose-600 animate-pulse' : 'text-slate-800'
              }`}>
                {stat4Val}
              </span>
              <span className="text-xs font-semibold text-slate-500">{stat4Unit}</span>
            </div>
            <div className="absolute top-4 right-4 text-slate-300"><SquareDot size={28} /></div>
          </div>
        </div>
      )}

      {/* Engineering Check Panel & Material List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Safe Check Panel */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm lg:col-span-5 flex flex-col justify-between min-h-[340px]">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 tracking-tight mb-1">Verifikasi Struktur & SNI</h3>
              <p className="text-xs text-slate-400">Pengecekan lendutan mekanikal & parameter fisis konstruksi</p>
            </div>

            {/* Verification Status Card */}
            <div className={`p-4 rounded-xl border flex gap-3 ${
              safetyStatus === 'safe' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              {safetyStatus === 'safe' ? (
                <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
              ) : (
                <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={20} />
              )}
              <div>
                <span className="font-extrabold text-xs block mb-1">
                  {safetyStatus === 'safe' ? "🟢 STRUKTUR DINYATAKAN AMAN" : "⚠️ PERLU PERHATIAN KHUSUS"}
                </span>
                <span className="text-[11px] leading-relaxed block italic">{safetyMsg}</span>
              </div>
            </div>

            {/* Check Details */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs border-b border-slate-100 pb-2">
                <span className="font-semibold text-slate-500">{checkLabel1}</span>
                <span className="font-bold text-slate-800">{checkVal1}</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-slate-100 pb-2">
                <span className="font-semibold text-slate-500">{checkLabel2}</span>
                <span className="font-bold text-slate-800">{checkVal2}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500">Standar Sertifikasi</span>
                <span className="font-bold text-slate-800">ISO 9001 & SNI</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-center text-[10px] text-slate-400">
            Kalkulator divalidasi oleh database teknis pabrikan PT. KEPUH KENCANA ARUM.
          </div>
        </div>

        {/* Physical Material List Table */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm lg:col-span-7 flex flex-col justify-between min-h-[340px]">
          <div>
            <h3 className="text-sm font-bold text-slate-800 tracking-tight mb-4">Daftar Kebutuhan Batang & Aksesoris Fisik</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3">Nama Produk KENCANA</th>
                    <th className="pb-3">Deskripsi Detail</th>
                    <th className="pb-3 text-right">Volume Kebutuhan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {/* Row 1 */}
                  <tr>
                    <td className="py-3.5 pr-2">
                      <div className="font-bold text-slate-800">{mainItemName}</div>
                      <div className="text-[9px] bg-red-100 text-red-800 font-extrabold px-1.5 py-0.5 rounded inline-block mt-1">PRODUK UTAMA</div>
                    </td>
                    <td className="py-3.5 text-slate-500 italic text-[11px] max-w-[200px]">{mainItemSpecs}</td>
                    <td className="py-3.5 text-right font-mono font-extrabold text-slate-900">
                      {activeTab === 'paraPara' && `${paraParaResults?.jumlahParaPara} Batang`}
                      {activeTab === 'furing' && `${furingResults?.jumlahBatangFuring} Batang`}
                    </td>
                  </tr>

                  {/* Row 2 */}
                  <tr>
                    <td className="py-3.5 pr-2">
                      <div className="font-bold text-slate-800">{subitem1Name}</div>
                    </td>
                    <td className="py-3.5 text-slate-500 text-[11px] max-w-[200px]">{subitem1Desc}</td>
                    <td className="py-3.5 text-right font-mono font-extrabold text-slate-900">{subitem1Qty}</td>
                  </tr>

                  {/* Row 3 */}
                  <tr>
                    <td className="py-3.5 pr-2">
                      <div className="font-bold text-slate-800">{subitem2Name}</div>
                    </td>
                    <td className="py-3.5 text-slate-500 text-[11px] max-w-[200px]">{subitem2Desc}</td>
                    <td className="py-3.5 text-right font-mono font-extrabold text-slate-900">{subitem2Qty}</td>
                  </tr>

                  {/* Row 4 */}
                  {subitem3Name && (
                    <tr>
                      <td className="py-3.5 pr-2">
                        <div className="font-bold text-slate-800">{subitem3Name}</div>
                      </td>
                      <td className="py-3.5 text-slate-500 text-[11px] max-w-[200px]">{subitem3Desc}</td>
                      <td className="py-3.5 text-right font-mono font-extrabold text-slate-900">{subitem3Qty}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-red-50/50 border border-red-100 rounded-xl p-3.5 flex gap-2.5 mt-4 text-[11px] text-red-800 leading-relaxed italic">
            <Info size={16} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">Catatan Konstruksi Lapangan:</span>
              <span>Seluruh volume estimasi material telah disesuaikan dengan toleransi sisa potong (waste factor) komersial resmi baja ringan KENCANA.</span>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Consultation Banner at Bottom */}
      <ConsultationBanner
        activeTab={activeTab}
        roofInputs={roofInputs}
        roofResults={roofResults}
        paraParaInputs={paraParaInputs}
        paraParaResults={paraParaResults}
        furingInputs={furingInputs}
        furingResults={furingResults}
        atapInputs={atapInputs}
        atapResults={atapResults}
      />

      {/* 4. SUBMIT/SAVE ESTIMATE MODAL */}
      <AnimatePresence>
        {showSubmitModal && (
          <div className="fixed inset-0 bg-slate-900/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl border border-slate-100 flex flex-col">
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-[#001931] to-[#002f5d] text-white p-6 relative flex flex-col items-center text-center">
                <button 
                  onClick={() => {
                    setShowSubmitModal(false);
                    setSubmitSuccess(false);
                  }}
                  className="absolute top-4 right-4 text-slate-300 hover:text-white bg-slate-800/50 p-1.5 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white mb-3 shadow-md shadow-emerald-500/30">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <h3 className="text-lg font-black tracking-tight">Kirim &amp; Simpan Estimasi KENCANA</h3>
                <p className="text-xs text-slate-300 mt-1 max-w-sm">
                  Simpan data perhitungan Anda ke database member dan hubungi Sales KENCANA via WhatsApp untuk penawaran resmi.
                </p>
              </div>

              {submitSuccess ? (
                /* Success State */
                <div className="p-8 text-center space-y-5">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <Check className="w-8 h-8 stroke-[3px]" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-base font-extrabold text-slate-800">Estimasi Berhasil Dikirim &amp; Disimpan!</h4>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                      Data Anda telah direkam dalam database sistem KENCANA. Aplikasi sekarang sedang mengarahkan Anda ke WhatsApp Sales KENCANA dengan pesan penawaran otomatis yang telah terformat.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setShowSubmitModal(false);
                        setSubmitSuccess(false);
                      }}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold py-3 px-4 rounded-xl transition-all cursor-pointer"
                    >
                      Kembali ke Dashboard
                    </button>
                  </div>
                </div>
              ) : (
                /* Form State */
                <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                  <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 flex items-start gap-3">
                    <div className="text-emerald-600 shrink-0 mt-0.5">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-900">Verifikasi Anggota Aktif</h4>
                      <p className="text-[11px] text-emerald-700/90 mt-0.5 leading-relaxed font-semibold">
                        Sistem mendeteksi Anda telah masuk sebagai Member KENCANA. Data estimasi Anda akan otomatis tersimpan di portal KENCANA Indonesia.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {/* Client Name Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nama Penerima / Pemilik Proyek</label>
                      <input 
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                        placeholder="Masukkan nama proyek atau pemilik"
                      />
                    </div>

                    {/* Client Phone Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">No. WhatsApp Aktif (Untuk Sales)</label>
                      <input 
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                        placeholder="Contoh: 081234567890"
                      />
                    </div>

                    {/* Client Address Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alamat / Lokasi Pengiriman Material</label>
                      <textarea 
                        required
                        rows={2}
                        value={clientAddress}
                        onChange={(e) => setClientAddress(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
                        placeholder="Contoh: Jl. Industri Raya No. 10, Surabaya"
                      />
                    </div>

                    {/* Additional Notes */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Catatan Khusus (Opsional)</label>
                      <input 
                        type="text"
                        value={additionalNotes}
                        onChange={(e) => setAdditionalNotes(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                        placeholder="Contoh: Butuh Kanal C tebal 0.75mm full"
                      />
                    </div>

                    {/* Destination WhatsApp sales */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hubungi No. Sales / Admin KENCANA</label>
                      <select 
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                      >
                        <option value="6281234567890">KENCANA Sales Support 1 (Pusat)</option>
                        <option value="6289876543210">KENCANA Sales Support 2 (Regional)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs font-extrabold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-600/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Memproses &amp; Menyimpan Data...</span>
                        </>
                      ) : (
                        <>
                          <span>Kirim &amp; Hubungi Sales (WhatsApp)</span>
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
