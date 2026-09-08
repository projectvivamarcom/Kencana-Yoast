/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RoofInputs, 
  ParaParaInputs, 
  FuringInputs, 
  SLOPE_ANGLE_COS_MAP,
  AtapInputs
} from '../types';

interface RoofVisualizerProps {
  activeTab: 'rangkaAtap' | 'paraPara' | 'furing' | 'kebutuhanAtap';
  inputs: RoofInputs;
  paraParaInputs?: ParaParaInputs;
  furingInputs?: FuringInputs;
  atapInputs?: AtapInputs;
}

export default function RoofVisualizer({ 
  activeTab, 
  inputs, 
  paraParaInputs, 
  furingInputs,
  atapInputs
}: RoofVisualizerProps) {
  
  // 1. RANGKA ATAP GEOMETRY
  const { roofType, lebarAtap, panjangAtap, sudutKemiringan, overstek } = inputs;
  const maxDim = Math.max(lebarAtap, panjangAtap, 10);
  const scale = 220 / maxDim;
  const wPx = lebarAtap * scale;
  const lPx = panjangAtap * scale;
  const oPx = overstek * scale;
  const heightPx = Math.min(100, (lebarAtap / 2) * Math.tan((sudutKemiringan * Math.PI) / 180) * scale * 0.8);

  // 2. PARA-PARA GEOMETRY
  const pParaRaw = paraParaInputs || { tipeParaPara: '30x54' as const, panjangArea: 4000, lebarArea: 3000, jarakSpasi: 0, jarakHanger: 1200 };
  const spasiMap: Record<number, number> = { 0: 42, 1: 54, 2: 60, 3: 75 };
  const realSpasi = spasiMap[pParaRaw.jarakSpasi] !== undefined ? spasiMap[pParaRaw.jarakSpasi] : pParaRaw.jarakSpasi;
  const pPara = {
    panjangArea: pParaRaw.panjangArea / 1000,
    lebarArea: pParaRaw.lebarArea / 1000,
    jarakGrid: realSpasi / 10,
    jarakHanger: pParaRaw.jarakHanger / 10
  };
  const ppMax = Math.max(pPara.panjangArea, pPara.lebarArea, 4);
  const ppScale = 180 / ppMax;
  const ppW = pPara.lebarArea * ppScale;
  const ppL = pPara.panjangArea * ppScale;

  // 3. FURING GEOMETRY
  const furRaw = furingInputs || { tipeFuring: '33x15' as const, panjangArea: 4000, lebarArea: 4000, jarakFuring: 600, tebalFuring: 0.35, jarakHanger: 1200, beratPlafon: 10 };
  const fur = {
    panjangFuring: furRaw.panjangArea / 1000,
    lebarFuring: furRaw.lebarArea / 1000,
    jarakRangkaUtama: furRaw.jarakFuring / 10,
    jarakRangkaPembagi: furRaw.jarakHanger / 10
  };
  const frMax = Math.max(fur.panjangFuring, fur.lebarFuring, 4);
  const frScale = 180 / frMax;
  const frW = fur.lebarFuring * frScale;
  const frL = fur.panjangFuring * frScale;

  return (
    <div className="bg-slate-50/50 rounded-xl border border-slate-200 p-6 flex flex-col items-center justify-center relative overflow-hidden min-h-[380px] pointer-events-none select-none" id="roof-visualizer-container">
      {/* Visualizer Header */}
      <div className="absolute top-4 left-6 flex flex-col">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Interactive Diagram</span>
        <h4 className="text-sm font-bold text-slate-800">
          {activeTab === 'rangkaAtap' && "Visualisasi Struktur Atap"}
          {activeTab === 'paraPara' && "Rancangan Grid Para-Para"}
          {activeTab === 'furing' && "Pola Rangka Plafon Furing"}
        </h4>
      </div>

      <div className="absolute top-4 right-6 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-xs flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
        <span>
          {activeTab === 'rangkaAtap' && `${roofType} Live`}
          {activeTab === 'paraPara' && "Grid 2D Live"}
          {activeTab === 'furing' && "Ceiling Pattern Live"}
        </span>
      </div>

      {/* SVG Canvas */}
      <div className="w-full max-w-[480px] h-[280px] mt-8 flex items-center justify-center">
        <svg
          viewBox="0 0 500 300"
          className="w-full h-full drop-shadow-md overflow-visible"
        >
          {/* Definitions for arrow markers and gradients */}
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc2626" />
            </marker>
            <marker id="arrow-dark" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e293b" />
            </marker>
            <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7f1d1d" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="roofGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#1e293b" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="metalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="50%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>

          <AnimatePresence mode="wait">
            {/* TAB 1: RANGKA ATAP */}
            {activeTab === 'rangkaAtap' && roofType === 'Pelana' && (
              <motion.g
                key="pelana-render"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                {/* FRONT ELEVATION - Left */}
                <g transform="translate(40, 20)">
                  <rect x="50" y="140" width="120" height="60" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" strokeLinejoin="round" />
                  <rect x="70" y="155" width="22" height="30" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
                  <rect x="128" y="155" width="22" height="30" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
                  <polygon
                    points={`110,${140 - heightPx} ${50 - oPx},140 ${170 + oPx},140`}
                    fill="url(#roofGrad)"
                    stroke="#7f1d1d"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  {overstek > 0 && (
                    <g>
                      <line x1="50" y1="210" x2={50 - oPx} y2="210" stroke="#dc2626" strokeWidth="1" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
                      <line x1="50" y1="140" x2="50" y2="215" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
                      <line x1={50 - oPx} y1="140" x2={50 - oPx} y2="215" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
                      <text x={50 - oPx / 2} y="225" fill="#dc2626" fontSize="8" fontWeight="bold" textAnchor="middle">
                        {overstek.toFixed(1)}m
                      </text>
                    </g>
                  )}
                  <line x1="110" y1="140" x2="110" y2={140 - heightPx} stroke="#1e293b" strokeWidth="1.5" strokeDasharray="4 4" />
                  <line x1="175" y1="140" x2="175" y2={140 - heightPx} stroke="#1e293b" strokeWidth="1" />
                  <line x1="175" y1="140" x2="190" y2="140" stroke="#1e293b" strokeWidth="1" />
                  <line x1="175" y1={140 - heightPx} x2="190" y2={140 - heightPx} stroke="#1e293b" strokeWidth="1" />
                  <line x1="185" y1="140" x2="185" y2={140 - heightPx} stroke="#dc2626" strokeWidth="1" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
                  <text x="195" y={143 - heightPx / 2} fill="#dc2626" fontSize="8" fontWeight="bold" textAnchor="start">
                    {sudutKemiringan}°
                  </text>
                  <text x="110" y="215" fill="#1e293b" fontSize="9" fontWeight="700" textAnchor="middle">
                    TAMPAK DEPAN
                  </text>
                </g>
                {/* TOP ELEVATION - Right */}
                <g transform="translate(260, 20)">
                  <rect x="10" y="60" width="160" height="110" fill="url(#roofGrad2)" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <line x1="90" y1="60" x2="90" y2="170" stroke="#dc2626" strokeWidth="2.5" />
                  <line x1="45" y1="60" x2="45" y2="170" stroke="#ef4444" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="135" y1="60" x2="135" y2="170" stroke="#ef4444" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="10" y1="185" x2="170" y2="185" stroke="#1e293b" strokeWidth="1" markerEnd="url(#arrow-dark)" markerStart="url(#arrow-dark)" />
                  <text x="90" y="198" fill="#1e293b" fontSize="9" fontWeight="bold" textAnchor="middle">
                    Panjang (L) = {panjangAtap} m
                  </text>
                  <line x1="185" y1="60" x2="185" y2="170" stroke="#1e293b" strokeWidth="1" markerEnd="url(#arrow-dark)" markerStart="url(#arrow-dark)" />
                  <text x="195" y="120" fill="#1e293b" fontSize="9" fontWeight="bold" textAnchor="start">
                    Lebar (W) = {lebarAtap} m
                  </text>
                  <text x="90" y="45" fill="#64748b" fontSize="10" fontWeight="700" textAnchor="middle" letterSpacing="1">
                    TAMPAK ATAS
                  </text>
                </g>
              </motion.g>
            )}

            {activeTab === 'rangkaAtap' && roofType === 'Limas' && (
              <motion.g
                key="limas-render"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                {/* FRONT ELEVATION - Left */}
                <g transform="translate(40, 20)">
                  <rect x="50" y="140" width="120" height="60" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" strokeLinejoin="round" />
                  <polygon
                    points={`75,${140 - heightPx} 145,${140 - heightPx} ${170 + oPx},140 ${50 - oPx},140`}
                    fill="url(#roofGrad)"
                    stroke="#7f1d1d"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <line x1="110" y1="140" x2="110" y2={140 - heightPx} stroke="#1e293b" strokeWidth="1.5" strokeDasharray="4 4" />
                  <text x="110" y="215" fill="#1e293b" fontSize="9" fontWeight="700" textAnchor="middle">
                    TAMPAK DEPAN
                  </text>
                </g>
                {/* TOP ELEVATION - Right */}
                <g transform="translate(260, 20)">
                  <rect x="10" y="60" width="160" height="110" fill="url(#roofGrad2)" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="10,60 50,115 10,170" fill="#dc2626" fillOpacity="0.05" stroke="#dc2626" strokeWidth="1.5" />
                  <polygon points="170,60 130,115 170,170" fill="#dc2626" fillOpacity="0.05" stroke="#dc2626" strokeWidth="1.5" />
                  <line x1="50" y1="115" x2="130" y2="115" stroke="#dc2626" strokeWidth="2.5" />
                  <line x1="10" y1="60" x2="50" y2="115" stroke="#dc2626" strokeWidth="2" />
                  <line x1="10" y1="170" x2="50" y2="115" stroke="#dc2626" strokeWidth="2" />
                  <line x1="170" y1="60" x2="130" y2="115" stroke="#dc2626" strokeWidth="2" />
                  <line x1="170" y1="170" x2="130" y2="115" stroke="#dc2626" strokeWidth="2" />
                  <text x="90" y="45" fill="#64748b" fontSize="10" fontWeight="700" textAnchor="middle" letterSpacing="1">
                    TAMPAK ATAS (JURAI)
                  </text>
                  <text x="90" y="130" fill="#dc2626" fontSize="8" fontWeight="bold" textAnchor="middle">
                    Nok Tengah
                  </text>
                </g>
              </motion.g>
            )}

            {/* TAB 2: PARA-PARA GRID */}
            {activeTab === 'paraPara' && (
              <motion.g
                key="para-para-render"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <g transform="translate(150, 40)">
                  {/* Outer Frame Area */}
                  <rect 
                    x={(200 - ppW) / 2} 
                    y={(180 - ppL) / 2} 
                    width={ppW} 
                    height={ppL} 
                    fill="none" 
                    stroke="#475569" 
                    strokeWidth="3" 
                    strokeLinejoin="round" 
                  />
                  
                  {/* Grid Lines spacing simulated */}
                  {Array.from({ length: 5 }).map((_, i) => {
                    const frac = (i + 1) / 6;
                    return (
                      <g key={i}>
                        {/* Horizontal Support Bars */}
                        <line 
                          x1={(200 - ppW) / 2} 
                          y1={(180 - ppL) / 2 + ppL * frac} 
                          x2={(200 - ppW) / 2 + ppW} 
                          y2={(180 - ppL) / 2 + ppL * frac} 
                          stroke="#ef4444" 
                          strokeWidth="1.5" 
                        />
                        {/* Vertical Support Bars */}
                        <line 
                          x1={(200 - ppW) / 2 + ppW * frac} 
                          y1={(180 - ppL) / 2} 
                          x2={(200 - ppW) / 2 + ppW * frac} 
                          y2={(180 - ppL) / 2 + ppL} 
                          stroke="#dc2626" 
                          strokeWidth="1" 
                        />
                      </g>
                    );
                  })}

                  {/* Corner Anchor joints */}
                  <circle cx={(200 - ppW) / 2} cy={(180 - ppL) / 2} r="4" fill="#1e293b" />
                  <circle cx={(200 - ppW) / 2 + ppW} cy={(180 - ppL) / 2} r="4" fill="#1e293b" />
                  <circle cx={(200 - ppW) / 2} cy={(180 - ppL) / 2 + ppL} r="4" fill="#1e293b" />
                  <circle cx={(200 - ppW) / 2 + ppW} cy={(180 - ppL) / 2 + ppL} r="4" fill="#1e293b" />

                  {/* Labels and Arrows */}
                  <line 
                    x1={(200 - ppW) / 2} 
                    y1={(180 - ppL) / 2 - 15} 
                    x2={(200 - ppW) / 2 + ppW} 
                    y2={(180 - ppL) / 2 - 15} 
                    stroke="#1e293b" 
                    strokeWidth="1" 
                    markerEnd="url(#arrow-dark)" 
                    markerStart="url(#arrow-dark)" 
                  />
                  <text x="100" y={(180 - ppL) / 2 - 25} fill="#1e293b" fontSize="10" fontWeight="bold" textAnchor="middle">
                    Lebar (W) = {pPara.lebarArea.toFixed(1)} m
                  </text>

                  <line 
                    x1={(200 - ppW) / 2 - 15} 
                    y1={(180 - ppL) / 2} 
                    x2={(200 - ppW) / 2 - 15} 
                    y2={(180 - ppL) / 2 + ppL} 
                    stroke="#1e293b" 
                    strokeWidth="1" 
                    markerEnd="url(#arrow-dark)" 
                    markerStart="url(#arrow-dark)" 
                  />
                  <text x={(200 - ppW) / 2 - 25} y="90" fill="#1e293b" fontSize="10" fontWeight="bold" textAnchor="middle" transform={`rotate(-90, ${(200 - ppW) / 2 - 25}, 90)`}>
                    Panjang (L) = {pPara.panjangArea.toFixed(1)} m
                  </text>

                  {/* Legend Overlay */}
                  <rect x={(200 - ppW) / 2 + 10} y={(180 - ppL) / 2 + ppL - 35} width="110" height="25" rx="4" fill="#ffffff" fillOpacity="0.9" stroke="#cbd5e1" strokeWidth="1" />
                  <text x={(200 - ppW) / 2 + 15} y={(180 - ppL) / 2 + ppL - 18} fill="#dc2626" fontSize="8" fontWeight="bold">
                    Spasi Grid: {pPara.jarakGrid} cm
                  </text>
                </g>
              </motion.g>
            )}

            {/* TAB 3: CEILING PLAFON FURING */}
            {activeTab === 'furing' && (
              <motion.g
                key="furing-render"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <g transform="translate(150, 40)">
                  {/* Outer room ceiling boundary */}
                  <rect 
                    x={(200 - frW) / 2} 
                    y={(180 - frL) / 2} 
                    width={frW} 
                    height={frL} 
                    fill="none" 
                    stroke="#1e293b" 
                    strokeWidth="3.5" 
                    strokeLinejoin="round" 
                  />
                  
                  {/* Main Furing Channels (spaced at 60cm/80cm) */}
                  {Array.from({ length: 4 }).map((_, i) => {
                    const frac = (i + 1) / 5;
                    return (
                      <line 
                        key={`main-${i}`}
                        x1={(200 - frW) / 2} 
                        y1={(180 - frL) / 2 + frL * frac} 
                        x2={(200 - frW) / 2 + frW} 
                        y2={(180 - frL) / 2 + frL * frac} 
                        stroke="#dc2626" 
                        strokeWidth="2" 
                      />
                    );
                  })}

                  {/* Cross Furing Channels (spaced at 40cm/60cm) */}
                  {Array.from({ length: 6 }).map((_, i) => {
                    const frac = (i + 1) / 7;
                    return (
                      <line 
                        key={`cross-${i}`}
                        x1={(200 - frW) / 2 + frW * frac} 
                        y1={(180 - frL) / 2} 
                        x2={(200 - frW) / 2 + frW * frac} 
                        y2={(180 - frL) / 2 + frL} 
                        stroke="#475569" 
                        strokeWidth="1" 
                        strokeDasharray="4 2"
                      />
                    );
                  })}

                  {/* Wall Angle line around perimeter (Inward Offset) */}
                  <rect 
                    x={(200 - frW) / 2 + 3} 
                    y={(180 - frL) / 2 + 3} 
                    width={frW - 6} 
                    height={frL - 6} 
                    fill="none" 
                    stroke="#94a3b8" 
                    strokeWidth="1.5" 
                  />

                  {/* Dimensions annotations */}
                  <line 
                    x1={(200 - frW) / 2} 
                    y1={(180 - frL) / 2 - 15} 
                    x2={(200 - frW) / 2 + frW} 
                    y2={(180 - frL) / 2 - 15} 
                    stroke="#1e293b" 
                    strokeWidth="1" 
                    markerEnd="url(#arrow-dark)" 
                    markerStart="url(#arrow-dark)" 
                  />
                  <text x="100" y={(180 - frL) / 2 - 25} fill="#1e293b" fontSize="10" fontWeight="bold" textAnchor="middle">
                    Lebar (W) = {fur.lebarFuring.toFixed(1)} m
                  </text>

                  <line 
                    x1={(200 - frW) / 2 - 15} 
                    y1={(180 - frL) / 2} 
                    x2={(200 - frW) / 2 - 15} 
                    y2={(180 - frL) / 2 + frL} 
                    stroke="#1e293b" 
                    strokeWidth="1" 
                    markerEnd="url(#arrow-dark)" 
                    markerStart="url(#arrow-dark)" 
                  />
                  <text x={(200 - frW) / 2 - 25} y="90" fill="#1e293b" fontSize="10" fontWeight="bold" textAnchor="middle" transform={`rotate(-90, ${(200 - frW) / 2 - 25}, 90)`}>
                    Panjang (L) = {fur.panjangFuring.toFixed(1)} m
                  </text>

                  {/* Annotations legend */}
                  <g transform={`translate(${(200 - frW) / 2}, ${(180 - frL) / 2 + frL + 12})`}>
                    <line x1="0" y1="0" x2="15" y2="0" stroke="#dc2626" strokeWidth="2" />
                    <text x="20" y="3" fill="#334155" fontSize="7" fontWeight="bold">Main ({fur.jarakRangkaUtama} cm)</text>
                    
                    <line x1="90" y1="0" x2="105" y2="0" stroke="#475569" strokeWidth="1" strokeDasharray="3 1" />
                    <text x="110" y="3" fill="#334155" fontSize="7" fontWeight="bold">Cross ({fur.jarakRangkaPembagi} cm)</text>
                  </g>
                </g>
              </motion.g>
            )}

            {activeTab === 'kebutuhanAtap' && (
              <motion.g
                key="visual-atap"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
              >
                {/* Background grid */}
                <rect x="10" y="10" width="180" height="160" fill="#f8fafc" rx="8" />
                
                <g id="roof-sheeting-graphic">
                  {/* Corrugated Sheet rendering */}
                  <g transform="translate(45, 55)">
                    {/* Outer frame of sheet */}
                    <rect x="0" y="0" width="110" height="75" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" rx="2" />
                    
                    {/* Corrugation ribs */}
                    <line x1="15" y1="0" x2="15" y2="75" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="35" y1="0" x2="35" y2="75" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="55" y1="0" x2="55" y2="75" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="75" y1="0" x2="75" y2="75" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="95" y1="0" x2="95" y2="75" stroke="#94a3b8" strokeWidth="2.5" />

                    {/* Wind straps / fixing strap overlay (if Clip Lock / Ecosnap) */}
                    {['ECOCLIP 1000', 'ECOCLIP 690', 'ECOSNAP'].includes(atapInputs?.jenisAtap || 'KR-5') && (
                      <g>
                        <rect x="-5" y="20" width="120" height="4" fill="#ef4444" opacity="0.8" rx="1" />
                        <rect x="-5" y="50" width="120" height="4" fill="#ef4444" opacity="0.8" rx="1" />
                        <text x="55" y="15" fill="#ef4444" fontSize="5" fontWeight="bold" textAnchor="middle">FIXING STRAP</text>
                      </g>
                    )}

                    {/* Screws representation */}
                    <circle cx="15" cy="10" r="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.5" />
                    <circle cx="55" cy="10" r="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.5" />
                    <circle cx="95" cy="10" r="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.5" />
                    <circle cx="15" cy="65" r="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.5" />
                    <circle cx="55" cy="65" r="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.5" />
                    <circle cx="95" cy="65" r="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.5" />
                  </g>

                  {/* Width Annotation (horizontal) */}
                  <line x1="45" y1="40" x2="155" y2="40" stroke="#1e293b" strokeWidth="1" markerEnd="url(#arrow-dark)" markerStart="url(#arrow-dark)" />
                  <text x="100" y="32" fill="#1e293b" fontSize="8" fontWeight="bold" textAnchor="middle">
                    Lebar Atap = {atapInputs?.lebarAtap || 10} m
                  </text>

                  {/* Height/Slope Annotation (vertical) */}
                  <line x1="28" y1="55" x2="28" y2="130" stroke="#1e293b" strokeWidth="1" markerEnd="url(#arrow-dark)" markerStart="url(#arrow-dark)" />
                  <text x="18" y="96" fill="#1e293b" fontSize="8" fontWeight="bold" textAnchor="middle" transform="rotate(-90, 18, 96)">
                    Panjang Atap = {atapInputs?.panjangAtap || 6} m
                  </text>

                  {/* Profile badge */}
                  <rect x="45" y="142" width="110" height="15" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" rx="3" />
                  <text x="100" y="152" fill="#475569" fontSize="7" fontWeight="black" textAnchor="middle">
                    Profil: {atapInputs?.jenisAtap || 'KR-5'}
                  </text>
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>

      {/* Visualizer Footer Info */}
      <div className="w-full grid grid-cols-2 gap-4 mt-4 bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 font-mono uppercase">
            {activeTab === 'rangkaAtap' && "Area Projection"}
            {activeTab === 'paraPara' && "Luas Area Kerja"}
            {activeTab === 'furing' && "Luas Plafon"}
            {activeTab === 'kebutuhanAtap' && "Luas Bentang Kasar"}
          </span>
          <span className="text-sm font-semibold text-slate-700">
            {activeTab === 'rangkaAtap' && `${((lebarAtap + 2 * overstek) * (panjangAtap + 2 * overstek)).toFixed(1)} m²`}
            {activeTab === 'paraPara' && `${(pPara.panjangArea * pPara.lebarArea).toFixed(1)} m²`}
            {activeTab === 'furing' && `${(fur.panjangFuring * fur.lebarFuring).toFixed(1)} m²`}
            {activeTab === 'kebutuhanAtap' && `${((atapInputs?.lebarAtap || 10) * (atapInputs?.panjangAtap || 6)).toFixed(1)} m²`}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 font-mono uppercase">
            {activeTab === 'rangkaAtap' && "Slope Cosine Factor"}
            {activeTab === 'paraPara' && "Rasio Grid / m²"}
            {activeTab === 'furing' && "Tipe Profil KENCANA"}
            {activeTab === 'kebutuhanAtap' && "Model Atap"}
          </span>
          <span className="text-sm font-semibold text-slate-700">
            {activeTab === 'rangkaAtap' && `${SLOPE_ANGLE_COS_MAP[sudutKemiringan]?.toFixed(3) || '0.866'} (cos ${sudutKemiringan}°)`}
            {activeTab === 'paraPara' && `${(1 / (pPara.jarakGrid / 100)).toFixed(2)} btg/m`}
            {activeTab === 'furing' && "KENCANA Furing Profile"}
            {activeTab === 'kebutuhanAtap' && `${atapInputs?.modelAtap || 'Pelana'}`}
          </span>
        </div>
      </div>
    </div>
  );
}
