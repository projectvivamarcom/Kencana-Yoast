/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings2, 
  HelpCircle, 
  Sliders, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp, 
  Calculator, 
  Compass, 
  Hammer, 
  Check 
} from 'lucide-react';
import { 
  RoofInputs, 
  MaterialCostConfig, 
  DEFAULT_INPUTS, 
  DEFAULT_PRICES, 
  SLOPE_ANGLE_COS_MAP 
} from '../types';

interface KalkulatorFormProps {
  onCalculate: (inputs: RoofInputs, prices: MaterialCostConfig) => void;
  onReset: () => void;
  isCalculating: boolean;
}

export default function KalkulatorForm({ onCalculate, onReset, isCalculating }: KalkulatorFormProps) {
  // Local state for inputs and price config
  const [inputs, setInputs] = useState<RoofInputs>(DEFAULT_INPUTS);
  const [prices, setPrices] = useState<MaterialCostConfig>(DEFAULT_PRICES);
  const [showAdvancedPrices, setShowAdvancedPrices] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');

  // Handle Input Changes
  const handleInputChange = (field: keyof RoofInputs, value: any) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePriceChange = (field: keyof MaterialCostConfig, value: number) => {
    setPrices((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // Run calculation flow with step-by-step loading feedback
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCalculating) return;
    
    // Simulate manual estimation steps
    onCalculate(inputs, prices);
  };

  // Perform a full visual reset
  const handleFormReset = () => {
    setInputs(DEFAULT_INPUTS);
    setPrices(DEFAULT_PRICES);
    onReset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" id="kalkulator-baja-ringan-form">
      {/* 1. MODEL ATAP SELECTOR */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative">
        <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 mb-4">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-red-600 text-[10px] font-mono">1</span>
          Pilih Model Desain Atap KENCANA
        </label>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Pelana Card */}
          <button
            type="button"
            onClick={() => handleInputChange('roofType', 'Pelana')}
            className={`group relative text-left rounded-xl overflow-hidden border-2 transition-all p-3 flex flex-col justify-between h-[185px] cursor-pointer ${
              inputs.roofType === 'Pelana'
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
            
            <div className="flex items-center justify-between w-full mt-2.5">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Atap Pelana</h4>
              </div>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                inputs.roofType === 'Pelana' ? 'bg-red-600 text-white' : 'border border-slate-300'
              }`}>
                {inputs.roofType === 'Pelana' && <Check size={12} />}
              </div>
            </div>
          </button>

          {/* Limas Card */}
          <button
            type="button"
            onClick={() => handleInputChange('roofType', 'Limas')}
            className={`group relative text-left rounded-xl overflow-hidden border-2 transition-all p-3 flex flex-col justify-between h-[185px] cursor-pointer ${
              inputs.roofType === 'Limas'
                ? 'border-red-600 bg-red-50/20 ring-4 ring-red-500/5'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center relative p-1">
              {/* Inline Isometric 3D Hip House */}
              <svg viewBox="0 0 160 140" className="w-full h-full max-h-[110px] group-hover:scale-105 transition-transform duration-300" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Left Wall face (light red) */}
                <polygon points="20,100 75,123 75,73 20,53" fill="#ef4444" />
                {/* Right Wall face (darker red) */}
                <polygon points="75,123 135,99 135,49 75,73" fill="#b91c1c" />
                
                {/* Front-left sloped roof facet (triangle / hip end - light slate) */}
                <polygon points="20,53 75,73 62.5,22" fill="#94a3b8" />
                {/* Front-right sloped roof facet (trapezoid - dark slate) */}
                <polygon points="75,73 135,49 92.5,10 62.5,22" fill="#475569" />
                
                {/* Roof edge trim / lines */}
                <line x1="20" y1="53" x2="75" y2="73" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="75" y1="73" x2="135" y2="49" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                
                <line x1="20" y1="53" x2="62.5" y2="22" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="75" y1="73" x2="62.5" y2="22" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="62.5" y1="22" x2="92.5" y2="10" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
                <line x1="135" y1="49" x2="92.5" y2="10" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />

                {/* Windows on left wall */}
                <polygon points="32,75 42,79 42,63 32,59" fill="#f1f5f9" opacity="0.85" />
                <polygon points="52,83 62,87 62,71 52,67" fill="#f1f5f9" opacity="0.85" />
                {/* Window on right wall */}
                <polygon points="112,78 122,74 122,59 112,63" fill="#f1f5f9" opacity="0.85" />
                {/* Door on right wall */}
                <polygon points="85,114 97,109 97,80 85,85" fill="#475569" />
              </svg>
            </div>
            
            <div className="flex items-center justify-between w-full mt-2.5">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Atap Limas</h4>
              </div>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                inputs.roofType === 'Limas' ? 'bg-red-600 text-white' : 'border border-slate-300'
              }`}>
                {inputs.roofType === 'Limas' && <Check size={12} />}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* 2. CORE GEOMETRY FIELDS */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 mb-6">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-red-600 text-[10px] font-mono">2</span>
          Masukkan Dimensi Atap (m)
        </label>

        <div className="space-y-6">
          {/* Panjang Atap */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                Panjang Atap <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">L</span>
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="1"
                  max="100"
                  step="0.5"
                  value={inputs.panjangAtap}
                  onChange={(e) => handleInputChange('panjangAtap', parseFloat(e.target.value) || 0)}
                  className="w-24 px-3 py-1.5 text-right text-sm font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none font-mono"
                />
                <span className="text-xs text-slate-400 font-medium">Meter</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="2"
                max="50"
                step="0.5"
                value={inputs.panjangAtap}
                onChange={(e) => handleInputChange('panjangAtap', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
            </div>
          </div>

          {/* Lebar Atap */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                Lebar Atap <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">W</span>
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="1"
                  max="100"
                  step="0.5"
                  value={inputs.lebarAtap}
                  onChange={(e) => handleInputChange('lebarAtap', parseFloat(e.target.value) || 0)}
                  className="w-24 px-3 py-1.5 text-right text-sm font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none font-mono"
                />
                <span className="text-xs text-slate-400 font-medium">Meter</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="2"
                max="50"
                step="0.5"
                value={inputs.lebarAtap}
                onChange={(e) => handleInputChange('lebarAtap', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
            </div>
          </div>

          {/* Overstek */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                Overstek / Overhang Sisi Kiri & Kanan
                <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">Overstek</span>
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={inputs.overstek}
                  onChange={(e) => handleInputChange('overstek', parseFloat(e.target.value) || 0)}
                  className="w-24 px-3 py-1.5 text-right text-sm font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none font-mono"
                />
                <span className="text-xs text-slate-400 font-medium">Meter</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={inputs.overstek}
                onChange={(e) => handleInputChange('overstek', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
            </div>
          </div>

          {/* Sudut Kemiringan Dropdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Compass size={16} className="text-slate-400" />
                Sudut Kemiringan Atap (°)
              </label>
              <div className="relative">
                <select
                  value={inputs.sudutKemiringan}
                  onChange={(e) => handleInputChange('sudutKemiringan', parseInt(e.target.value) || 30)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none appearance-none cursor-pointer"
                >
                  {Object.keys(SLOPE_ANGLE_COS_MAP).map((angle) => (
                    <option key={angle} value={angle}>
                      {angle}° (Cosinus: {SLOPE_ANGLE_COS_MAP[parseInt(angle)]})
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>

            <div className="bg-red-50/50 rounded-xl p-4 flex items-center gap-3 border border-red-100">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <HelpCircle size={20} />
              </div>
              <div className="text-xs">
                <span className="font-bold text-red-800 block mb-0.5">Rekomendasi Sudut</span>
                <span className="text-red-700/80 leading-relaxed italic">
                  Kemiringan standar atap baja ringan berkisar antara <b>25° s/d 35°</b> untuk limpasan hujan optimal.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ACTION BUTTONS (Manual Hitung Estimasi Flow) */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="submit"
          disabled={isCalculating}
          className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-600/60 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 group cursor-pointer"
        >
          {isCalculating ? (
            <>
              <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
              <span>Mengevaluasi Struktur...</span>
            </>
          ) : (
            <>
              <Calculator size={18} />
              <span>HITUNG ESTIMASI RANGKA ATAP</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleFormReset}
          className="px-6 py-4 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-100 text-slate-600 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
          title="Reset Form"
        >
          <RotateCcw size={16} />
          <span className="sm:inline">Reset</span>
        </button>
      </div>
    </form>
  );
}
