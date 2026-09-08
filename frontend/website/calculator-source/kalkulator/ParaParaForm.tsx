/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RotateCcw, HelpCircle, Calculator, Hash, Ruler } from 'lucide-react';
import { 
  ParaParaInputs, 
  DEFAULT_PARAPARA_INPUTS,
  DEFAULT_PARAPARA_PRICES
} from '../types';

interface ParaParaFormProps {
  onCalculate: (inputs: ParaParaInputs, prices: any) => void;
  onReset: () => void;
  isCalculating: boolean;
}

export default function ParaParaForm({ onCalculate, onReset, isCalculating }: ParaParaFormProps) {
  const [inputs, setInputs] = useState<ParaParaInputs>(DEFAULT_PARAPARA_INPUTS);

  const handleInputChange = (field: keyof ParaParaInputs, value: any) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCalculating) return;
    onCalculate(inputs, DEFAULT_PARAPARA_PRICES);
  };

  const handleFormReset = () => {
    setInputs(DEFAULT_PARAPARA_INPUTS);
    onReset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" id="para-para-estimator-form">
      {/* Parameter card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-mono font-bold">1</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Parameter Desain Para-Para KENCANA
          </h3>
        </div>

        {/* Grid 2 Column for Tipe and Hanger */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <Hash size={14} className="text-slate-400" />
              Tipe Para-Para
            </label>
            <select
              value={inputs.tipeParaPara}
              onChange={(e) => handleInputChange('tipeParaPara', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none cursor-pointer transition-all"
            >
              <option value="30x54">Para - Para 30x54</option>
              <option value="30x79">Para - Para 30x79</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <Ruler size={14} className="text-slate-400" />
              Jarak Gantungan Hanger
            </label>
            <select
              value={inputs.jarakHanger}
              onChange={(e) => handleInputChange('jarakHanger', parseInt(e.target.value) || 1200)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none cursor-pointer transition-all"
            >
              <option value="1200">1200 mm (Standar Umum)</option>
              <option value="1500">1500 mm (Jarak Lebar)</option>
            </select>
          </div>
        </div>

        {/* Input Dimensions with clean text input blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Panjang Area */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-600">
                Panjang Area (L)
              </label>
              <span className="text-[10px] text-slate-400 font-semibold font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                Konversi: {(inputs.panjangArea / 1000).toFixed(2)} m
              </span>
            </div>
            <div className="relative flex items-center">
              <input
                type="number"
                min="500"
                max="50000"
                step="100"
                required
                value={inputs.panjangArea || ''}
                onChange={(e) => handleInputChange('panjangArea', parseInt(e.target.value) || 0)}
                className="w-full pl-3.5 pr-12 py-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none font-mono transition-all"
                placeholder="Contoh: 4000"
              />
              <span className="absolute right-3.5 text-xs font-bold text-slate-400">mm</span>
            </div>
          </div>

          {/* Lebar Area */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-600">
                Lebar Area (W)
              </label>
              <span className="text-[10px] text-slate-400 font-semibold font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                Konversi: {(inputs.lebarArea / 1000).toFixed(2)} m
              </span>
            </div>
            <div className="relative flex items-center">
              <input
                type="number"
                min="500"
                max="50000"
                step="100"
                required
                value={inputs.lebarArea || ''}
                onChange={(e) => handleInputChange('lebarArea', parseInt(e.target.value) || 0)}
                className="w-full pl-3.5 pr-12 py-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none font-mono transition-all"
                placeholder="Contoh: 3000"
              />
              <span className="absolute right-3.5 text-xs font-bold text-slate-400">mm</span>
            </div>
          </div>
        </div>

        {/* Jarak Spasi Grid */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-600 block">
            Jarak Spasi Grid Para-Para
          </label>
          <select
            value={inputs.jarakSpasi}
            onChange={(e) => handleInputChange('jarakSpasi', parseInt(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none cursor-pointer transition-all"
          >
            <option value={0}>Opsi 0 (Plong 42 mm)</option>
            <option value={1}>Opsi 1 (Plong 54 mm)</option>
            <option value={2}>Opsi 2 (Plong 60 mm)</option>
            <option value={3}>Opsi 3 (Plong 75 mm)</option>
          </select>
        </div>
      </div>

      {/* Advice Box */}
      <div className="bg-red-50/50 rounded-xl p-4 flex items-start gap-3 border border-red-100/60">
        <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0 mt-0.5">
          <HelpCircle size={16} />
        </div>
        <div className="text-xs">
          <span className="font-bold text-red-800 block mb-0.5">Rekomendasi Konstruksi</span>
          <span className="text-red-700/80 leading-relaxed italic block">
            Pilih profil KENCANA sesuai beban gantung dan jarak antargrid agar struktur tetap kuat dan stabil.
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={handleFormReset}
          className="px-5 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all flex items-center justify-center cursor-pointer"
          title="Reset Formulir"
        >
          <RotateCcw size={18} />
        </button>

        <button
          type="submit"
          disabled={isCalculating}
          className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-600/60 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-600/15 transition-all flex items-center justify-center space-x-2 group cursor-pointer text-sm"
        >
          <Calculator size={18} className="group-hover:rotate-6 transition-transform" />
          <span>{isCalculating ? 'Menghitung...' : 'Hitung Estimasi Para-Para'}</span>
        </button>
      </div>
    </form>
  );
}
