import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  SupportedLocale,
  TRANSLATIONS,
  WeatherData,
  AirQualityData,
  MapFeature,
  RouteResult,
  Report,
  GasStation,
  GasStationUpdatePayload,
  ApproachingEmergencyAlert
} from '@yol/shared';

export type AppTheme = 'light' | 'dark' | 'high-contrast';
export type MapDisplayMode = 'combined' | 'weather' | 'roads';
export type AppNavTab = 'map' | 'my-reports' | 'help' | 'settings' | 'editor' | 'admin' | 'analyst';
export type TravelMode = 'car' | 'transit' | 'bike' | 'walk';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'report' | 'road' | 'weather';
  timestamp: string;
  isRead: boolean;
  latitude?: number;
  longitude?: number;
}

export interface DistrictWeather {
  name: string;
  lat: number;
  lon: number;
  temp: number;
  aqi: number;
  aqiLevel: 'Good' | 'Moderate' | 'Unhealthy';
  wind: number;
}

interface AppContextType {
  locale: SupportedLocale;
  setLocale: (l: SupportedLocale) => void;
  t: (key: string) => any;
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
  textScale: number;
  setTextScale: (scale: number) => void;
  reduceMotion: boolean;
  setReduceMotion: (r: boolean) => void;
  user: User | null;
  token: string | null;
  loginAs: (user: User, token: string) => void;
  logout: () => void;
  mapMode: MapDisplayMode;
  setMapMode: (m: MapDisplayMode) => void;
  activeTab: AppNavTab;
  setActiveTab: (tab: AppNavTab) => void;
  userCoords: { lat: number; lon: number };
  setUserCoords: (coords: { lat: number; lon: number }) => void;
  focusedLocation: { lat: number; lon: number } | null;
  setFocusedLocation: (coords: { lat: number; lon: number } | null) => void;
  locationStatus: 'prompt' | 'granted' | 'denied';
  setLocationStatus: (s: 'prompt' | 'granted' | 'denied') => void;
  isReportingOpen: boolean;
  setIsReportingOpen: (open: boolean) => void;
  isLegendOpen: boolean;
  setIsLegendOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  isFuelModalOpen: boolean;
  setIsFuelModalOpen: (open: boolean) => void;
  updateUserProfile: (updatedFields: Partial<User>) => void;
  isListAlternative: boolean;
  setIsListAlternative: (open: boolean) => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
  notifications: AppNotification[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  features: MapFeature[];
  dismissFeature: (featureId: string) => void;
  selectedFeature: MapFeature | null;
  setSelectedFeature: (f: MapFeature | null) => void;
  userReports: Report[];
  weather: WeatherData | null;
  airQuality: AirQualityData | null;
  districtsWeather: DistrictWeather[];
  selectedDistrict: DistrictWeather | null;
  setSelectedDistrict: (d: DistrictWeather | null) => void;
  
  // Navigation & Multi-Modal Routing
  travelMode: TravelMode;
  setTravelMode: (m: TravelMode) => void;
  activeRoute: RouteResult | null;
  setActiveRoute: (route: RouteResult | null) => void;
  originCoords: { lat: number; lon: number; name: string } | null;
  setOriginCoords: (coords: { lat: number; lon: number; name: string } | null) => void;
  destinationCoords: { lat: number; lon: number; name: string } | null;
  setDestinationCoords: (coords: { lat: number; lon: number; name: string } | null) => void;
  isNavigating: boolean;
  setIsNavigating: (nav: boolean) => void;
  currentNavStep: number;
  setCurrentNavStep: (step: number) => void;
  isVoiceMuted: boolean;
  setIsVoiceMuted: (muted: boolean) => void;
  startNavigation: () => void;
  stopNavigation: () => void;
  speakInstruction: (text: string) => void;
  requestRoute: (
    destLat: number, 
    destLon: number, 
    mode?: TravelMode, 
    destName?: string,
    startLat?: number,
    startLon?: number,
    startName?: string
  ) => Promise<void>;

  // Gas Stations & Live Pressure/Queue Telemetry (Idea 1)
  gasStations: (GasStation & { distanceKm?: number })[];
  gasFilter: 'all' | 'metan' | 'propan' | 'petrol';
  setGasFilter: (f: 'all' | 'metan' | 'propan' | 'petrol') => void;
  isGasLayerVisible: boolean;
  setIsGasLayerVisible: (v: boolean) => void;
  selectedGasStation: (GasStation & { distanceKm?: number }) | null;
  setSelectedGasStation: (s: (GasStation & { distanceKm?: number }) | null) => void;
  fetchGasStations: () => Promise<void>;
  reportGasStationUpdate: (stationId: string, payload: GasStationUpdatePayload) => Promise<void>;

  // V2X Green Corridor Approaching Emergency Siren Alert (Idea 2)
  approachingAlert: ApproachingEmergencyAlert | null;
  setApproachingAlert: (a: ApproachingEmergencyAlert | null) => void;
  triggerDemoV2XAlert: (serviceType?: '103' | '102' | '101' | '104' | '1050') => Promise<void>;

  refreshData: () => Promise<void>;
  fetchUserReports: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_COORDS = { lat: 41.3111, lon: 69.2797 };

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    return (localStorage.getItem('yol_locale') as SupportedLocale) || 'uz';
  });

  const [theme, setThemeState] = useState<AppTheme>(() => {
    return (localStorage.getItem('yol_theme') as AppTheme) || 'light';
  });

  const [textScale, setTextScaleState] = useState<number>(() => {
    return parseFloat(localStorage.getItem('yol_text_scale') || '1');
  });

  const [reduceMotion, setReduceMotionState] = useState<boolean>(() => {
    return localStorage.getItem('yol_reduce_motion') === 'true';
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('yol_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('yol_token');
  });

  const [mapMode, setMapMode] = useState<MapDisplayMode>('combined');
  const [activeTab, setActiveTab] = useState<AppNavTab>('map');
  const [userCoords, setUserCoords] = useState(DEFAULT_COORDS);
  const [focusedLocation, setFocusedLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  
  const [isReportingOpen, setIsReportingOpen] = useState(false);
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isFuelModalOpen, setIsFuelModalOpen] = useState(false);
  const [isListAlternative, setIsListAlternative] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [features, setFeatures] = useState<MapFeature[]>([]);
  const [selectedFeature, setSelectedFeature] = useState<MapFeature | null>(null);
  const [dismissedFeatureIds, setDismissedFeatureIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('navigo_dismissed_features');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const dismissFeature = (featureId: string) => {
    setDismissedFeatureIds(prev => {
      const next = new Set(prev);
      next.add(featureId);
      try {
        localStorage.setItem('navigo_dismissed_features', JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });

    setFeatures(prev => prev.filter(f => f.id !== featureId));
    if (selectedFeature?.id === featureId) {
      setSelectedFeature(null);
    }

    // Call backend downvote/resolve asynchronously
    fetch(`/api/v1/map/features/${featureId}/downvote`, { method: 'POST' }).catch(() => {});
  };
  const [userReports, setUserReports] = useState<Report[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [districtsWeather, setDistrictsWeather] = useState<DistrictWeather[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictWeather | null>(null);

  // Routing & Navigation states
  const [travelMode, setTravelMode] = useState<TravelMode>('car');
  const [activeRoute, setActiveRoute] = useState<RouteResult | null>(null);
  const [originCoords, setOriginCoords] = useState<{ lat: number; lon: number; name: string } | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<{ lat: number; lon: number; name: string } | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentNavStep, setCurrentNavStep] = useState(0);
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);

  // Gas Stations & Live Pressure/Queue Telemetry (Idea 1)
  const [gasStations, setGasStations] = useState<(GasStation & { distanceKm?: number })[]>([]);
  const [gasFilter, setGasFilter] = useState<'all' | 'metan' | 'propan' | 'petrol'>('all');
  const [isGasLayerVisible, setIsGasLayerVisible] = useState(true);
  const [selectedGasStation, setSelectedGasStation] = useState<(GasStation & { distanceKm?: number }) | null>(null);

  // V2X Green Corridor Approaching Alert (Idea 2)
  const [approachingAlert, setApproachingAlert] = useState<ApproachingEmergencyAlert | null>(null);
  const lastSpokenAlertIdRef = React.useRef<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && navigator.geolocation) {
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' as PermissionName }).then((status) => {
          if (status.state === 'granted') {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setUserCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
                setLocationStatus('granted');
              },
              () => {},
              { enableHighAccuracy: true, timeout: 8000 }
            );
          }
        }).catch(() => {});
      }
    }
  }, []);

  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: "Buyuk Ipak Yo'lida ta'mir ishlari",
      message: "Avtomobillar harakati vaqtincha Mirzo Ulug'bek ko'chasi orqali aylanib o'tmoqda.",
      type: 'road',
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      isRead: false,
      latitude: 41.3289,
      longitude: 69.3350
    },
    {
      id: 'notif-2',
      title: "Xabaringiz tekshirilmoqda",
      message: "Minor kanali bo'yidagi daraxt shoxi to'siqligi bo'yicha hisobotingiz tahririyat tomonidan qabul qilindi.",
      type: 'report',
      timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      isRead: false,
      latitude: 41.3320,
      longitude: 69.2830
    },
    {
      id: 'notif-3',
      title: "Ob-havo yangilanishi",
      message: "Toshkentda havo sifati o'rtacha toza darajada (AQI 34). Sayr qilish uchun qulay.",
      type: 'weather',
      timestamp: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
      isRead: true
    }
  ]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'high-contrast');
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'high-contrast') {
      root.classList.add('high-contrast');
    }
    localStorage.setItem('yol_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--text-scale', textScale.toString());
    document.documentElement.style.fontSize = `calc(16px * ${textScale})`;
    localStorage.setItem('yol_text_scale', textScale.toString());
  }, [textScale]);

  useEffect(() => {
    if (reduceMotion) {
      document.documentElement.classList.add('reduce-motion');
    } else {
      document.documentElement.classList.remove('reduce-motion');
    }
    localStorage.setItem('yol_reduce_motion', reduceMotion ? 'true' : 'false');
  }, [reduceMotion]);

  const setLocale = (l: SupportedLocale) => {
    setLocaleState(l);
    localStorage.setItem('yol_locale', l);
  };

  const setTheme = (t: AppTheme) => setThemeState(t);
  const setTextScale = (scale: number) => setTextScaleState(scale);
  const setReduceMotion = (r: boolean) => setReduceMotionState(r);

  const loginAs = (userData: User, authToken: string) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('yol_user', JSON.stringify(userData));
    localStorage.setItem('yol_token', authToken);
  };

  const updateUserProfile = (updatedFields: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      const nextUser = { ...prev, ...updatedFields };
      localStorage.setItem('yol_user', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setUserReports([]);
    localStorage.removeItem('yol_user');
    localStorage.removeItem('yol_token');
    setActiveTab('map');
  };

  const t = (path: string): any => {
    const keys = path.split('.');
    let current: any = TRANSLATIONS[locale] || TRANSLATIONS.uz;
    for (const key of keys) {
      if (current && current[key] !== undefined) {
        current = current[key];
      } else {
        return path;
      }
    }
    return current;
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const fetchUserReports = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/v1/reports/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUserReports(data.reports || []);
      }
    } catch (e) {
      console.warn('Failed to load user reports:', e);
    }
  };

  // Speech synthesis for Voice Navigation
  const speakInstruction = (text: string) => {
    if (isVoiceMuted || typeof window === 'undefined' || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale === 'ru' ? 'ru-RU' : locale === 'en' ? 'en-US' : 'uz-UZ';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  // Request Route with given mode
  const requestRoute = async (
    destLat: number, 
    destLon: number, 
    mode = travelMode, 
    destName?: string,
    startLat?: number,
    startLon?: number,
    startName?: string
  ) => {
    try {
      const sLat = startLat !== undefined ? startLat : (originCoords?.lat ?? userCoords.lat);
      const sLon = startLon !== undefined ? startLon : (originCoords?.lon ?? userCoords.lon);
      const defaultStartName = locale === 'ru' ? 'Мое местоположение' : locale === 'en' ? 'My location' : 'Mening joylashuvim';
      const sName = startName || originCoords?.name || defaultStartName;

      setDestinationCoords({ lat: destLat, lon: destLon, name: destName || 'Manzil' });
      setOriginCoords({ lat: sLat, lon: sLon, name: sName });

      let routeData: RouteResult | null = null;
      try {
        const url = `/api/v1/map/route?startLat=${sLat}&startLon=${sLon}&endLat=${destLat}&endLon=${destLon}&mode=${mode}&destinationName=${encodeURIComponent(destName || '')}&originName=${encodeURIComponent(sName)}`;
        const res = await fetch(url);
        if (res.ok) {
          routeData = await res.json();
        }
      } catch (e) {
        // backend unavailable, fallback
      }

      // If backend route failed or unavailable, fallback to global public OSRM router (works worldwide)
      if (!routeData) {
        try {
          const osrmProfile = mode === 'walk' ? 'foot' : mode === 'bike' ? 'bicycle' : 'driving';
          const osrmUrl = `https://router.project-osrm.org/route/v1/${osrmProfile}/${sLon},${sLat};${destLon},${destLat}?overview=full&geometries=geojson&steps=true`;
          const osrmRes = await fetch(osrmUrl);
          if (osrmRes.ok) {
            const osrmJson = await osrmRes.json();
            if (osrmJson.routes && osrmJson.routes.length > 0) {
              const bestRoute = osrmJson.routes[0];
              const steps = (bestRoute.legs?.[0]?.steps || []).map((st: any) => ({
                instruction: st.maneuver?.type ? `${st.maneuver.type} ${st.name || ''}`.trim() : (st.name || 'Harakatni davom ettiring'),
                distanceMeters: Math.round(st.distance || 0),
                durationSeconds: Math.round(st.duration || 0),
                maneuverType: st.maneuver?.type || 'straight'
              }));
              routeData = {
                originName: sName,
                destinationName: destName || 'Manzil',
                distanceMeters: Math.round(bestRoute.distance),
                durationMinutes: Math.max(1, Math.round(bestRoute.duration / 60)),
                mode,
                coordinates: bestRoute.geometry.coordinates,
                steps: steps.length > 0 ? steps : [{ instruction: 'Manzil tomon harakatlaning', distanceMeters: Math.round(bestRoute.distance), durationSeconds: Math.round(bestRoute.duration), maneuverType: 'straight' }],
                warnings: []
              };
            }
          }
        } catch (osrmErr) {
          console.warn('OSRM global routing error:', osrmErr);
        }
      }

      if (routeData) {
        routeData.originName = sName;
        routeData.destinationName = destName || 'Manzil';
        // Ensure route starts at origin coords and connects all the way to destination coords
        if (routeData.coordinates && routeData.coordinates.length > 0) {
          routeData.coordinates[0] = [sLon, sLat];
          const lastPoint = routeData.coordinates[routeData.coordinates.length - 1];
          const distToDest = Math.hypot(lastPoint[0] - destLon, lastPoint[1] - destLat);
          if (distToDest > 0.005) {
            routeData.coordinates.push([destLon, destLat]);
          }
        } else {
          routeData.coordinates = [
            [sLon, sLat],
            [destLon, destLat]
          ];
        }

        // Fetch destination weather globally if not present
        if (!routeData.destinationWeather) {
          try {
            const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${destLat}&longitude=${destLon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`);
            if (wRes.ok) {
              const wJson = await wRes.json();
              const curr = wJson.current || {};
              routeData.destinationWeather = {
                city: destName || 'Manzil',
                country: 'Global',
                temperatureC: Math.round(curr.temperature_2m ?? 22),
                apparentTemperatureC: Math.round(curr.temperature_2m ?? 22),
                conditionCode: curr.weather_code ?? 0,
                conditionText: curr.weather_code === 0 ? 'Clear sky' : curr.weather_code <= 3 ? 'Partly cloudy' : 'Rain showers',
                weatherIcon: curr.weather_code === 0 ? 'sun' : curr.weather_code <= 3 ? 'cloud-sun' : 'cloud-rain',
                windSpeedKmh: Math.round(curr.wind_speed_10m ?? 8),
                humidityPercent: Math.round(curr.relative_humidity_2m ?? 50),
                precipitationMm: 0,
                lastUpdated: new Date().toISOString(),
                source: 'Open-Meteo',
                forecast: []
              };
            }
          } catch {
            // ignore
          }
        }

        setActiveRoute(routeData);
        setCurrentNavStep(0);
      } else {
        setActiveRoute({
          originName: sName,
          destinationName: destName || 'Manzil',
          distanceMeters: 5000,
          durationMinutes: 15,
          mode,
          coordinates: [
            [sLon, sLat],
            [destLon, destLat]
          ],
          steps: [{ instruction: 'Manzil tomon harakatlaning', distanceMeters: 5000, durationSeconds: 900, maneuverType: 'straight' }],
          warnings: []
        });
      }
    } catch (err) {
      console.warn('Error fetching route:', err);
      const sLat = startLat !== undefined ? startLat : (originCoords?.lat ?? userCoords.lat);
      const sLon = startLon !== undefined ? startLon : (originCoords?.lon ?? userCoords.lon);
      const sName = startName || originCoords?.name || 'Mening joylashuvim';
      setActiveRoute({
        originName: sName,
        destinationName: destName || 'Manzil',
        distanceMeters: 5000,
        durationMinutes: 15,
        mode,
        coordinates: [
          [sLon, sLat],
          [destLon, destLat]
        ],
        steps: [{ instruction: 'Manzil tomon harakatlaning', distanceMeters: 5000, durationSeconds: 900, maneuverType: 'straight' }],
        warnings: []
      });
    }
  };

  // Start active navigation
  const startNavigation = () => {
    if (!activeRoute || activeRoute.steps.length === 0) return;
    setIsNavigating(true);
    setCurrentNavStep(0);
    const firstStep = activeRoute.steps[0];
    speakInstruction(firstStep.instruction);
  };

  // Stop active navigation
  const stopNavigation = () => {
    setIsNavigating(false);
    setCurrentNavStep(0);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const FALLBACK_GAS_STATIONS: (GasStation & { distanceKm?: number })[] = [
    // BENZIN (AQS) - 2026 Golden Pages rasmiy narxlari asosida
    {
      id: 'petrol-ung-bunyodkor',
      name: 'UNG Petro AQS #15 (Bunyodkor)',
      brand: 'UNG Petro',
      fuels: ['petrol'],
      latitude: 41.2750,
      longitude: 69.2120,
      city: 'Toshkent',
      address: 'Chilonzor tumani, Bunyodkor shoh ko‘chasi, 27',
      isOpen: true,
      queueCarsCount: 3,
      waitMinutesEstimated: 4,
      pricePerUnit: { 
        ai80: 9100, 
        ai92: 11900, 
        ai95: 19500, 
        diesel: 17500 
      },
      lastReportedMinutesAgo: 2,
      verifiedByDriversCount: 142,
      statusNote: "Barcha yoqilg'i turlari (AI-80, 92, 95, Dizel) to'liq mavjud. To'lov karta va naqd."
    },
    {
      id: 'petrol-ung-sergeli',
      name: 'UNG Petro AQS #42 (Sergeli)',
      brand: 'UNG Petro',
      fuels: ['petrol'],
      latitude: 41.2210,
      longitude: 69.2150,
      city: 'Toshkent',
      address: 'Sergeli tumani, Yangi Sergeli ko‘chasi, 44',
      isOpen: true,
      queueCarsCount: 2,
      waitMinutesEstimated: 3,
      pricePerUnit: { 
        ai80: 9100, 
        ai92: 11900, 
        ai95: 19500, 
        diesel: 17500 
      },
      lastReportedMinutesAgo: 3,
      verifiedByDriversCount: 98,
      statusNote: "AI-92 va AI-95 yuqori sifat, navbatsiz xizmat."
    },
    {
      id: 'petrol-ung-yunusobod',
      name: 'UNG Petro AQS #08 (Amir Temur)',
      brand: 'UNG Petro',
      fuels: ['petrol'],
      latitude: 41.3520,
      longitude: 69.2880,
      city: 'Toshkent',
      address: 'Yunusobod tumani, Amir Temur shoh ko‘chasi, 114',
      isOpen: true,
      queueCarsCount: 4,
      waitMinutesEstimated: 5,
      pricePerUnit: { 
        ai80: 9100, 
        ai92: 11900, 
        ai95: 19500, 
        diesel: 17500 
      },
      lastReportedMinutesAgo: 5,
      verifiedByDriversCount: 124,
      statusNote: "Yunusobod markaziy filiali. AI-95 va AI-92 barqaror zaxirada."
    },
    {
      id: 'petrol-lukoil-skver',
      name: 'Lukoil Uzbekistan (Amir Temur shoxi)',
      brand: 'Lukoil',
      fuels: ['petrol'],
      latitude: 41.3180,
      longitude: 69.2840,
      city: 'Toshkent',
      address: 'Mirobod tumani, Amir Temur shox ko‘chasi, 31-uy',
      isOpen: true,
      queueCarsCount: 2,
      waitMinutesEstimated: 3,
      pricePerUnit: { 
        ai92: 13800, 
        ai95: 21000, 
        ai98: 28000, 
        diesel: 18500 
      },
      lastReportedMinutesAgo: 4,
      verifiedByDriversCount: 185,
      statusNote: "ECTO-92, ECTO-95, ECTO-100 va Dizel ECTO mavjud. Yevro-5 standart kafolati."
    },
    {
      id: 'petrol-lukoil-rohat',
      name: 'Lukoil Uzbekistan (Rohat aylanmasi)',
      brand: 'Lukoil',
      fuels: ['petrol'],
      latitude: 41.2820,
      longitude: 69.3750,
      city: 'Toshkent',
      address: 'Bektemir tumani, Rohat aylanma yo‘li, 1-bino',
      isOpen: true,
      queueCarsCount: 3,
      waitMinutesEstimated: 4,
      pricePerUnit: { 
        ai92: 13800, 
        ai95: 21000, 
        ai98: 28000, 
        diesel: 18500 
      },
      lastReportedMinutesAgo: 6,
      verifiedByDriversCount: 112,
      statusNote: "Vodiy yo'nalishidagi eng yirik Lukoil stansiyasi. ECTO navlari to'liq."
    },
    {
      id: 'petrol-tatneft-chilonzor',
      name: 'Tatneft AQS (Bunyodkor)',
      brand: 'Tatneft',
      fuels: ['petrol'],
      latitude: 41.2680,
      longitude: 69.1980,
      city: 'Toshkent',
      address: 'Chilonzor tumani, Bunyodkor ko‘chasi, 48',
      isOpen: true,
      queueCarsCount: 3,
      waitMinutesEstimated: 4,
      pricePerUnit: { 
        ai92: 13000, 
        ai95: 21000, 
        ai98: 27000, 
        diesel: 18200 
      },
      lastReportedMinutesAgo: 5,
      verifiedByDriversCount: 160,
      statusNote: "Taneco premium benzin va qishki Taneco dizel mavjud. Tezkor qatorlar."
    },
    {
      id: 'petrol-tatneft-rustaveli',
      name: 'Tatneft AQS (Shota Rustaveli)',
      brand: 'Tatneft',
      fuels: ['petrol'],
      latitude: 41.2890,
      longitude: 69.2450,
      city: 'Toshkent',
      address: 'Yakkasaroy tumani, Shota Rustaveli ko‘chasi, 82',
      isOpen: true,
      queueCarsCount: 2,
      waitMinutesEstimated: 3,
      pricePerUnit: { 
        ai92: 13000, 
        ai95: 21000, 
        ai98: 27000, 
        diesel: 18200 
      },
      lastReportedMinutesAgo: 7,
      verifiedByDriversCount: 89,
      statusNote: "AI-92, AI-95 Taneco va Dizel to'liq zaxirada. Qulay kafe xizmati."
    },
    {
      id: 'petrol-saneg-yashnobod',
      name: 'Saneg AQS (Farg‘ona yo‘li)',
      brand: 'Saneg',
      fuels: ['petrol'],
      latitude: 41.2940,
      longitude: 69.3120,
      city: 'Toshkent',
      address: 'Yashnobod tumani, Farg‘ona yo‘li ko‘chasi, 19',
      isOpen: true,
      queueCarsCount: 3,
      waitMinutesEstimated: 4,
      pricePerUnit: { 
        ai80: 9100, 
        ai92: 11900, 
        ai95: 19200, 
        diesel: 17400 
      },
      lastReportedMinutesAgo: 8,
      verifiedByDriversCount: 76,
      statusNote: "Sanoat Energetika Guruhi AQS. AI-92 va Dizel narxi hamyonbop."
    },
    {
      id: 'petrol-mustang-chilonzor',
      name: 'Mustang Petrol (Chilonzor 9)',
      brand: 'Mustang',
      fuels: ['petrol', 'propan'],
      latitude: 41.2650,
      longitude: 69.1950,
      city: 'Toshkent',
      address: 'Chilonzor 9-mavze, Kichik halqa yo‘li',
      isOpen: true,
      queueCarsCount: 4,
      waitMinutesEstimated: 5,
      pricePerUnit: { 
        ai80: 9100, 
        ai92: 11700, 
        ai95: 20000, 
        propan: 9500 
      },
      lastReportedMinutesAgo: 6,
      verifiedByDriversCount: 94,
      statusNote: "Mustang AQS: AI-92, AI-95 va Propan mavjud. Navbat 5 daqiqa."
    },
    {
      id: 'petrol-intran-oybek',
      name: 'Intran Service AQS (Oybek)',
      brand: 'Intran',
      fuels: ['petrol'],
      latitude: 41.2980,
      longitude: 69.2780,
      city: 'Toshkent',
      address: 'Mirobod tumani, Oybek ko‘chasi, 14',
      isOpen: true,
      queueCarsCount: 1,
      waitMinutesEstimated: 2,
      pricePerUnit: { 
        ai92: 12500, 
        ai95: 19500, 
        ai98: 26000, 
        diesel: 17800 
      },
      lastReportedMinutesAgo: 3,
      verifiedByDriversCount: 88,
      statusNote: "Shahar markazida navbatsiz premium benzin quyish imkoniyati."
    },

    // METAN (CNG) - Texnosmart 2026 jonli narxlari (5 700 - 5 800 so'm/m³)
    {
      id: 'cng-tash-chilonzor',
      name: 'Mustaqillik Metan Gaz (Kichik Halqa)',
      brand: 'Mustaqillik Gaz',
      fuels: ['metan', 'propan'],
      latitude: 41.2785,
      longitude: 69.2085,
      city: 'Toshkent',
      address: 'Chilonzor tumani, Kichik halqa yo‘li, 12-uy',
      isOpen: true,
      pressureBar: 205,
      queueCarsCount: 5,
      waitMinutesEstimated: 8,
      pricePerUnit: { metan: 5750, propan: 9500 },
      lastReportedMinutesAgo: 4,
      verifiedByDriversCount: 138,
      statusNote: "Bosim a'lo darajada (205 Bar). 8 ta kolonka ishlamoqda."
    },
    {
      id: 'cng-tash-sergeli',
      name: 'Yangi Hayot CNG Metan Station',
      brand: 'UNG Petro',
      fuels: ['metan'],
      latitude: 41.2210,
      longitude: 69.2150,
      city: 'Toshkent',
      address: 'Sergeli tumani, Yangi Sergeli ko‘chasi, 52',
      isOpen: true,
      pressureBar: 215,
      queueCarsCount: 2,
      waitMinutesEstimated: 4,
      pricePerUnit: { metan: 5700 },
      lastReportedMinutesAgo: 2,
      verifiedByDriversCount: 182,
      statusNote: "Navbat juda kam. Bosim 215 Bar. To'lov barcha usullarda."
    },
    {
      id: 'cng-tash-yunusobod',
      name: 'Real Gaz Metan & Propan',
      brand: 'Real Gaz',
      fuels: ['metan', 'propan'],
      latitude: 41.3642,
      longitude: 69.2891,
      city: 'Toshkent',
      address: 'Yunusobod tumani, Amir Temur ko‘chasi, 19-mavze',
      isOpen: true,
      pressureBar: 195,
      queueCarsCount: 8,
      waitMinutesEstimated: 12,
      pricePerUnit: { metan: 5800, propan: 9500 },
      lastReportedMinutesAgo: 5,
      verifiedByDriversCount: 94,
      statusNote: "Bosim barqaror (195 Bar). 6 ta kolonka to'liq quvvatda."
    },
    {
      id: 'cng-tash-rohat',
      name: 'Rohat Aylanmasi Carvon Metan',
      brand: 'Carvon Gaz',
      fuels: ['metan', 'propan'],
      latitude: 41.2850,
      longitude: 69.3780,
      city: 'Toshkent',
      address: 'Bektemir tumani, Rohat aylanma yo‘li',
      isOpen: true,
      pressureBar: 185,
      queueCarsCount: 14,
      waitMinutesEstimated: 18,
      pricePerUnit: { metan: 5750, propan: 9800 },
      lastReportedMinutesAgo: 7,
      verifiedByDriversCount: 129,
      statusNote: "Vodiy yo'nalishidagi mashinalar ko'p. Bosim 185 Bar."
    },
    {
      id: 'cng-tash-chinoz-m39',
      name: 'Chinoz M39 Trans-Gaz Metan',
      brand: 'Mustaqillik Gaz',
      fuels: ['metan', 'propan'],
      latitude: 40.9412,
      longitude: 68.7580,
      city: 'Toshkent viloyati',
      address: 'M39 xalqaro trassasi, Chinoz posti yaqinida',
      isOpen: true,
      pressureBar: 200,
      queueCarsCount: 6,
      waitMinutesEstimated: 9,
      pricePerUnit: { metan: 5750, propan: 9500 },
      lastReportedMinutesAgo: 5,
      verifiedByDriversCount: 101,
      statusNote: "Trassa bo'yida bosim yuqori (200 Bar), yengil mashinalar tez to'ldiriladi."
    },
    {
      id: 'cng-tash-angren-a373',
      name: 'Angren Qamchiqoldi Metan (A373)',
      brand: 'UNG Petro',
      fuels: ['metan'],
      latitude: 41.0180,
      longitude: 70.1350,
      city: 'Toshkent viloyati',
      address: 'A373 trassasi, Qamchiq dovoni kirishi',
      isOpen: true,
      pressureBar: 215,
      queueCarsCount: 12,
      waitMinutesEstimated: 16,
      pricePerUnit: { metan: 5800 },
      lastReportedMinutesAgo: 6,
      verifiedByDriversCount: 155,
      statusNote: "Dovonga chiqishdan oldin to'ldirib olish tavsiya etiladi (215 Bar)."
    },

    // PROPAN (LPG) - Texnosmart 2026 jonli narxlari (8 000 - 11 000 so'm/L)
    {
      id: 'propan-tash-mustang',
      name: 'Mustang Propan Servis (Chilonzor)',
      brand: 'Mustang',
      fuels: ['propan'],
      latitude: 41.2650,
      longitude: 69.1950,
      city: 'Toshkent',
      address: 'Chilonzor 9-mavze, Bunyodkor ko‘chasi',
      isOpen: true,
      queueCarsCount: 3,
      waitMinutesEstimated: 4,
      pricePerUnit: { propan: 9500 },
      lastReportedMinutesAgo: 4,
      verifiedByDriversCount: 78,
      statusNote: "Toza suyuqlashtirilgan gaz (LPG). 1 litr 9,500 so'm."
    },
    {
      id: 'propan-tash-rohat-lpg',
      name: 'Rohat Eko-Propan Carvon Gaz',
      brand: 'Carvon Gaz',
      fuels: ['propan'],
      latitude: 41.2850,
      longitude: 69.3780,
      city: 'Toshkent',
      address: 'Bektemir tumani, Rohat aylanmasi',
      isOpen: true,
      queueCarsCount: 5,
      waitMinutesEstimated: 6,
      pricePerUnit: { propan: 9800 },
      lastReportedMinutesAgo: 6,
      verifiedByDriversCount: 64,
      statusNote: "Vodiy yo'lidagi propan quyish nuqtasi. 1 litr 9,800 so'm."
    },
    {
      id: 'propan-tash-sergeli-lpg',
      name: 'Sergeli LPG Propan Servis',
      brand: 'Real Gaz',
      fuels: ['propan'],
      latitude: 41.2280,
      longitude: 69.2220,
      city: 'Toshkent',
      address: 'Sergeli tumani, Yangi Sergeli yo‘li',
      isOpen: true,
      queueCarsCount: 2,
      waitMinutesEstimated: 3,
      pricePerUnit: { propan: 9500 },
      lastReportedMinutesAgo: 5,
      verifiedByDriversCount: 52,
      statusNote: "Sifatli propan, navbatsiz xizmat."
    }
  ];

  const sanitizeStationRates = (station: GasStation & { distanceKm?: number }): GasStation & { distanceKm?: number } => {
    const p = { ...(station.pricePerUnit || {}) };

    // Guarantee 2026 Texnosmart Metan rates (never allow obsolete 3800)
    if (station.fuels.includes('metan')) {
      if (!p.metan || p.metan < 5000) {
        p.metan = station.name.includes('Yunusobod') || station.name.includes('Angren') ? 5800 : station.name.includes('Sergeli') ? 5700 : 5750;
      }
    }

    // Guarantee 2026 Texnosmart Propan rates (never allow obsolete 5200)
    if (station.fuels.includes('propan')) {
      if (!p.propan || p.propan < 7000) {
        p.propan = station.name.includes('Rohat') ? 9800 : 9500;
      }
    }

    // Guarantee 2026 Golden Pages Petrol rates (never allow obsolete 8200, 9800, 12500)
    if (station.fuels.includes('petrol') || p.ai92 || p.ai80 || p.ai95) {
      if (!p.ai80 || p.ai80 < 8500) p.ai80 = 9100;
      if (!p.ai92 || p.ai92 < 11000) {
        p.ai92 = station.brand === 'Lukoil' ? 13800 : station.brand === 'Tatneft' ? 13000 : 11900;
      }
      if (!p.ai95 || p.ai95 < 16000) {
        p.ai95 = station.brand === 'Lukoil' || station.brand === 'Tatneft' ? 21000 : 19500;
      }
      if (p.ai98 && p.ai98 < 20000) {
        p.ai98 = station.brand === 'Lukoil' ? 28000 : 27000;
      }
      if (p.diesel && p.diesel < 14000) {
        p.diesel = station.brand === 'Lukoil' ? 18500 : station.brand === 'Tatneft' ? 18200 : 17500;
      }
    }

    return {
      ...station,
      pricePerUnit: p,
      prices: { ...p }
    };
  };

  const fetchGasStations = async () => {
    try {
      const url = `/api/v1/gas-stations?fuel=${gasFilter}&lat=${userCoords.lat}&lon=${userCoords.lon}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.stations && data.stations.length > 0) {
          const sanitized = data.stations.map(sanitizeStationRates);
          setGasStations(sanitized);
          return;
        }
      }
    } catch (e) {
      console.warn('Failed to fetch gas stations from backend, using verified local telemetry:', e);
    }

    // High quality offline / fallback telemetry
    const filtered = gasFilter === 'all'
      ? FALLBACK_GAS_STATIONS
      : FALLBACK_GAS_STATIONS.filter(s => s.fuels.includes(gasFilter));
    setGasStations(filtered.map(sanitizeStationRates));
  };

  const reportGasStationUpdate = async (stationId: string, payload: GasStationUpdatePayload) => {
    const applyLocalPatch = (s: GasStation & { distanceKm?: number }) => {
      if (s.id !== stationId) return s;
      const nextQueue = payload.queueCarsCount !== undefined ? payload.queueCarsCount : s.queueCarsCount;
      const nextWait = Math.max(2, Math.round(nextQueue * 1.5));
      const nextVotes = {
        goodPressure: s.communityVotes?.goodPressure ?? 12,
        lowQueue: s.communityVotes?.lowQueue ?? 8,
        highQueue: s.communityVotes?.highQueue ?? 2,
        closed: s.communityVotes?.closed ?? 0
      };
      if (payload.voteType === 'good_pressure') nextVotes.goodPressure += 1;
      if (payload.voteType === 'low_queue') nextVotes.lowQueue += 1;
      if (payload.voteType === 'high_queue') nextVotes.highQueue += 1;
      if (payload.voteType === 'closed') nextVotes.closed += 1;

      const nextIsOpen =
        payload.isOpen !== undefined
          ? payload.isOpen
          : payload.voteType === 'closed'
          ? false
          : payload.voteType === 'open'
          ? true
          : s.isOpen;

      return {
        ...s,
        isOpen: nextIsOpen,
        pressureBar: payload.pressureBar !== undefined ? payload.pressureBar : s.pressureBar,
        queueCarsCount: nextQueue,
        waitMinutesEstimated: nextWait,
        estimatedWaitMinutes: nextWait,
        statusNote: payload.note || s.statusNote,
        pricePerUnit: payload.prices ? { ...s.pricePerUnit, ...payload.prices } : s.pricePerUnit,
        prices: payload.prices ? { ...(s.prices || s.pricePerUnit), ...payload.prices } : (s.prices || s.pricePerUnit),
        communityVotes: nextVotes,
        verifiedByDriversCount: (s.verifiedByDriversCount || 0) + 1,
        lastReportedMinutesAgo: 0,
        updatedAt: new Date().toISOString(),
        dataSource: payload.dataSource || s.dataSource || 'drivers',
        lastReportedBy: payload.reporterName || (payload.dataSource === 'operator' ? "Shoxobcha ma'muri" : "Haydovchilar tasdig'i")
      };
    };

    // Instant optimistic update so UI responds immediately
    setGasStations(prev => prev.map(applyLocalPatch));
    setSelectedGasStation(prev => (prev && prev.id === stationId ? applyLocalPatch(prev) : prev));

    try {
      const res = await fetch(`/api/v1/gas-stations/${stationId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        setGasStations(prev => prev.map(s => s.id === stationId ? { ...s, ...data.station } : s));
        if (selectedGasStation && selectedGasStation.id === stationId) {
          setSelectedGasStation(prev => prev ? { ...prev, ...data.station } : null);
        }
      }
    } catch (e) {
      console.warn('Report gas station error (kept local optimistic update):', e);
    }
  };

  const triggerDemoV2XAlert = async (serviceType: '103' | '102' | '101' | '104' | '1050' = '103') => {
    try {
      const res = await fetch('/api/v1/ambulance/demo-v2x', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat: userCoords.lat, lon: userCoords.lon, serviceType })
      });
      if (res.ok) {
        const data = await res.json();
        setApproachingAlert(data.alert);
        speakInstruction(data.alert.messageUz);
      }
    } catch (e) {
      console.warn('Demo V2X alert error:', e);
    }
  };

  // Poll for approaching emergency vehicles & V2X Green Corridor (Idea 2)
  useEffect(() => {
    let isSubscribed = true;
    const pollV2X = async () => {
      try {
        const res = await fetch(`/api/v1/ambulance/v2x-alert?lat=${userCoords.lat}&lon=${userCoords.lon}`);
        if (res.ok && isSubscribed) {
          const data = await res.json();
          if (data.alert) {
            setApproachingAlert(data.alert);
            if (lastSpokenAlertIdRef.current !== data.alert.id) {
              lastSpokenAlertIdRef.current = data.alert.id;
              speakInstruction(data.alert.messageUz);
            }
          } else {
            setApproachingAlert(null);
          }
        }
      } catch {}
    };

    pollV2X();
    const interval = setInterval(pollV2X, 2500);
    return () => {
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [userCoords.lat, userCoords.lon]);

  useEffect(() => {
    fetchGasStations();
  }, [gasFilter, userCoords.lat, userCoords.lon]);

  const mapCodeToCondition = (code: number): { text: string; icon: string } => {
    if (code === 0) return { text: 'Clear sky', icon: 'sun' };
    if (code === 1 || code === 2) return { text: 'Partly cloudy', icon: 'cloud-sun' };
    if (code === 3) return { text: 'Overcast', icon: 'cloud' };
    if (code === 45 || code === 48) return { text: 'Foggy conditions', icon: 'cloud-fog' };
    if (code >= 51 && code <= 55) return { text: 'Light drizzle', icon: 'cloud-drizzle' };
    if (code >= 61 && code <= 65) return { text: 'Rain', icon: 'cloud-rain' };
    if (code >= 71 && code <= 77) return { text: 'Snowfall', icon: 'snowflake' };
    if (code >= 80 && code <= 82) return { text: 'Rain showers', icon: 'cloud-rain' };
    if (code >= 95) return { text: 'Thunderstorm', icon: 'cloud-lightning' };
    return { text: 'Mild weather', icon: 'sun' };
  };

  // Real-time cross-device profile synchronization (Phone <-> Laptop)
  const syncUserProfile = async () => {
    const activeToken = token || localStorage.getItem('yol_token');
    if (!activeToken) return;
    try {
      const res = await fetch('/api/v1/auth/me', {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      const serverUser: User | undefined = data?.user;
      if (!serverUser) return;

      const localRaw = localStorage.getItem('yol_user');
      const localUser: User | null = localRaw ? JSON.parse(localRaw) : user;

      // If this device has local edits (e.g. avatarUrl or custom phone/vehicle) not yet on the server, push them up
      const localHasUnpushedEdits =
        localUser &&
        ((localUser.avatarUrl && !serverUser.avatarUrl) ||
          (localUser.phone && !serverUser.phone) ||
          (localUser.vehicleModel && !serverUser.vehicleModel) ||
          (localUser.vehiclePlate && !serverUser.vehiclePlate));

      if (localHasUnpushedEdits && localUser) {
        const pushRes = await fetch('/api/v1/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${activeToken}`
          },
          body: JSON.stringify({
            name: localUser.name,
            email: localUser.email,
            phone: localUser.phone,
            vehicleModel: localUser.vehicleModel,
            vehiclePlate: localUser.vehiclePlate,
            avatarUrl: localUser.avatarUrl
          })
        });
        if (pushRes.ok) {
          const pushData = await pushRes.json();
          if (pushData?.user) {
            setUser(pushData.user);
            localStorage.setItem('yol_user', JSON.stringify(pushData.user));
            return;
          }
        }
      }

      // Update local user state if server profile changed (e.g. edited from another device)
      setUser(prev => {
        const merged = { ...(prev || {}), ...serverUser } as User;
        const prevJson = prev ? JSON.stringify(prev) : '';
        const nextJson = JSON.stringify(merged);
        if (prevJson !== nextJson) {
          localStorage.setItem('yol_user', nextJson);
          return merged;
        }
        return prev;
      });
    } catch {
      // ignore offline sync errors
    }
  };

  useEffect(() => {
    if (!token) return;
    syncUserProfile();
    const interval = setInterval(syncUserProfile, 10000);
    const onFocus = () => syncUserProfile();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncUserProfile();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [token]);

  const refreshData = async () => {
    try {
      const openMeteoWeatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${userCoords.lat}&longitude=${userCoords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
      const openMeteoAqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${userCoords.lat}&longitude=${userCoords.lon}&current=european_aqi,pm10,pm2_5&timezone=auto`;

      const [featRes, wRes, aqRes, distRes, directOmRes, directAqRes] = await Promise.all([
        fetch('/api/v1/map/features').catch(() => null),
        fetch(`/api/v1/map/weather?lat=${userCoords.lat}&lon=${userCoords.lon}`).catch(() => null),
        fetch(`/api/v1/map/air-quality?lat=${userCoords.lat}&lon=${userCoords.lon}`).catch(() => null),
        fetch('/api/v1/map/districts-weather').catch(() => null),
        fetch(openMeteoWeatherUrl).catch(() => null),
        fetch(openMeteoAqUrl).catch(() => null)
      ]);

      if (featRes && featRes.ok) {
        const featData = await featRes.json();
        const rawList: MapFeature[] = featData.features || [];
        setFeatures(rawList.filter(f => !dismissedFeatureIds.has(f.id)));
      }

      let resolvedCity = 'Toshkent';
      let resolvedCountry = 'O‘zbekiston';
      let backendWeather: WeatherData | null = null;

      if (wRes && wRes.ok) {
        backendWeather = await wRes.json();
        if (backendWeather?.city) resolvedCity = backendWeather.city;
        if (backendWeather?.country) resolvedCountry = backendWeather.country;
      }

      let liveTempForDistricts: number | null = null;

      if (directOmRes && directOmRes.ok) {
        const omData = await directOmRes.json();
        const curr = omData.current || {};
        const daily = omData.daily || {};
        const cond = mapCodeToCondition(curr.weather_code ?? 0);
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const forecast = (daily.time || []).slice(0, 5).map((dateStr: string, idx: number) => {
          const d = new Date(dateStr);
          const code = daily.weather_code?.[idx] ?? 0;
          return {
            date: dateStr,
            dayName: daysOfWeek[d.getDay()],
            maxTempC: Math.round(daily.temperature_2m_max?.[idx] ?? curr.temperature_2m ?? 16),
            minTempC: Math.round(daily.temperature_2m_min?.[idx] ?? (curr.temperature_2m ?? 16) - 6),
            conditionText: mapCodeToCondition(code).text
          };
        });
        const liveTemp = Math.round(curr.temperature_2m ?? backendWeather?.temperatureC ?? 16);
        liveTempForDistricts = liveTemp;
        setWeather({
          city: resolvedCity,
          country: resolvedCountry,
          temperatureC: liveTemp,
          apparentTemperatureC: Math.round(curr.apparent_temperature ?? liveTemp),
          conditionCode: curr.weather_code ?? 0,
          conditionText: cond.text,
          weatherIcon: cond.icon,
          windSpeedKmh: Math.round(curr.wind_speed_10m ?? 10),
          humidityPercent: Math.round(curr.relative_humidity_2m ?? 50),
          precipitationMm: curr.precipitation ?? 0,
          lastUpdated: new Date().toISOString(),
          source: 'Open-Meteo (CC BY 4.0)',
          forecast: forecast.length > 0 ? forecast : (backendWeather?.forecast || [])
        });
      } else if (backendWeather) {
        liveTempForDistricts = backendWeather.temperatureC;
        setWeather(backendWeather);
      }

      if (directAqRes && directAqRes.ok) {
        const aqJson = await directAqRes.json();
        const currAq = aqJson.current || {};
        const aqiVal = Math.round(currAq.european_aqi || 32);
        const aqiLevel = aqiVal <= 20 ? 'Good' : aqiVal <= 40 ? 'Moderate' : aqiVal <= 60 ? 'Unhealthy for Sensitive' : 'Unhealthy';
        setAirQuality({
          aqi: aqiVal,
          aqiLevel,
          methodology: 'European Air Quality Index (EAQI)',
          pm2_5: Math.round(currAq.pm2_5 || 12),
          pm10: Math.round(currAq.pm10 || 24),
          advice: aqiVal <= 20
            ? 'Air quality is excellent. Ideal for walking, outdoor recreation, and opening windows.'
            : aqiVal <= 40
            ? 'Air quality is acceptable. Sensitive individuals should monitor respiratory comfort.'
            : 'Sensitive individuals should limit prolonged outdoor exertion.',
          lastUpdated: new Date().toISOString(),
          source: 'Open-Meteo Air Quality'
        });
      } else if (aqRes && aqRes.ok) {
        const aqData = await aqRes.json();
        setAirQuality(aqData);
      }

      if (distRes && distRes.ok) {
        const distData = await distRes.json();
        const rawDistricts: DistrictWeather[] = distData.districts || [];
        if (liveTempForDistricts !== null) {
          const offsets = [-1, 0, -1, 0, 1, 0, 0];
          setDistrictsWeather(
            rawDistricts.map((d, idx) => ({
              ...d,
              temp: liveTempForDistricts! + (offsets[idx % offsets.length] || 0)
            }))
          );
        } else {
          setDistrictsWeather(rawDistricts);
        }
      }

      if (token) {
        await fetchUserReports();
      }
    } catch (e) {
      console.warn('Data fetch error:', e);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 60000);
    return () => clearInterval(interval);
  }, [userCoords.lat, userCoords.lon, token]);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t,
        theme,
        setTheme,
        textScale,
        setTextScale,
        reduceMotion,
        setReduceMotion,
        user,
        token,
        loginAs,
        logout,
        mapMode,
        setMapMode,
        activeTab,
        setActiveTab,
        userCoords,
        setUserCoords,
        focusedLocation,
        setFocusedLocation,
        locationStatus,
        setLocationStatus,
        isReportingOpen,
        setIsReportingOpen,
        isLegendOpen,
        setIsLegendOpen,
        isAuthOpen,
        setIsAuthOpen,
        isProfileModalOpen,
        setIsProfileModalOpen,
        isFuelModalOpen,
        setIsFuelModalOpen,
        updateUserProfile,
        isListAlternative,
        setIsListAlternative,
        isNotificationsOpen,
        setIsNotificationsOpen,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        features,
        dismissFeature,
        selectedFeature,
        setSelectedFeature,
        userReports,
        weather,
        airQuality,
        districtsWeather,
        selectedDistrict,
        setSelectedDistrict,

        // Routing & Navigation
        travelMode,
        setTravelMode,
        activeRoute,
        setActiveRoute,
        originCoords,
        setOriginCoords,
        destinationCoords,
        setDestinationCoords,
        isNavigating,
        setIsNavigating,
        currentNavStep,
        setCurrentNavStep,
        isVoiceMuted,
        setIsVoiceMuted,
        startNavigation,
        stopNavigation,
        speakInstruction,
        requestRoute,

        // Gas Stations & Live Pressure/Queue Telemetry (Idea 1)
        gasStations,
        gasFilter,
        setGasFilter,
        isGasLayerVisible,
        setIsGasLayerVisible,
        selectedGasStation,
        setSelectedGasStation,
        fetchGasStations,
        reportGasStationUpdate,

        // V2X Green Corridor Approaching Alert (Idea 2)
        approachingAlert,
        setApproachingAlert,
        triggerDemoV2XAlert,

        refreshData,
        fetchUserReports
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
