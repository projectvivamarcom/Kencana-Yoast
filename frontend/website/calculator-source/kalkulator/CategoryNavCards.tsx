import React from 'react';
import rangkaAtapImg from '../assets/images/rangka-atap.webp';
import penutupAtapImg from '../assets/images/penutup-atap.webp';
import paraParaImg from '../assets/images/para-para.webp';
import furingImg from '../assets/images/furing.webp';

export type TabType = 'rangkaAtap' | 'kebutuhanAtap' | 'paraPara' | 'furing';

interface CategoryNavCardsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const CategoryNavCards: React.FC<CategoryNavCardsProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    {
      id: 'rangkaAtap' as TabType,
      label: 'Rangka Atap',
      description: 'Kanal C & Reng',
      imageSrc: rangkaAtapImg,
    },
    {
      id: 'kebutuhanAtap' as TabType,
      label: 'Penutup Atap',
      description: 'Spandek & Trimdeck',
      imageSrc: penutupAtapImg,
    },
    {
      id: 'paraPara' as TabType,
      label: 'Para - para',
      description: 'Hollow Slats Trellis',
      imageSrc: paraParaImg,
    },
    {
      id: 'furing' as TabType,
      label: 'Furing',
      description: 'Plafon & Wall Angle',
      imageSrc: furingImg,
    }
  ];

  return (
    <div className="w-full mt-2">
      {/* Container holding the 4 category thumbnail cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col group cursor-pointer focus:outline-none transition-all duration-200 text-left"
              aria-label={`Pilih kategori ${tab.label}`}
            >
              {/* Thumbnail Container */}
              <div
                className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden p-2 flex items-center justify-center transition-all duration-300 border bg-white ${
                  isActive
                    ? 'border-2 border-red-600 shadow-md ring-2 ring-red-500/20 scale-[1.02]'
                    : 'border-slate-200/90 hover:border-red-300 hover:shadow-xs group-hover:scale-[1.01]'
                }`}
              >
                {/* Active Indicator Pulse */}
                {isActive && (
                  <div className="absolute top-2 right-2 z-20 w-2.5 h-2.5 rounded-full bg-red-600 ring-2 ring-white shadow-xs animate-pulse" />
                )}

                {/* Real Product Image Photo */}
                <img
                  src={tab.imageSrc}
                  alt={tab.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Bottom Red Label Pill */}
              <div
                className={`mt-2 w-full py-2 px-3 rounded-xl text-center text-xs sm:text-sm font-extrabold transition-all duration-200 shadow-xs ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/25 ring-1 ring-red-600'
                    : 'bg-red-600 text-white opacity-90 group-hover:opacity-100 group-hover:bg-red-700 group-hover:shadow-sm'
                }`}
              >
                {tab.label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
