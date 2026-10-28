import React, { useState } from 'react';
import { MessageCircle, AlertCircle, CheckCircle2, User, HelpCircle, MapPin } from 'lucide-react';
import { 
  RoofInputs, 
  CalculationResults, 
  ParaParaInputs, 
  ParaParaResults, 
  FuringInputs, 
  FuringResults, 
  AtapInputs, 
  AtapResults 
} from '../types';
import { formatNumber, getAtapProfileLabel } from '../utils';

interface ConsultationBannerProps {
  activeTab: 'rangkaAtap' | 'paraPara' | 'furing' | 'kebutuhanAtap';
  roofInputs: RoofInputs;
  roofResults: CalculationResults | null;
  paraParaInputs?: ParaParaInputs;
  paraParaResults?: ParaParaResults | null;
  furingInputs?: FuringInputs;
  furingResults?: FuringResults | null;
  atapInputs?: AtapInputs;
  atapResults?: AtapResults | null;
}

const REFERRAL_SOURCES = [
  'Billboard',
  'Televisi',
  'Radio',
  'Pameran',
  'Ig',
  'Tiktok',
  'Website'
];

const BILLBOARD_CITIES = [
  'KENDARI',
  'JAKARTA ARAH BANDARA',
  'BANJARMASIN',
  'MAKASSAR',
  'SURABAYA',
  'SAMARINDA',
  'PALU',
  'MANADO',
  'CIREBON',
  'LAMPUNG',
  'BANDUNG',
  'BOGOR',
  'PEKANBARU',
  'PALEMBANG',
  'JAMBI',
  'Lainnya'
];

export default function ConsultationBanner({
  activeTab,
  roofInputs,
  roofResults,
  paraParaInputs,
  paraParaResults,
  furingInputs,
  furingResults,
  atapInputs,
  atapResults
}: ConsultationBannerProps) {
  const [nama, setNama] = useState('');
  const [sumberInfo, setSumberInfo] = useState('');
  const [kotaBillboard, setKotaBillboard] = useState('');
  const [kotaLainnya, setKotaLainnya] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleWhatsAppConsultation = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nama.trim()) {
      setErrorMsg('Silakan masukkan nama lengkap Anda.');
      return;
    }

    if (!sumberInfo) {
      setErrorMsg('Silakan pilih dari mana Anda mengetahui Kencana.');
      return;
    }

    let finalSumber = sumberInfo;
    if (sumberInfo === 'Billboard') {
      if (!kotaBillboard) {
        setErrorMsg('Silakan pilih kota lokasi Billboard yang Anda lihat.');
        return;
      }
      if (kotaBillboard === 'Lainnya') {
        if (!kotaLainnya.trim()) {
          setErrorMsg('Silakan tuliskan nama kota lokasi Billboard.');
          return;
        }
        finalSumber = `Billboard (${kotaLainnya.trim()})`;
      } else {
        finalSumber = `Billboard (${kotaBillboard})`;
      }
    }

    setErrorMsg('');

    let categoryName = '';
    let detailsText = '';

    if (activeTab === 'rangkaAtap' && roofResults) {
      categoryName = `Rangka Atap Baja Ringan (${roofInputs.roofType || 'Pelana'})`;
      detailsText = `
- Model Atap: ${roofInputs.roofType || 'Pelana'}
- Dimensi Atap: ${roofInputs.lebarAtap}m x ${roofInputs.panjangAtap}m | Overstek: ${roofInputs.overstek}m | Sudut Kemiringan: ${roofInputs.sudutKemiringan}°
- Volume Atap: ${formatNumber(roofResults.volumeAtap, 1)} m²
- Kebutuhan Kanal C Utama: ${roofResults.jumlahKanalCRounded} Batang (${roofResults.jumlahKanalC} btg)
- Kebutuhan Batang Reng: ${roofResults.jumlahRengRounded} Batang (${roofResults.jumlahReng} btg)
- Kebutuhan Sekrup Pengunci: ${formatNumber(roofResults.jumlahSekrup)} Pcs`.trim();
    } else if (activeTab === 'paraPara' && paraParaResults) {
      categoryName = 'Rangka Grid Para-Para Gantung';
      detailsText = `
- Dimensi Area: ${paraParaInputs ? `${paraParaInputs.panjangArea / 1000}m x ${paraParaInputs.lebarArea / 1000}m` : ''} (${formatNumber(paraParaResults.area, 1)} m²)
- Tipe Profil: Hollow ${paraParaInputs?.tipeParaPara || '30x54'}
- Profil Hollow: ${formatNumber(paraParaResults.jumlahParaPara)} Batang
- Gantungan Hanger: ${formatNumber(paraParaResults.jumlahHanger)} Batang
- Braket L Penahan: ${formatNumber(paraParaResults.braketL)} Pcs`.trim();
    } else if (activeTab === 'furing' && furingResults) {
      categoryName = 'Rangka Plafon Furing System';
      const areaPlafon = furingInputs ? ((furingInputs.lebarArea * furingInputs.panjangArea) / 1000000) : 0;
      detailsText = `
- Area Plafon: ${formatNumber(areaPlafon, 1)} m² (${furingInputs ? `${furingInputs.panjangArea / 1000}m x ${furingInputs.lebarArea / 1000}m` : ''})
- Tipe Furing: ${furingInputs?.tipeFuring || '33x15'} (Tebal: ${furingInputs?.tebalFuring || 0.35} mm)
- Batang Furing Utama: ${formatNumber(furingResults.jumlahBatangFuring)} Batang
- Gantungan Hanger: ${formatNumber(furingResults.jumlahBatangHanger)} Batang
- Bracket L Penahan: ${formatNumber(furingResults.jumlahBracketL)} Pcs
- Aksesoris Tie Rod: ${formatNumber(furingResults.jumlahTieRod)} Pcs`.trim();
    } else if (activeTab === 'kebutuhanAtap' && atapResults) {
      categoryName = `Penutup Atap Kencana (${getAtapProfileLabel(atapInputs?.jenisAtap)})`;
      detailsText = `
- Profil Penutup Atap: ${getAtapProfileLabel(atapInputs?.jenisAtap)}
- Model Konstruksi: Atap ${atapResults.modelAtap === 'Pelana' ? 'Pelana (2 Sisi Miring)' : 'Sandar (1 Sisi Miring)'}
- Dimensi Lereng x Lebar Bentang: ${atapResults.panjangAtap} m x ${atapResults.lebarAtap} m
- Total Lembar Kencana: ${formatNumber(atapResults.totalLembarOrder)} Lembar
- Total Meter Order: ${formatNumber(atapResults.totalMeterOrder, 1)} m'
- Aksesoris Fixing Strap: ${atapResults.fixingStrap > 0 ? `${formatNumber(atapResults.fixingStrap)} Pcs` : 'Tidak Diperlukan'}`.trim();
    }

    const message = `*Konsultasi Teknis & Detail Harga*

Halo Sales PT Kencana Maju Bersama,

Saya ingin berkonsultasi mengenai rekomendasi material, penyesuaian detail ukuran lapangan, dan harga resmi KENCANA untuk estimasi proyek berikut:

👤 DATA KONSULTASI:
- Nama: ${nama.trim()}
- Sumber Informasi: ${finalSumber}

📋 DETAIL ESTIMASI KALKULATOR:
- Kategori Proyek: ${categoryName}
${detailsText}

Mohon informasi harga resmi dan bantuan lebih lanjut. Terima kasih!`.trim();

    const waUrl = `https://api.whatsapp.com/send/?phone=6281130189000&text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-200 mt-6 relative overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10">
        {/* Left Column: Heading, Badge, & Value Highlights */}
        <div className="lg:col-span-6 space-y-4 text-left">
          <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold tracking-wide uppercase border border-red-200 shadow-2xs">
            <MessageCircle size={14} className="text-red-600" />
            <span>Konsultasi Teknis &amp; Detail Harga</span>
          </div>

          <h3 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
            Konsultasikan Kebutuhan Material &amp; <span className="text-red-600">Dapatkan Harga Resmi</span>
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            Dapatkan rekomendasi material yang sesuai dengan kebutuhan di lapangan melalui Halo KENCANA di WhatsApp.
          </p>

          <div className="pt-2 space-y-2.5 text-xs text-slate-700 font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-red-600 shrink-0" />
              <span>Data kalkulasi terisi otomatis saat menghubungi WhatsApp Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-red-600 shrink-0" />
              <span>Dukungan teknis resmi bersertifikasi SNI dari PT Kencana Maju Bersama</span>
            </div>
          </div>
        </div>

        {/* Right Column: Lead Form (Nama, Sumber Info, Lokasi Billboard) */}
        <div className="lg:col-span-6">
          <form 
            onSubmit={handleWhatsAppConsultation}
            className="bg-slate-50/80 border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="border-b border-slate-200 pb-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                Formulir Konsultasi WhatsApp
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                Lengkapi data di bawah sebelum terhubung ke Halo KENCANA
              </p>
            </div>

            {/* Input: Nama */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <User size={14} className="text-red-600" />
                <span>Nama Lengkap</span>
                <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => {
                  setNama(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Masukkan Nama Anda"
                className="w-full bg-white border border-slate-300 focus:border-red-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all font-medium shadow-2xs"
              />
              <p className="text-[10px] text-slate-500 pl-1">Masukkan nama Anda</p>
            </div>

            {/* Input: Sumber Informasi */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <HelpCircle size={14} className="text-red-600" />
                <span>Sumber Informasi Produk Kencana</span>
                <span className="text-red-600">*</span>
              </label>
              <select
                value={sumberInfo}
                onChange={(e) => {
                  setSumberInfo(e.target.value);
                  setKotaBillboard('');
                  setKotaLainnya('');
                  if (errorMsg) setErrorMsg('');
                }}
                className="w-full bg-white border border-slate-300 focus:border-red-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all font-medium cursor-pointer shadow-2xs"
              >
                <option value="" disabled className="text-slate-400">
                  -- Pilih Sumber Informasi --
                </option>
                {REFERRAL_SOURCES.map((src) => (
                  <option key={src} value={src} className="text-slate-900">
                    {src}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 pl-1">Pilih sumber informasi awal Anda</p>
            </div>

            {/* Conditional Billboard City Selection */}
            {sumberInfo === 'Billboard' && (
              <div className="space-y-3 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin size={14} className="text-red-600" />
                    <span>Lokasi Kota Billboard</span>
                    <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={kotaBillboard}
                    onChange={(e) => {
                      setKotaBillboard(e.target.value);
                      if (e.target.value !== 'Lainnya') {
                        setKotaLainnya('');
                      }
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="w-full bg-white border border-slate-300 focus:border-red-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all font-medium cursor-pointer shadow-2xs"
                  >
                    <option value="" disabled className="text-slate-400">
                      -- Pilih Kota Billboard --
                    </option>
                    {BILLBOARD_CITIES.map((city) => (
                      <option key={city} value={city} className="text-slate-900">
                        {city === 'Lainnya' ? 'Lainnya...' : city}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-500 pl-1">Pilih kota tempat Anda melihat billboard KENCANA</p>
                </div>

                {/* If 'Lainnya' is selected, provide manual text input */}
                {kotaBillboard === 'Lainnya' && (
                  <div className="space-y-1.5 text-left animate-in fade-in slide-in-from-top-1 duration-150">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <span>Tulis Nama Kota</span>
                      <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={kotaLainnya}
                      onChange={(e) => {
                        setKotaLainnya(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Contoh: Semarang, Malang, Denpasar, dll"
                      className="w-full bg-white border border-slate-300 focus:border-red-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all font-medium shadow-2xs"
                    />
                    <p className="text-[10px] text-slate-500 pl-1">Tuliskan nama kota lokasi billboard yang Anda lihat</p>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-50 border border-red-300 rounded-xl p-3 flex items-center gap-2 text-xs text-red-800 font-semibold animate-in fade-in">
                <AlertCircle size={15} className="text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* CTA Button */}
            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-black text-xs sm:text-sm py-3.5 px-5 rounded-xl shadow-md shadow-red-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer border border-red-600 hover:scale-[1.01] active:scale-[0.99]"
            >
              <MessageCircle size={18} />
              <span>Konsultasi Sekarang</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
