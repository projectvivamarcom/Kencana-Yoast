/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RotateCcw, HelpCircle, Calculator, Hash, Ruler, Check } from 'lucide-react';
import { 
  AtapInputs, 
  DEFAULT_ATAP_INPUTS,
  DEFAULT_ATAP_PRICES
} from '../types';
import { ATAP_PROFILES } from '../utils';

interface AtapFormProps {
  onCalculate: (inputs: AtapInputs, prices: any) => void;
  onReset: () => void;
  isCalculating: boolean;
}

export default function AtapForm({ onCalculate, onReset, isCalculating }: AtapFormProps) {
  const [inputs, setInputs] = useState<AtapInputs>(DEFAULT_ATAP_INPUTS);

  const handleInputChange = (field: keyof AtapInputs, value: any) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCalculating) return;
    onCalculate(inputs, DEFAULT_ATAP_PRICES);
  };

  const handleFormReset = () => {
    setInputs(DEFAULT_ATAP_INPUTS);
    onReset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" id="atap-estimator-form">
      {/* Parameter card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-mono font-bold">1</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Parameter Desain Atap KENCANA
          </h3>
        </div>

        {/* Jenis / Profil Atap - Full Width or Clean Row */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
            <Hash size={14} className="text-slate-400" />
            Jenis / Profil Atap
          </label>
          <select
            value={inputs.jenisAtap}
            onChange={(e) => handleInputChange('jenisAtap', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none cursor-pointer transition-all"
          >
            {ATAP_PROFILES.map((prof) => (
              <option key={prof.value} value={prof.value}>
                {prof.label}
              </option>
            ))}
          </select>
        </div>

        {/* Model Konstruksi Atap - Aligned Interactive Cards */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
            <Ruler size={14} className="text-slate-400" />
            Model Konstruksi Atap
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card Atap Pelana */}
            <button
              type="button"
              onClick={() => handleInputChange('modelAtap', 'Pelana')}
              className={`group relative text-left rounded-xl overflow-hidden border-2 transition-all p-3 flex flex-col justify-between h-[185px] cursor-pointer ${
                inputs.modelAtap === 'Pelana'
                  ? 'border-red-600 bg-red-50/20 ring-4 ring-red-500/5'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center relative p-1">
                {/* Inline Isometric 3D Gable House */}
                <svg viewBox="0 0 160 140" className="w-full h-full max-h-[110px] group-hover:scale-105 transition-transform duration-300" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Left Wall face (light red) */}
                  <polygon points="20,100 75,123 75,73 20,53" fill="#ef4444" />
                  {/* Right Wall face (darker red) */}
                  <polygon points="75,123 135,99 135,49 105,24 75,73" fill="#b91c1c" />
                  {/* Front-left Roof slope (slate-400) */}
                  <polygon points="50,4 105,24 75,73 20,53" fill="#94a3b8" />
                  
                  {/* Roof edge trim / lines */}
                  <line x1="20" y1="53" x2="75" y2="73" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="75" y1="73" x2="105" y2="24" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="105" y1="24" x2="135" y2="49" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" />
                  <line x1="20" y1="53" x2="50" y2="4" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" />
                  <line x1="50" y1="4" x2="105" y2="24" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />

                  {/* Windows on left wall */}
                  <polygon points="32,75 42,79 42,63 32,59" fill="#f1f5f9" opacity="0.85" />
                  <polygon points="52,83 62,87 62,71 52,67" fill="#f1f5f9" opacity="0.85" />
                  {/* Window on right wall */}
                  <polygon points="112,78 122,74 122,59 112,63" fill="#f1f5f9" opacity="0.85" />
                  {/* Door on right wall */}
                  <polygon points="85,114 97,109 97,80 85,85" fill="#475569" />
                </svg>
              </div>
              
              <div className="flex items-center justify-between w-full mt-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Atap Pelana</h4>
                  <p className="text-[10px] text-slate-400 font-semibold">Gable - 2 Sisi Miring</p>
                </div>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                  inputs.modelAtap === 'Pelana' ? 'bg-red-600 text-white' : 'border border-slate-300'
                }`}>
                  {inputs.modelAtap === 'Pelana' && <Check size={12} />}
                </div>
              </div>
            </button>

            {/* Card Atap Sandar */}
            <button
              type="button"
              onClick={() => handleInputChange('modelAtap', 'Skillion')}
              className={`group relative text-left rounded-xl overflow-hidden border-2 transition-all p-3 flex flex-col justify-between h-[185px] cursor-pointer ${
                inputs.modelAtap === 'Skillion'
                  ? 'border-red-600 bg-red-50/20 ring-4 ring-red-500/5'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center relative p-1">
                {/* Inline Isometric 3D Skillion / Shed House */}
                <svg viewBox="0 0 160 140" className="w-full h-full max-h-[110px] group-hover:scale-105 transition-transform duration-300" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Left Wall face (light red) - sloping up to high front-left (20,35) */}
                  <polygon points="20,100 75,123 75,73 20,35" fill="#ef4444" />
                  {/* Right Wall face (darker red) */}
                  <polygon points="75,123 135,99 135,49 75,73" fill="#b91c1c" />
                  
                  {/* Single Sloped Roof (slate-400) */}
                  <polygon points="20,35 80,11 135,49 75,73" fill="#94a3b8" />
                  
                  {/* Roof edge trim / lines */}
                  <line x1="20" y1="35" x2="75" y2="73" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="75" y1="73" x2="135" y2="49" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="20" y1="35" x2="80" y2="11" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="80" y1="11" x2="135" y2="49" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" />

                  {/* Windows on left wall */}
                  <polygon points="32,75 42,79 42,63 32,59" fill="#f1f5f9" opacity="0.85" />
                  <polygon points="52,83 62,87 62,71 52,67" fill="#f1f5f9" opacity="0.85" />
                  {/* Window on right wall */}
                  <polygon points="112,78 122,74 122,59 112,63" fill="#f1f5f9" opacity="0.85" />
                  {/* Door on right wall */}
                  <polygon points="85,114 97,109 97,80 85,85" fill="#475569" />
                </svg>
              </div>
              
              <div className="flex items-center justify-between w-full mt-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Atap Sandar</h4>
                  <p className="text-[10px] text-slate-400 font-semibold">Shed / Skillion - 1 Sisi Miring</p>
                </div>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                  inputs.modelAtap === 'Skillion' ? 'bg-red-600 text-white' : 'border border-slate-300'
                }`}>
                  {inputs.modelAtap === 'Skillion' && <Check size={12} />}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Input Dimensions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Panjang Atap */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">
              Panjang Atap
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                min="0.5"
                max="50"
                step="0.05"
                required
                value={inputs.panjangAtap || ''}
                onChange={(e) => handleInputChange('panjangAtap', parseFloat(e.target.value) || 0)}
                className="w-full pl-3.5 pr-12 py-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none font-mono transition-all"
                placeholder="Contoh: 6.0"
              />
              <span className="absolute right-3.5 text-xs font-bold text-slate-400">meter</span>
            </div>
          </div>

          {/* Lebar Atap */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">
              Lebar Atap
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                min="0.5"
                max="100"
                step="0.05"
                required
                value={inputs.lebarAtap || ''}
                onChange={(e) => handleInputChange('lebarAtap', parseFloat(e.target.value) || 0)}
                className="w-full pl-3.5 pr-12 py-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none font-mono transition-all"
                placeholder="Contoh: 10.0"
              />
              <span className="absolute right-3.5 text-xs font-bold text-slate-400">meter</span>
            </div>
          </div>
        </div>

        {/* Informative Note block */}
        <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-100 flex gap-2.5">
          <HelpCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-500 leading-relaxed">
            * <b>Panjang Atap</b> adalah panjang miring dari puncak atap (nok) ke talang air.
            <br />
            * <b>Lebar Atap</b> adalah panjang horizontal sisi yang dipasangi penutup atap.
            <br />
            * Sistem akan menghitung jumlah lembar, total meter lari, aksesoris <i>Fixing Strap</i> (jika jenis atap kancing/clip), dan perkiraan kebutuhan sekrup.
          </p>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleFormReset}
          className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-3 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw size={14} />
          <span>Reset Form</span>
        </button>
        <button
          type="submit"
          disabled={isCalculating}
          className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-extrabold px-6 py-3 rounded-xl text-xs shadow-md shadow-red-600/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Calculator size={15} />
          <span>{isCalculating ? 'Sedang Menghitung...' : 'Hitung Kebutuhan Atap'}</span>
        </button>
      </div>
    </form>
  );
}
