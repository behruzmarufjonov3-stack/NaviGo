import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ChevronUp, 
  ChevronDown, 
  MapPin, 
  FileText, 
  HelpCircle, 
  Settings, 
  Fuel,
  ShieldCheck,
  Car,
  Navigation
} from 'lucide-react';

export const MobileBottomSheet: React.FC = () => {
  const { 
    gasStations,
    setSelectedGasStation,
    setFocusedLocation,
    setDestinationCoords,
    requestRoute,
    userCoords,
    activeTab, 
    setActiveTab, 
    setIsFuelModalOpen,
    setIsLegendOpen,
    t 
  } = useApp();

  const [isExpanded, setIsExpanded] = useState(false);

  const openStations = gasStations.filter(s => s.isOpen);
  const sortedStations = [...gasStations].sort((a, b) => {
    if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
    return (a.queueCarsCount ?? 0) - (b.queueCarsCount ?? 0);
  });

  const shortestWait = openStations.length > 0
    ? Math.min(...openStations.map(s => s.estimatedWaitMinutes || s.waitMinutesEstimated || 4))
    : 3;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex flex-col items-center pointer-events-none">
      {/* Compact Floating Action Pills on Mobile: Zapravkalar & Data Source */}
      <div className="mb-2 px-3 w-full flex items-center justify-center gap-2 pointer-events-auto">
        <button
          onClick={() => setIsFuelModalOpen(true)}
          className="flex items-center gap-1.5 bg-accentOrange hover:bg-orange-600 text-white px-3.5 py-1.5 rounded-full shadow-md font-extrabold text-[11px] border border-white/40 whitespace-nowrap active:scale-95 transition-all"
        >
          <Fuel className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Zapravkalar ({openStations.length})</span>
        </button>

        <button
          onClick={() => setIsLegendOpen(true)}
          className="flex items-center gap-1.5 bg-blackPill text-white px-3.5 py-1.5 rounded-full shadow-md font-bold text-[11px] border border-white/20 whitespace-nowrap active:scale-95 transition-all"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-accentOrange shrink-0" />
          <span>Manba qayerdan?</span>
        </button>
      </div>

      {/* Bottom Sheet Card */}
      <div className="w-full bg-white dark:bg-darkCard rounded-t-[24px] shadow-float border-t border-yolBorder dark:border-darkBorder transition-all duration-300 pointer-events-auto">
        {/* Drag Handle & Summary Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full pt-2.5 pb-2 px-4 flex flex-col items-center justify-center text-center cursor-pointer"
        >
          <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-700 mb-1.5"></div>
          <div className="flex items-center justify-between w-full gap-2">
            <div className="flex items-center gap-1.5 text-left min-w-0">
              <span className="w-2 h-2 rounded-full bg-accentOrange animate-ping shrink-0"></span>
              <span className="text-xs font-extrabold text-textPrimary dark:text-darkText truncate">
                {openStations.length} ta ochiq zapravka
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-bold text-textSecondary dark:text-darkTextSec whitespace-nowrap">
                Bo'shroq: ~{shortestWait} daq
              </span>
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-textSecondary shrink-0" />
              ) : (
                <ChevronUp className="w-4 h-4 text-textSecondary shrink-0" />
              )}
            </div>
          </div>
        </button>

        {/* Expanded Drawer Content — Focused on Live Gas Station Queues */}
        {isExpanded && (
          <div className="px-4 py-3 max-h-[52vh] overflow-y-auto space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-textSecondary uppercase tracking-wider">
                Eng kam navbatli shoxobchalar
              </span>
              <span className="text-[10px] font-bold text-accentOrange">
                Haydovchilar tasdig'i
              </span>
            </div>

            {sortedStations.slice(0, 12).map((station) => {
              const waitMins = station.estimatedWaitMinutes || station.waitMinutesEstimated || Math.max(2, Math.round((station.queueCarsCount || 0) * 1.5));
              return (
                <div
                  key={station.id}
                  onClick={() => {
                    setFocusedLocation({ lat: station.latitude, lon: station.longitude });
                    setSelectedGasStation(station);
                    setIsExpanded(false);
                  }}
                  className="p-3 rounded-xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 text-xs cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase px-1.5 py-0.2 rounded bg-white dark:bg-gray-700 text-textPrimary dark:text-darkText">
                        {station.brand}
                      </span>
                      <span className="text-[10px] font-bold text-accentOrange">
                        {station.isOpen ? `Navbat: ${station.queueCarsCount} ta (~${waitMins} daq)` : 'Yopiq'}
                      </span>
                    </div>
                    <div className="font-bold text-textPrimary dark:text-darkText truncate mt-0.5">
                      {station.name}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDestinationCoords({ lat: station.latitude, lon: station.longitude, name: station.name });
                      requestRoute(station.latitude, station.longitude, 'car', station.name, userCoords.lat, userCoords.lon, 'Mening joylashuvim');
                      setIsExpanded(false);
                    }}
                    className="px-2.5 py-1.5 rounded-full bg-blackPill text-white text-[10px] font-bold flex items-center gap-1 shrink-0"
                  >
                    <Navigation className="w-3 h-3 text-accentOrange" />
                    <span>Borish</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Floating Nav Bar (Mobile Tabs) */}
        <nav 
          aria-label="Mobile Navigation"
          className="flex items-center justify-around py-2.5 px-2 border-t border-yolBorder dark:border-darkBorder"
        >
          <button
            onClick={() => { setActiveTab('map'); setIsExpanded(false); }}
            className={`flex flex-col items-center gap-1 ${
              activeTab === 'map' ? 'text-accentOrange font-bold' : 'text-textSecondary'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px]">{t('nav.map')}</span>
          </button>

          <button
            onClick={() => { setIsFuelModalOpen(true); setIsExpanded(false); }}
            className="flex flex-col items-center gap-1 text-textSecondary hover:text-accentOrange"
          >
            <Fuel className="w-5 h-5" />
            <span className="text-[10px]">Zapravka</span>
          </button>

          <button
            onClick={() => { setActiveTab('help'); setIsExpanded(false); }}
            className={`flex flex-col items-center gap-1 ${
              activeTab === 'help' ? 'text-accentOrange font-bold' : 'text-textSecondary'
            }`}
          >
            <HelpCircle className="w-5 h-5" />
            <span className="text-[10px]">{t('nav.help')}</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setIsExpanded(false); }}
            className={`flex flex-col items-center gap-1 ${
              activeTab === 'settings' ? 'text-accentOrange font-bold' : 'text-textSecondary'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px]">{t('nav.settings')}</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
