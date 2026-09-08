/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RotateCcw, HelpCircle, Calculator, Layers } from 'lucide-react';
import { 
  FuringInputs, 
  DEFAULT_FURING_INPUTS,
  DEFAULT_FURING_PRICES
} from '../types';

interface FuringFormProps {
  onCalculate: (inputs: FuringInputs, prices: any) => void;
  onReset: () => void;
  isCalculating: boolean;
}

export default function FuringForm({ onCalculate, onReset, isCalculating }: FuringFormProps) {
  const [inputs, setInputs] = useState<FuringInputs>(DEFAULT_FURING_INPUTS);

  const handleInputChange = (field: keyof FuringInputs, value: any) => {
    setInputs((prev) => {
      const next = {
        ...prev,
        [field]: value
      };
      
      // Auto linkage logic:
      // If Jarak Furing is 600 -> Jarak Hanger is 1200 (and vice versa)
      // If Jarak Furing is 1200 -> Jarak Hanger is 600 (and vice versa)
      if (field === 'jarakFuring') {
        if (value === 600) {
          next.jarakHanger = 1200;
        } else if (value === 1200) {
          next.jarakHanger = 600;
        }
      } else if (field === 'jarakHanger') {
        if (value === 1200) {
          next.jarakFuring = 600;
        } else if (value === 600) {
          next.jarakFuring = 1200;
        }
      }
      
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCalculating) return;
    // Pass default prices since logic doesn't use it or expects it for signature compatibility
    onCalculate(inputs, DEFAULT_FURING_PRICES);
  };

  const handleFormReset = () => {
    setInputs(DEFAULT_FURING_INPUTS);
    onReset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" id="furing-estimator-form">
      {/* Dimensions card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-6">
        <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 mb-2">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-[10px] font-mono">1</span>
          Parameter Desain Plafon Furing KENCANA
        </label>

        {/* Tipe Furing & Tebal */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">
              Tipe Furing
            </span>
            <select
              value={inputs.tipeFuring}
              onChange={(e) => handleInputChange('tipeFuring', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
            >
              <option value="33x15">Furing 33x15</option>
              <option value="35x15">Furing 35x15</option>
            </select>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">
              Tebal Baja Furing
            </span>
            <select
              value={inputs.tebalFuring}
              onChange={(e) => handleInputChange('tebalFuring', parseFloat(e.target.value) || 0.35)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
            >
              {[0.35, 0.40, 0.45, 0.50, 0.55].map((t) => (
                <option key={t} value={t}>{t.toFixed(2)} mm {t === 0.35 ? '(Standar)' : ''}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Panjang Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Panjang Plafon Ruangan (L)
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="500"
                max="50000"
                step="100"
                value={inputs.panjangArea}
                onChange={(e) => handleInputChange('panjangArea', parseInt(e.target.value) || 0)}
                className="w-24 px-3 py-1.5 text-right text-sm font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none font-mono"
              />
              <span className="text-xs text-slate-400 font-medium">mm</span>
            </div>
          </div>
          <input
            type="range"
            min="1000"
            max="15000"
            step="100"
            value={inputs.panjangArea}
            onChange={(e) => handleInputChange('panjangArea', parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600"
          />
          <div className="text-[10px] text-slate-400 flex justify-between">
            <span>1,000 mm (1m)</span>
            <span>Konversi: <b>{(inputs.panjangArea / 1000).toFixed(2)} m</b></span>
            <span>15,000 mm (15m)</span>
          </div>
        </div>

        {/* Lebar Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Lebar Plafon Ruangan (W)
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="500"
                max="50000"
                step="100"
                value={inputs.lebarArea}
                onChange={(e) => handleInputChange('lebarArea', parseInt(e.target.value) || 0)}
                className="w-24 px-3 py-1.5 text-right text-sm font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none font-mono"
              />
              <span className="text-xs text-slate-400 font-medium">mm</span>
            </div>
          </div>
          <input
            type="range"
            min="1000"
            max="15000"
            step="100"
            value={inputs.lebarArea}
            onChange={(e) => handleInputChange('lebarArea', parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600"
          />
          <div className="text-[10px] text-slate-400 flex justify-between">
            <span>1,000 mm (1m)</span>
            <span>Konversi: <b>{(inputs.lebarArea / 1000).toFixed(2)} m</b></span>
            <span>15,000 mm (15m)</span>
          </div>
        </div>

        {/* Spacing Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Jarak Furing */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">
              Jarak Antar Furing
            </span>
            <select
              value={inputs.jarakFuring}
              onChange={(e) => handleInputChange('jarakFuring', parseInt(e.target.value) || 600)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
            >
              <option value="600">600 mm (Sangat Kokoh)</option>
              <option value="1200">1200 mm (Standar Umum)</option>
            </select>
          </div>

          {/* Jarak Hanger */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">
              Jarak Gantungan Hanger
            </span>
            <select
              value={inputs.jarakHanger}
              onChange={(e) => handleInputChange('jarakHanger', parseInt(e.target.value) || 1200)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
            >
              <option value="600">600 mm (Kerapatan Tinggi)</option>
              <option value="1200">1200 mm (Rekomendasi Pabrik)</option>
            </select>
          </div>
        </div>

        {/* Berat Plafon Gypsum */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-700">
              Beban Plafon Panel & Aksesoris
            </span>
            <span className="text-xs font-bold text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded">
              kg/m²
            </span>
          </div>
          <input
            type="number"
            min="1"
            max="100"
            step="0.1"
            value={inputs.beratPlafon}
            onChange={(e) => handleInputChange('beratPlafon', parseFloat(e.target.value) || 0)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
            placeholder="Contoh: 10"
          />
          <div className="text-[10px] text-slate-400">
            * Contoh: 10 kg/m² (Gypsum 9mm), 15 kg/m² (Gypsum 12mm), 20 kg/m² (Kalsiboard)
          </div>
        </div>
      </div>

      {/* Recommended Box */}
      <div className="bg-red-50/50 rounded-xl p-4 flex items-center gap-3 border border-red-100">
        <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0">
          <HelpCircle size={20} />
        </div>
        <div className="text-xs">
          <span className="font-bold text-red-800 block mb-0.5">Rekomendasi Rangka Plafon</span>
          <span className="text-red-700/80 leading-relaxed italic">
            Pasang furing dengan jarak <b>600 mm</b> dan penggantung setiap <b>1.200 mm</b> untuk membantu menopang plafon gypsum standar agar tetap kuat dan stabil.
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
          className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-600/60 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 group cursor-pointer"
        >
          <Calculator size={18} className="group-hover:rotate-6 transition-transform" />
          <span>{isCalculating ? 'Menghitung...' : 'Hitung Estimasi Rangka Furing'}</span>
        </button>
      </div>
    </form>
  );
}
