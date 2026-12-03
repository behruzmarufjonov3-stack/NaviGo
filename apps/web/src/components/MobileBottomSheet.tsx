import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ChevronUp, 
  ChevronDown, 
  MapPin, 
  HelpCircle, 
  Settings, 
  Fuel,
  ShieldCheck,
  Navigation,
  CloudSun,
  Search,
  X,
  Play,
  Plus
} from 'lucide-react';

export const MobileBottomSheet: React.FC = () => {
  const { 
    gasStations,
    gasFilter,
    setGasFilter,
    setIsGasLayerVisible,
    setSelectedGasStation,
    setFocusedLocation,
    destinationCoords,
    setDestinationCoords,
    activeRoute,
    setActiveRoute,
    isNavigating,
    startNavigation,
    requestRoute,
    userCoords,
    weather,
    airQuality,
    activeTab, 
    setActiveTab, 
    setIsFuelModalOpen,
    setIsLegendOpen,
    setIsReportingOpen,
    t 
  } = useApp();

  const [isExpanded, setIsExpanded] = useState(false);
  const [sortByQueue, setSortByQueue] = useState(true);
  const [mobileSearch, setMobileSearch] = useState('');

  const openStations = gasStations.filter(s => s.isOpen);

  const filteredStations = useMemo(() => {
    const q = mobileSearch.trim().toLowerCase();
    const list = q
      ? gasStations.filter(
          s =>
            s.name.toLowerCase().includes(q) ||
            s.brand.toLowerCase().includes(q) ||
            s.address.toLowerCase().includes(q)
        )
      : gasStations;

    return [...list].sort((a, b) => {
      if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
      if (sortByQueue) return (a.queueCarsCount ?? 0) - (b.queueCarsCount ?? 0);
      return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
    });
  }, [gasStations, mobileSearch, sortByQueue]);

  // Hide bottom sheet completely during active turn-by-turn navigation so HUD is unobstructed
  if (isNavigating) return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex flex-col items-center pointer-events-none">
      {/* Prominent Mobile Route & GO / Ketdik Bar when a route is calculated */}
      {activeRoute ? (
        <div className="mb-2 px-3 w-full pointer-events-auto">
          <div className="w-full bg-white/95 dark:bg-darkCard/95 backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-yolBorder dark:border-darkBorder flex items-center justify-between gap-2.5 animate-fade-in">
            <div className="min-w-0">
              <div className="text-xs font-black text-textPrimary dark:text-darkText truncate">
                {destinationCoords?.name || activeRoute.destinationName || 'Tanlangan manzil'}
              </div>
              <div className="text-[11px] font-bold text-textSecondary dark:text-darkTextSec flex items-center gap-1.5 mt-0.5">
                <span className="text-accentOrange font-black">{activeRoute.durationMinutes} min</span>
                <span>•</span>
                <span>{(activeRoute.distanceMeters / 1000).toFixed(1)} km</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  startNavigation();
                }}
                className="px-4 py-2.5 rounded-full bg-accentOrange hover:bg-orange-600 text-white font-black text-xs shadow-md flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>GO</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute(null)}
                aria-label="Marshrutni bekor qilish"
                className="w-9 h-9 rounded-full bg-innerSoftArea dark:bg-gray-800 text-textPrimary dark:text-darkText flex items-center justify-center border border-yolBorder dark:border-gray-700 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : !isExpanded && (
        <div className="mb-2 px-3 w-full flex items-center justify-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setIsFuelModalOpen(true)}
            className="flex items-center gap-1 bg-accentOrange hover:bg-orange-600 text-white px-3 py-1.5 rounded-full shadow-md font-extrabold text-[11px] border border-white/40 whitespace-nowrap active:scale-95 transition-all"
          >
            <Fuel className="w-3.5 h-3.5 text-white shrink-0" />
            <span>Zapravka ({openStations.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsReportingOpen(true)}
            className="flex items-center gap-1 bg-blackPill text-white px-3 py-1.5 rounded-full shadow-md font-bold text-[11px] border border-white/20 whitespace-nowrap active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-accentOrange stroke-[3] shrink-0" />
            <span>Xabar berish</span>
          </button>

          <button
            type="button"
            onClick={() => setIsLegendOpen(true)}
            className="flex items-center gap-1 bg-white dark:bg-darkCard text-textPrimary dark:text-darkText px-2.5 py-1.5 rounded-full shadow-md font-bold text-[11px] border border-yolBorder dark:border-darkBorder whitespace-nowrap active:scale-95 transition-all"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-accentOrange shrink-0" />
            <span>Manba</span>
          </button>
        </div>
      )}

      {/* Bottom Sheet Card */}
      <div className="w-full bg-white dark:bg-darkCard rounded-t-[24px] shadow-float border-t border-yolBorder dark:border-darkBorder transition-all duration-300 pointer-events-auto">
        {/* Drag Handle & Summary Header (Open stations + Live Weather Temp) */}
        <button
          type="button"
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
            <div className="flex items-center gap-2 shrink-0">
              {weather && (
                <span className="flex items-center gap-1 text-[11px] font-extrabold text-textPrimary dark:text-darkText bg-innerSoftArea dark:bg-gray-800 px-2 py-0.5 rounded-full">
                  <CloudSun className="w-3.5 h-3.5 text-accentOrange shrink-0" />
                  <span>{weather.temperatureC > 0 ? '+' : ''}{weather.temperatureC}°C</span>
                </span>
              )}
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-textSecondary shrink-0" />
              ) : (
                <ChevronUp className="w-4 h-4 text-textSecondary shrink-0" />
              )}
            </div>
          </div>
        </button>

        {/* Expanded Drawer Content — Mobile Search, Weather, Filters & Live Gas Stations */}
        {isExpanded && (
          <div className="px-4 py-2.5 max-h-[60vh] overflow-y-auto space-y-2.5 border-t border-yolBorder/60 dark:border-gray-800">
            {/* Compact Mobile Weather, AQI & 5-Day Forecast Card */}
            {weather && (
              <div className="p-3 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CloudSun className="w-4 h-4 text-accentOrange shrink-0" />
                    <span className="text-xs font-extrabold text-textPrimary dark:text-darkText truncate">
                      {weather.city}: {weather.temperatureC > 0 ? '+' : ''}{weather.temperatureC}°C
                    </span>
                  </div>
                  {airQuality && (
                    <span className="px-2 py-0.5 rounded-full bg-blackPill text-white text-[10px] font-extrabold shrink-0">
                      AQI {airQuality.aqi}
                    </span>
                  )}
                </div>
                {weather.forecast && weather.forecast.length > 0 && (
                  <div className="grid grid-cols-5 gap-1 pt-1.5 border-t border-yolBorder dark:border-gray-700">
                    {weather.forecast.map((day) => (
                      <div key={day.date} className="flex flex-col items-center bg-white dark:bg-darkCard p-1 rounded-lg text-center border border-yolBorder/60 dark:border-gray-700">
                        <span className="text-[9px] font-bold text-textSecondary uppercase">
                          {day.dayName.slice(0, 3)}
                        </span>
                        <span className="text-[11px] font-extrabold text-textPrimary dark:text-darkText">
                          {day.maxTempC}°
                        </span>
                        <span className="text-[9px] text-textSecondary">
                          {day.minTempC}°
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Mobile Station Quick Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-textSecondary absolute left-3 top-2.5" />
              <input
                type="text"
                value={mobileSearch}
                onChange={(e) => setMobileSearch(e.target.value)}
                placeholder="Zapravka yoki manzil qidirish..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 text-base sm:text-xs font-semibold text-textPrimary dark:text-darkText focus:outline-none focus:ring-2 focus:ring-accentOrange"
              />
              {mobileSearch && (
                <button
                  type="button"
                  onClick={() => setMobileSearch('')}
                  className="absolute right-2.5 top-2.5 text-textSecondary"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Mobile Single-Row Fuel & Sort Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {([
                { id: 'metan', label: 'Metan' },
                { id: 'propan', label: 'Propan' },
                { id: 'petrol', label: 'Benzin' },
                { id: 'all', label: 'Barchasi' }
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setIsGasLayerVisible(true);
                    setGasFilter(tab.id);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                    gasFilter === tab.id
                      ? 'bg-blackPill text-white'
                      : 'bg-innerSoftArea dark:bg-gray-800 text-textSecondary dark:text-darkTextSec'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSortByQueue(!sortByQueue)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                  sortByQueue
                    ? 'bg-accentOrange text-white'
                    : 'bg-orangeTint text-accentOrange'
                }`}
              >
                Bo'shroq
              </button>
            </div>

            {/* Station List */}
            <div className="space-y-2 pb-1">
              {filteredStations.length === 0 ? (
                <div className="py-6 text-center text-xs text-textSecondary">
                  Zapravka topilmadi.
                </div>
              ) : (
                filteredStations.slice(0, 15).map((station) => {
                  const waitMins = station.estimatedWaitMinutes || station.waitMinutesEstimated || Math.max(2, Math.round((station.queueCarsCount || 0) * 1.5));
                  const updatedAgo = station.lastReportedMinutesAgo === 0 ? 'Hozirgina' : `${station.lastReportedMinutesAgo || 3} daq oldin`;
                  return (
                    <div
                      key={station.id}
                      onClick={() => {
                        setFocusedLocation({ lat: station.latitude, lon: station.longitude });
                        setSelectedGasStation(station);
                        setIsExpanded(false);
                      }}
                      className="p-3 rounded-xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 text-xs cursor-pointer flex items-center justify-between gap-2 active:scale-[0.99] transition-transform"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-black uppercase px-1.5 py-0.2 rounded bg-white dark:bg-gray-700 text-textPrimary dark:text-darkText">
                            {station.brand}
                          </span>
                          <span className={`text-[10px] font-extrabold ${station.isOpen ? 'text-accentOrange' : 'text-textSecondary'}`}>
                            {station.isOpen ? `Navbat: ${station.queueCarsCount} ta (~${waitMins} daq)` : 'Yopiq'}
                          </span>
                        </div>
                        <div className="font-bold text-textPrimary dark:text-darkText truncate mt-0.5">
                          {station.name}
                        </div>
                        <div className="text-[10px] text-textSecondary dark:text-darkTextSec flex items-center gap-1 mt-0.5">
                          <ShieldCheck className="w-3 h-3 text-accentOrange shrink-0" />
                          <span>
                            {station.dataSource === 'operator' ? "Shoxobcha ma'muri ✓" : `${station.verifiedByDriversCount || 12} tasdiq`} • {updatedAgo}
                          </span>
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
                        className="px-3 py-2 rounded-full bg-blackPill text-white text-[11px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
                      >
                        <Navigation className="w-3 h-3 text-accentOrange" />
                        <span>Borish</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Bottom Floating Nav Bar (Mobile Tabs) */}
        <nav 
          aria-label="Mobile Navigation"
          className="flex items-center justify-around py-2.5 px-2 border-t border-yolBorder dark:border-darkBorder"
        >
          <button
            type="button"
            onClick={() => { setActiveTab('map'); setIsExpanded(false); }}
            className={`flex flex-col items-center gap-1 ${
              activeTab === 'map' ? 'text-accentOrange font-bold' : 'text-textSecondary'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px]">{t('nav.map')}</span>
          </button>

          <button
            type="button"
            onClick={() => { setIsFuelModalOpen(true); setIsExpanded(false); }}
            className="flex flex-col items-center gap-1 text-textSecondary hover:text-accentOrange"
          >
            <Fuel className="w-5 h-5" />
            <span className="text-[10px]">Zapravka</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('help'); setIsExpanded(false); }}
            className={`flex flex-col items-center gap-1 ${
              activeTab === 'help' ? 'text-accentOrange font-bold' : 'text-textSecondary'
            }`}
          >
            <HelpCircle className="w-5 h-5" />
            <span className="text-[10px]">{t('nav.help')}</span>
          </button>

          <button
            type="button"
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
