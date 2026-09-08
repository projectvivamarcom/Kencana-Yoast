/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  Info, 
  Layers,
  Layout,
  Grid,
  Menu,
  Lock,
  ShieldAlert,
  ArrowRight,
  ShieldCheck,
  EyeOff,
  Eye,
  Shield
} from 'lucide-react';
import { 
  RoofInputs, 
  MaterialCostConfig, 
  CalculationResults, 
  DEFAULT_INPUTS, 
  DEFAULT_PRICES,
  
  ParaParaInputs,
  ParaParaPrices,
  ParaParaResults,
  DEFAULT_PARAPARA_INPUTS,
  DEFAULT_PARAPARA_PRICES,

  FuringInputs,
  FuringPrices,
  FuringResults,
  DEFAULT_FURING_INPUTS,
  DEFAULT_FURING_PRICES,
  AtapInputs,
  AtapPrices,
  AtapResults,
  DEFAULT_ATAP_INPUTS,
  DEFAULT_ATAP_PRICES
} from './types';
import { 
  calculateRoofEstimates, 
  calculateParaParaEstimates, 
  calculateFuringEstimates,
  calculateAtapEstimates
} from './utils';

import KalkulatorForm from './components/KalkulatorForm';
import ParaParaForm from './components/ParaParaForm';
import FuringForm from './components/FuringForm';
import AtapForm from './components/AtapForm';
import { CategoryNavCards } from './components/CategoryNavCards';

import RoofVisualizer from './components/RoofVisualizer';
import ResultsDashboard from './components/ResultsDashboard';

type TabType = 'rangkaAtap' | 'paraPara' | 'furing' | 'kebutuhanAtap';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('rangkaAtap');

  // WORDPRESS & ULTIMATE MEMBER MEMBERSHIP STATES
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    // 1. Real WordPress / Ultimate Member detection via window properties or iframe URL parameters
    if (typeof window !== 'undefined') {
      // Check window level properties passed by WordPress parent or script inside the iframe
      if (
        (window as any).wp_is_user_logged_in === true || (window as any).wp_is_user_logged_in === 'true' ||
        (window as any).wpLoggedIn === true || (window as any).wpLoggedIn === 'true' ||
        (window as any).UM_user_logged_in === true || (window as any).UM_user_logged_in === 'true' ||
        (window as any).isUltimateMemberLoggedIn === true || (window as any).isUltimateMemberLoggedIn === 'true'
      ) {
        return true;
      }

      // Check same-domain parent window properties (extremely useful when iframe is on the same domain as WordPress)
      try {
        if (window.parent && window.parent !== window) {
          const parentW = window.parent as any;
          if (
            parentW.wp_is_user_logged_in === true || parentW.wp_is_user_logged_in === 'true' ||
            parentW.wpLoggedIn === true || parentW.wpLoggedIn === 'true' ||
            parentW.UM_user_logged_in === true || parentW.UM_user_logged_in === 'true' ||
            parentW.isUltimateMemberLoggedIn === true || parentW.isUltimateMemberLoggedIn === 'true'
          ) {
            return true;
          }
        }
      } catch (e) {
        // Cross-origin might block parent window access, which is expected
      }

      // Check cookies for wordpress_logged_in or um_user
      try {
        if (typeof document !== 'undefined') {
          const cookies = document.cookie;
          if (
            cookies.includes('wordpress_logged_in_') || 
            cookies.includes('um_user_') || 
            cookies.includes('um_logged_in')
          ) {
            return true;
          }
        }
      } catch (e) {
        // Safe check
      }

      // Check iframe URL query parameters which WordPress/Ultimate Member appends or redirects with
      const urlParams = new URLSearchParams(window.location.search);
      const isLoggedParam = urlParams.get('logged_in') || urlParams.get('wp_logged_in') || urlParams.get('member') || urlParams.get('is_logged_in');
      if (isLoggedParam === '1' || isLoggedParam === 'true') {
        return true;
      }
      if (isLoggedParam === '0' || isLoggedParam === 'false') {
        return false;
      }
    }

    // 2. Check simulated login status from localStorage as a fallback for testing
    const simulated = localStorage.getItem('wp_simulated_logged_in');
    if (simulated !== null) {
      return simulated === 'true';
    }

    return false;
  });

  // Dynamically listen to message events from WordPress parent page and query login status
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Send a message to the parent window asking for login status upon mounting
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ action: 'request_login_status' }, '*');
      }
    } catch (e) {
      console.warn("Could not post message to parent window on mount", e);
    }

    const handleMessage = (event: MessageEvent) => {
      if (!event.data) return;

      let data = event.data;
      // If the parent page sends data as a JSON string, try to parse it
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch (e) {
          // If it's a simple string command
          if (data === 'is_logged_in' || data === 'logged_in' || data === 'um_logged_in') {
            setIsLoggedIn(true);
            localStorage.setItem('wp_simulated_logged_in', 'true');
            return;
          }
          if (data === 'logged_out' || data === 'not_logged_in') {
            setIsLoggedIn(false);
            localStorage.setItem('wp_simulated_logged_in', 'false');
            return;
          }
        }
      }

      // Handle specific action payloads
      if (data.action === 'set_login_status' || data.action === 'wp_login_status') {
        const status = data.isLoggedIn === true || data.isLoggedIn === 'true' || data.loggedIn === true || data.loggedIn === 'true';
        setIsLoggedIn(status);
        localStorage.setItem('wp_simulated_logged_in', String(status));
      }
      
      // General event triggers
      if (data.event === 'um_logged_in' || data.event === 'logged_in') {
        setIsLoggedIn(true);
        localStorage.setItem('wp_simulated_logged_in', 'true');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Prevent right-click context menu (inspect element) and developer tool shortcuts
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U, Ctrl+Shift+C
      if (
        e.keyCode === 123 || // F12
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) ||
        (e.ctrlKey && (e.key === 'u' || e.key === 'U'))
      ) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const [showLoginModal, setShowLoginModal] = useState(false);

  // Detect if we are running in the AI Studio preview/development/sandbox environment
  // We must explicitly ensure it is NOT embedded as an iframe on the live kencanaindonesia.co.id website.
  const isPreviewEnv = typeof window !== 'undefined' && (
    (window.location.hostname.includes('run.app') || 
     window.location.hostname.includes('localhost') || 
     window.location.hostname.includes('127.0.0.1') ||
     window.location.hostname.includes('google.com')) &&
    !document.referrer.includes('kencanaindonesia.co.id') &&
    !(typeof window.location.ancestorOrigins !== 'undefined' && 
      Array.from(window.location.ancestorOrigins).some((origin: string) => origin.includes('kencanaindonesia.co.id'))) &&
    !window.location.search.includes('kencanaindonesia.co.id')
  );

  // Sync simulated state with localStorage and keep in sync
  const toggleSimulationLogin = (status: boolean) => {
    setIsLoggedIn(status);
    localStorage.setItem('wp_simulated_logged_in', String(status));
  };

  const handleRedirectToWP = (action: 'login' | 'register') => {
    if (typeof window !== 'undefined') {
      // Base domains and fallback URLs pointing to your WordPress site
      const defaultWpBase = 'https://kencanaindonesia.co.id';
      const defaultWpCalculator = 'https://kencanaindonesia.co.id/kalkulator-baja-ringan-kencana/';
      
      const loginUrl = (window as any).wpLoginUrl || (window as any).UM_login_url || `${defaultWpBase}/login/`;
      const registerUrl = (window as any).wpRegisterUrl || (window as any).UM_register_url || `${defaultWpBase}/register/`;
      const targetUrl = action === 'login' ? loginUrl : registerUrl;
      
      // We want WordPress to redirect the user back to your WordPress calculator page (not the raw iframe URL!)
      const urlParams = new URLSearchParams(window.location.search);
      const customRedirect = urlParams.get('redirect_to') || urlParams.get('parent_url');
      const parentUrl = customRedirect || (window as any).wpCalculatorUrl || defaultWpCalculator;
      const redirectParam = encodeURIComponent(parentUrl);
      
      const finalUrl = targetUrl.includes('?') 
        ? `${targetUrl}&redirect_to=${redirectParam}` 
        : `${targetUrl}?redirect_to=${redirectParam}`;

      if (isPreviewEnv) {
        // In the AI Studio preview environment, navigating the iframe directly will crash it because of X-Frame-Options: SAMEORIGIN.
        // Instead, we open the link in a new tab so the user can see the WordPress login page.
        window.open(finalUrl, '_blank');
        return;
      }
        
      try {
        // Try redirecting the parent window so the user transitions smoothly on your website
        if (window.parent && window.parent !== window) {
          window.parent.location.href = finalUrl;
          return;
        }
      } catch (e) {
        console.warn("Iframe cross-origin restriction prevented window.parent redirect. Falling back to top window.", e);
      }
      
      try {
        if (window.top) {
          window.top.location.href = finalUrl;
          return;
        }
      } catch (e) {
        // Fallback if top navigation is restricted
      }
      
      // Fallback: if top-level navigation is blocked or failed, open in a new tab to avoid crashing the current frame
      window.open(finalUrl, '_blank');
    }
  };

  // RANGKA ATAP STATES
  // RANGKA ATAP STATES

  const [currentInputs, setCurrentInputs] = useState<RoofInputs>(DEFAULT_INPUTS);
  const [currentPrices, setCurrentPrices] = useState<MaterialCostConfig>(DEFAULT_PRICES);
  const [results, setResults] = useState<CalculationResults | null>(null);

  // PARA-PARA STATES
  const [paraParaInputs, setParaParaInputs] = useState<ParaParaInputs>(DEFAULT_PARAPARA_INPUTS);
  const [paraParaPrices, setParaParaPrices] = useState<ParaParaPrices>(DEFAULT_PARAPARA_PRICES);
  const [paraParaResults, setParaParaResults] = useState<ParaParaResults | null>(null);

  // FURING STATES
  const [furingInputs, setFuringInputs] = useState<FuringInputs>(DEFAULT_FURING_INPUTS);
  const [furingPrices, setFuringPrices] = useState<FuringPrices>(DEFAULT_FURING_PRICES);
  const [furingResults, setFuringResults] = useState<FuringResults | null>(null);

  // ATAP STATES
  const [atapInputs, setAtapInputs] = useState<AtapInputs>(DEFAULT_ATAP_INPUTS);
  const [atapPrices, setAtapPrices] = useState<AtapPrices>(DEFAULT_ATAP_PRICES);
  const [atapResults, setAtapResults] = useState<AtapResults | null>(null);

  // Continuous dynamic height reporter for iframe embedding on WordPress
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reportHeight = () => {
      try {
        const rootElem = document.getElementById('app-root') || document.body;
        const scrollH = Math.max(
          rootElem.scrollHeight,
          rootElem.offsetHeight,
          document.documentElement.scrollHeight,
          document.documentElement.offsetHeight,
          document.body.scrollHeight
        );

        if (window.parent && window.parent !== window) {
          // Post message to parent iframe in multiple common formats supported by WordPress plugins
          window.parent.postMessage({ type: 'resize', height: scrollH, frameHeight: scrollH, iframeHeight: scrollH }, '*');
          window.parent.postMessage({ event: 'resize', height: scrollH }, '*');
          window.parent.postMessage(`setHeight:${scrollH}`, '*');
          
          // Direct DOM resize if on same-origin
          try {
            const iframes = window.parent.document.querySelectorAll('iframe');
            iframes.forEach((iframe) => {
              if (iframe.contentWindow === window) {
                iframe.style.height = `${scrollH}px`;
              }
            });
          } catch (domErr) {
            // Cross-origin restriction is expected
          }
        }
      } catch (e) {
        // Safe check
      }
    };

    reportHeight();
    const timer = setTimeout(reportHeight, 300);
    const timer2 = setTimeout(reportHeight, 1000);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        reportHeight();
      });
      const rootElem = document.getElementById('app-root') || document.body;
      if (rootElem) {
        resizeObserver.observe(rootElem);
      }
    }

    window.addEventListener('resize', reportHeight);

    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
      window.removeEventListener('resize', reportHeight);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [activeTab, results, paraParaResults, furingResults, atapResults]);

  // Loading animation controls
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcStepIndex, setCalcStepIndex] = useState(0);

  // Clean transition states on tab switch
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    // Hide active calculation state
    setIsCalculating(false);
    setCalcStepIndex(0);
  };

  // 1. CHOOSE ACTIVE CALCULATION STEPS
  const getCalculationSteps = () => {
    switch (activeTab) {
      case 'rangkaAtap':
        return [
          "Menganalisis jenis konstruksi atap...",
          "Mengevaluasi sudut kemiringan atap...",
          "Menghitung volume luas permukaan (m²)...",
          "Menghitung kebutuhan batang Kanal C KENCANA...",
          "Mengevaluasi kebutuhan reng KENCANA...",
          "Mengestimasi kebutuhan sekrup (screws)...",
          "Menghitung total rincian belanja material..."
        ];
      case 'paraPara':
        return [
          "Menganalisis dimensi area para-para...",
          "Mengevaluasi konfigurasi jarak spasi grid...",
          "Menghitung total panjang kebutuhan linear...",
          "Mengestimasi jumlah batang Hollow KENCANA...",
          "Mengestimasi kebutuhan sekrup fiksasi silang...",
          "Mengkalkulasi total rincian belanja material..."
        ];
      case 'furing':
        return [
          "Menganalisis dimensi luas plafon ruangan...",
          "Mengevaluasi spasi furing utama & pembagi...",
          "Mengkalkulasi total kebutuhan furing...",
          "Menghitung kebutuhan siku Wall Angle L...",
          "Mengestimasi kebutuhan sekrup drywall...",
          "Mengkalkulasi total rincian belanja material..."
        ];
      case 'kebutuhanAtap':
        return [
          "Menganalisis dimensi bentangan atap...",
          "Membaca profil spesifikasi lebar efektif penutup atap KENCANA...",
          "Menghitung kebutuhan lembar penutup atap per sisi...",
          "Mengkalkulasi total meter lari (m') kebutuhan...",
          "Mengevaluasi kebutuhan aksesoris Fixing Strap KENCANA...",
          "Mengestimasi jumlah kebutuhan sekrup khusus...",
          "Menyusun rincian estimasi belanja penutup atap..."
        ];
    }
  };

  const steps = getCalculationSteps();

  // 2. RUN ESTIMATES CALCULATION SEQUENCES
  const handleCalculateRoof = (inputs: RoofInputs, prices: MaterialCostConfig) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    setCurrentInputs(inputs);
    setCurrentPrices(prices);
    setResults(null);
    setIsCalculating(true);
    setCalcStepIndex(0);
  };

  const handleCalculateParaPara = (inputs: ParaParaInputs, prices: ParaParaPrices) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    setParaParaInputs(inputs);
    setParaParaPrices(prices);
    setParaParaResults(null);
    setIsCalculating(true);
    setCalcStepIndex(0);
  };

  const handleCalculateFuring = (inputs: FuringInputs, prices: FuringPrices) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    setFuringInputs(inputs);
    setFuringPrices(prices);
    setFuringResults(null);
    setIsCalculating(true);
    setCalcStepIndex(0);
  };

  const handleCalculateAtap = (inputs: AtapInputs, prices: AtapPrices) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    setAtapInputs(inputs);
    setAtapPrices(prices);
    setAtapResults(null);
    setIsCalculating(true);
    setCalcStepIndex(0);
  };

  // Delayed step animation effect
  useEffect(() => {
    if (!isCalculating) return;

    if (calcStepIndex < steps.length) {
      const timer = setTimeout(() => {
        setCalcStepIndex((prev) => prev + 1);
      }, 350);
      return () => clearTimeout(timer);
    } else {
      // Completed calculation
      if (activeTab === 'rangkaAtap') {
        const computed = calculateRoofEstimates(currentInputs, currentPrices);
        setResults(computed);
      } else if (activeTab === 'paraPara') {
        const computed = calculateParaParaEstimates(paraParaInputs, paraParaPrices);
        setParaParaResults(computed);
      } else if (activeTab === 'furing') {
        const computed = calculateFuringEstimates(furingInputs, furingPrices);
        setFuringResults(computed);
      } else if (activeTab === 'kebutuhanAtap') {
        const computed = calculateAtapEstimates(atapInputs, atapPrices);
        setAtapResults(computed);
      }
      setIsCalculating(false);
    }
  }, [
    isCalculating, 
    calcStepIndex, 
    activeTab, 
    currentInputs, 
    currentPrices, 
    paraParaInputs, 
    paraParaPrices, 
    furingInputs, 
    furingPrices, 
    atapInputs,
    atapPrices,
    steps.length
  ]);

  // RESET HANDLERS
  const handleResetRoof = () => {
    setResults(null);
    setIsCalculating(false);
    setCalcStepIndex(0);
  };

  const handleResetParaPara = () => {
    setParaParaResults(null);
    setIsCalculating(false);
    setCalcStepIndex(0);
  };

  const handleResetFuring = () => {
    setFuringResults(null);
    setIsCalculating(false);
    setCalcStepIndex(0);
  };

  const handleResetAtap = () => {
    setAtapResults(null);
    setIsCalculating(false);
    setCalcStepIndex(0);
  };

  return (
    <div 
      className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-red-100" 
      id="app-root"
    >
      {/* MAIN APP CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {/* Judul & Tab Pilihan Menu Perhitungan */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-4">
            {/* Title Block */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                    Kalkulator Baja Ringan <span className="text-red-600 font-black">KENCANA</span>
                  </h1>
                  {isLoggedIn ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Member Terverifikasi
                      </span>
                      {isPreviewEnv && (
                        <button
                          onClick={() => toggleSimulationLogin(false)}
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs cursor-pointer transition-all"
                          title="Keluar dari akun member"
                        >
                          Keluar / Logout
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      Akses Tamu (Terbatas)
                    </span>
                  )}
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">
                  Rencanakan proyek lebih tepat dengan kalkuator Baja Ringan KENCANA. Pilih kategori produk dan mulai hitung sekarang.
                </p>
              </div>
            </div>

            {/* Thumbnail Card Navigation Tabs (5 Categories) */}
            <CategoryNavCards activeTab={activeTab} onTabChange={handleTabChange} />
          </div>

          {/* Contextual top banner */}
          <div className="bg-red-50 border border-red-100 p-5 rounded-xl flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0 mt-0.5">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-red-800">
                {activeTab === 'rangkaAtap' && "PERHITUNGAN RANGKA ATAP KENCANA"}
                {activeTab === 'paraPara' && "PERHITUNGAN GRID PARA-PARA KENCANA"}
                {activeTab === 'furing' && "PERHITUNGAN FURING SYSTEM KENCANA"}
                {activeTab === 'kebutuhanAtap' && "PERHITUNGAN PENUTUP ATAP KENCANA"}
              </h3>
              <p className="text-[11px] text-red-700 mt-1 leading-relaxed italic">
                {activeTab === 'rangkaAtap' && "Hitung kebutuhan kanal C, reng, dan sekrup KENCANA dengan tepat. Mulai perhitungan sekarang."}
                {activeTab === 'paraPara' && "Hitung kebutuhan besi hollow untuk grid para-para gantung berdasarkan jarak antargrid standar. Mulai perhitungan sekarang."}
                {activeTab === 'furing' && "Hitung kebutuhan batang furing, siku Wall Angle, dan sekrup drywall untuk rangka plafon secara praktis. Mulai perhitungan sekarang."}
                {activeTab === 'kebutuhanAtap' && "Hitung kebutuhan lembar penutup atap KENCANA beserta Fixing Strap dan sekrup sesuai kebutuhan proyek. Mulai perhitungan sekarang."}
              </p>
            </div>
          </div>

          {/* Form and Visualizer split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Forms section */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {activeTab === 'rangkaAtap' && (
                  <motion.div
                    key="tab-roof-form"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <KalkulatorForm 
                      onCalculate={handleCalculateRoof} 
                      onReset={handleResetRoof}
                      isCalculating={isCalculating}
                    />
                  </motion.div>
                )}

                {activeTab === 'paraPara' && (
                  <motion.div
                    key="tab-parapara-form"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ParaParaForm 
                      onCalculate={handleCalculateParaPara}
                      onReset={handleResetParaPara}
                      isCalculating={isCalculating}
                    />
                  </motion.div>
                )}

                {activeTab === 'furing' && (
                  <motion.div
                    key="tab-furing-form"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <FuringForm 
                      onCalculate={handleCalculateFuring}
                      onReset={handleResetFuring}
                      isCalculating={isCalculating}
                    />
                  </motion.div>
                )}

                {activeTab === 'kebutuhanAtap' && (
                  <motion.div
                    key="tab-atap-form"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <AtapForm 
                      onCalculate={handleCalculateAtap}
                      onReset={handleResetAtap}
                      isCalculating={isCalculating}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Diagrams section */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-24 relative">
                <RoofVisualizer 
                  activeTab={activeTab}
                  inputs={currentInputs}
                  paraParaInputs={paraParaInputs}
                  furingInputs={furingInputs}
                  atapInputs={atapInputs}
                />
              </div>
            </div>
          </div>

          {/* Loader Step Animation modal overlay */}
          <AnimatePresence>
            {isCalculating && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
              >
                <motion.div 
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 flex flex-col items-center text-center space-y-6"
                >
                  {/* Spinner */}
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-[#001931]/10 border-t-red-600 animate-spin"></div>
                    <Cpu className="w-6 h-6 text-[#001931] animate-pulse" />
                  </div>

                  {/* Header */}
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#001931]">Menghitung Estimasi KENCANA</h3>
                    <p className="text-xs text-slate-500">Mengevaluasi parameter dimensi struktural bangunan</p>
                  </div>

                  {/* Step lists indicator */}
                  <div className="w-full bg-slate-50 rounded-xl p-4 text-left border border-slate-100 space-y-2.5">
                    {steps.map((step, idx) => {
                      const isDone = idx < calcStepIndex;
                      const isCurrent = idx === calcStepIndex;
                      return (
                        <div 
                          key={step} 
                          className={`flex items-center gap-2.5 text-xs font-semibold transition-opacity duration-300 ${
                            isDone ? 'text-emerald-600' : isCurrent ? 'text-[#001931]' : 'text-slate-300'
                          }`}
                        >
                          <div className="shrink-0">
                            {isDone ? (
                              <CheckCircle2 size={14} className="text-emerald-500" />
                            ) : (
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${
                                isCurrent ? 'border-[#001931] text-[#001931] bg-[#001931]/10' : 'border-slate-200 text-slate-300'
                              }`}>
                                {idx + 1}
                              </div>
                            )}
                          </div>
                          <span className="truncate">{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Ultimate Member login/register requirements modal */}
          <AnimatePresence>
            {showLoginModal && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
              >
                <motion.div 
                  initial={{ scale: 0.95, y: 15 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, y: 15 }}
                  className="bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl border border-slate-100 flex flex-col"
                >
                  {/* Banner / Header Visual */}
                  <div className="bg-slate-900 text-white p-6 relative flex flex-col items-center text-center">
                    <div className="absolute top-4 right-4">
                      <button 
                        onClick={() => setShowLoginModal(false)}
                        className="text-slate-400 hover:text-white bg-slate-800/50 p-1.5 rounded-full transition-colors cursor-pointer"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-white mb-3 shadow-md shadow-red-600/30">
                      <Lock className="w-6 h-6 animate-pulse" />
                    </div>
                    <h3 className="text-lg font-black tracking-tight">Lihat Perhitungan Lengkap</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">Masuk atau daftar sebagai Akun KENCANA untuk melihat rincian kebutuhan material proyek Anda.</p>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-6">
                    <div className="bg-red-50/50 border border-red-100 rounded-2xl p-4 flex items-start gap-3">
                      <div className="text-red-600 shrink-0 mt-0.5">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-red-900">Perlindungan Sistem &amp; KENCANA</h4>
                        <p className="text-[11px] text-red-700/90 mt-1 leading-relaxed font-medium">
                          Fitur perhitungan dan desain KENCANA dilindungi hak cipta PT Kencana Maju Bersama. Masuk atau buat Akun KENCANA untuk mengakses hasil perhitungan lengkap.
                        </p>
                      </div>
                    </div>

                    {/* Value bullets */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Dapatkan Akses Lengkap Akun KENCANA</h4>
                      <div className="grid grid-cols-1 gap-2 text-xs font-semibold text-slate-600">
                        <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          <span className="text-red-600 font-bold">✓</span>
                          <span>Dapatkan akses lengkap untuk merencanakan proyek secara detail, visual, dan praktis.</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        onClick={() => handleRedirectToWP('login')}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold py-3.5 px-4 rounded-xl shadow-md shadow-red-600/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Masuk (Login Akun)
                        <ArrowRight size={14} />
                      </button>
                      <button
                        onClick={() => handleRedirectToWP('register')}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold py-3.5 px-4 rounded-xl border border-slate-200 transition-all text-center cursor-pointer"
                      >
                        Daftar Akun Baru 
                      </button>
                    </div>

                    {/* Developer/Simulation Mode for Preview - ONLY shown in AI Studio sandbox, never on the live WordPress site */}
                    {isPreviewEnv && (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 space-y-2">
                        <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-xs">
                          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                          Akses Simulasi Demo (Khusus Peninjau / Tester)
                        </div>
                        <p className="text-[10px] text-emerald-600 leading-relaxed">
                          Jika Anda sedang meninjau aplikasi ini di lingkungan preview/sandbox (yang membatasi navigasi iframe langsung ke WordPress), silakan gunakan tombol simulasi instan di bawah untuk membuka semua fitur terkunci tanpa harus masuk ke situs riil.
                        </p>
                        <button
                          onClick={() => {
                            toggleSimulationLogin(true);
                            setShowLoginModal(false);
                          }}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-emerald-600/20"
                        >
                          🔓 Aktifkan Simulasi Login Member
                        </button>
                      </div>
                    )}

                    <div className="text-center">
                      <button 
                        onClick={() => setShowLoginModal(false)}
                        className="text-[11px] text-slate-400 hover:text-slate-600 font-bold underline transition-colors cursor-pointer"
                      >
                        Kembali, ubah parameter input
                      </button>
                    </div>
                  </div>

                  {/* Actions completed */}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Dashboard output section */}
          <AnimatePresence mode="wait">
            {activeTab === 'rangkaAtap' && results && (
              <motion.div
                key="results-roof"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pt-4 border-t border-slate-200"
              >
                <ResultsDashboard 
                  activeTab="rangkaAtap"
                  roofInputs={currentInputs}
                  roofResults={results}
                  roofPrices={currentPrices}
                  isLoggedIn={isLoggedIn}
                  onTriggerLogin={() => setShowLoginModal(true)}
                />
              </motion.div>
            )}

            {activeTab === 'paraPara' && paraParaResults && (
              <motion.div
                key="results-parapara"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pt-4 border-t border-slate-200"
              >
                <ResultsDashboard 
                  activeTab="paraPara"
                  roofInputs={currentInputs}
                  roofResults={null}
                  paraParaInputs={paraParaInputs}
                  paraParaResults={paraParaResults}
                  isLoggedIn={isLoggedIn}
                  onTriggerLogin={() => setShowLoginModal(true)}
                />
              </motion.div>
            )}

            {activeTab === 'furing' && furingResults && (
              <motion.div
                key="results-furing"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pt-4 border-t border-slate-200"
              >
                <ResultsDashboard 
                  activeTab="furing"
                  roofInputs={currentInputs}
                  roofResults={null}
                  furingInputs={furingInputs}
                  furingResults={furingResults}
                  isLoggedIn={isLoggedIn}
                  onTriggerLogin={() => setShowLoginModal(true)}
                />
              </motion.div>
            )}

            {activeTab === 'kebutuhanAtap' && atapResults && (
              <motion.div
                key="results-atap"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pt-4 border-t border-slate-200"
              >
                <ResultsDashboard 
                  activeTab="kebutuhanAtap"
                  roofInputs={currentInputs}
                  roofResults={null}
                  atapInputs={atapInputs}
                  atapResults={atapResults}
                  atapPrices={atapPrices}
                  isLoggedIn={isLoggedIn}
                  onTriggerLogin={() => setShowLoginModal(true)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
