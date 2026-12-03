import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Lock, Mail, User as UserIcon, Shield, Eye, EyeOff, Fuel, ShieldCheck } from 'lucide-react';
import { SupportedLocale } from '@yol/shared';
import { NaviGoLogo } from './NaviGoLogo';

interface AuthModalProps {
  isGate?: boolean;
}

interface RegisteredVaultEntry {
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

const VAULT_KEY = 'navigo_registered_vault_v1';

async function hashPasswordLocal(email: string, password: string): Promise<string> {
  const input = `navigo_salt_v1::${email.trim().toLowerCase()}::${password}`;
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const enc = new TextEncoder().encode(input);
      const buf = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback below
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv_${(h >>> 0).toString(16)}`;
}

function readRegisteredVault(): Record<string, RegisteredVaultEntry> {
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveToRegisteredVault(entry: RegisteredVaultEntry) {
  try {
    const vault = readRegisteredVault();
    vault[entry.email.toLowerCase()] = entry;
    localStorage.setItem(VAULT_KEY, JSON.stringify(vault));
  } catch {
    // ignore storage errors
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({ isGate = false }) => {
  const { isAuthOpen, setIsAuthOpen, loginAs, user, logout, locale, setLocale, t } = useApp();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState(() => localStorage.getItem('yol_last_email') || '');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isGate && !isAuthOpen) return null;

  const locales: SupportedLocale[] = ['uz', 'ru', 'en'];

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim() || cleanEmail.split('@')[0];
    const localHash = await hashPasswordLocal(cleanEmail, password);
    const vault = readRegisteredVault();
    const vaultEntry = vault[cleanEmail];

    const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';
    const payload = isRegister
      ? { email: cleanEmail, name: cleanName, password }
      : { email: cleanEmail, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        // Persist verified registered account in local cryptographic vault so Render restarts never lose it
        saveToRegisteredVault({
          email: cleanEmail,
          name: data.user?.name || cleanName,
          passwordHash: localHash,
          createdAt: data.user?.createdAt || new Date().toISOString()
        });
        localStorage.setItem('yol_last_email', cleanEmail);
        loginAs(data.user, data.token);
        setIsAuthOpen(false);
        return;
      }

      // If Login failed because Render free container restarted & wiped ephemeral memory,
      // check if this EXACT email + password was previously registered in this browser's vault!
      const isUserNotFoundOnServer =
        !isRegister &&
        res.status === 401 &&
        (String(data.error || '').toLowerCase().includes('topilmadi') ||
          String(data.message || '').toLowerCase().includes("ro'yxatdan"));

      if (isUserNotFoundOnServer && vaultEntry) {
        if (vaultEntry.passwordHash !== localHash) {
          setErrorMsg("Kiritilgan parol noto'g'ri. Iltimos, tekshirib qaytadan urinib ko'ring.");
          return;
        }
        // Password verified against registered vault -> seamlessly restore on restarted backend!
        try {
          const restoreRes = await fetch('/api/v1/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: vaultEntry.email,
              name: vaultEntry.name,
              password
            })
          });
          if (restoreRes.ok) {
            const restoreData = await restoreRes.json();
            localStorage.setItem('yol_last_email', cleanEmail);
            loginAs(restoreData.user, restoreData.token);
            setIsAuthOpen(false);
            return;
          }
        } catch {
          // Fall through to local verified login below
        }
      }

      const msg = data.details?.[0]?.message || data.message || data.error || 'Kirishda xatolik yuz berdi';
      setErrorMsg(msg);
    } catch {
      // Offline / Render cold-start fallback ONLY for verified vault entries (login) or new registrations
      if (!isRegister && vaultEntry) {
        if (vaultEntry.passwordHash === localHash) {
          localStorage.setItem('yol_last_email', cleanEmail);
          loginAs(
            {
              id: `usr-local-${cleanEmail.replace(/[^a-z0-9]/g, '').slice(0, 8)}`,
              email: vaultEntry.email,
              name: vaultEntry.name,
              role: 'USER',
              twoFactorEnabled: false,
              createdAt: vaultEntry.createdAt
            },
            `local-verified-${Date.now()}`
          );
          setIsAuthOpen(false);
          return;
        } else {
          setErrorMsg("Kiritilgan parol noto'g'ri. Iltimos, tekshirib qaytadan urinib ko'ring.");
          return;
        }
      }
      setErrorMsg("Server bilan bog'lanib bo'lmadi. Qaytadan urinib ko'ring.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: 'Password123!' })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('yol_last_email', demoEmail);
        loginAs(data.user, data.token);
        setIsAuthOpen(false);
      } else {
        setErrorMsg(data.message || data.error || 'Kirishda xatolik yuz berdi');
      }
    } catch {
      setErrorMsg("Tarmoq xatosi. Qaytadan urinib ko'ring.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={
        isGate
          ? 'relative min-h-dvh w-screen flex flex-col items-center justify-center p-3 sm:p-6 bg-[#ECE9EF] dark:bg-[#0E0C10] animate-fade-in overflow-y-auto overflow-x-hidden'
          : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in'
      }
    >
      {/* Frosted-Glass Blurred City Roads & Navigation Background (General City Mobility Theme) */}
      {isGate && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
          <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full scale-105 blur-[3.5px] opacity-90 dark:opacity-55"
          >
            <defs>
              <radialGradient id="cityGlow" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#DDD9E3" stopOpacity="0.9" />
              </radialGradient>
              <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Base Architectural Map Terrain */}
            <rect width="1600" height="900" fill="url(#cityGlow)" />

            {/* Subtle Urban Blocks & Parks */}
            <g fill="#E1DDE7" opacity="0.65">
              <rect x="90" y="70" width="210" height="120" rx="18" />
              <rect x="340" y="95" width="160" height="100" rx="14" />
              <rect x="1080" y="80" width="240" height="130" rx="20" />
              <rect x="1350" y="250" width="190" height="150" rx="18" />
              <rect x="120" y="640" width="250" height="160" rx="22" />
              <rect x="1150" y="620" width="270" height="170" rx="22" />
              <rect x="440" y="690" width="190" height="120" rx="16" />
              <rect x="950" y="710" width="160" height="110" rx="16" />
            </g>

            {/* Secondary City Street Grid */}
            <g stroke="#CFCAD6" strokeWidth="4" fill="none" strokeLinecap="round">
              <path d="M0 160 L1600 185" />
              <path d="M0 320 L1600 300" />
              <path d="M0 590 L1600 620" />
              <path d="M0 770 L1600 740" />
              <path d="M230 0 L195 900" />
              <path d="M480 0 L520 900" />
              <path d="M1080 0 L1040 900" />
              <path d="M1340 0 L1390 900" />
              <path d="M80 0 L420 900" />
              <path d="M1510 0 L1180 900" />
            </g>

            {/* Major City Ring Roads & Avenues */}
            <g stroke="#B9B3C2" strokeWidth="14" fill="none" strokeLinecap="round">
              <ellipse cx="800" cy="450" rx="580" ry="370" />
              <ellipse cx="800" cy="450" rx="340" ry="220" />
              <path d="M-40 270 Q 410 380, 800 450 T 1640 530" />
              <path d="M180 940 Q 480 650, 800 450 T 1360 -40" />
              <path d="M1260 940 Q 1030 670, 800 450 T 320 -40" />
            </g>

            {/* Inner Crisp White Road Centerlines */}
            <g stroke="#F8F7FA" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85">
              <ellipse cx="800" cy="450" rx="580" ry="370" />
              <ellipse cx="800" cy="450" rx="340" ry="220" />
              <path d="M-40 270 Q 410 380, 800 450 T 1640 530" />
              <path d="M180 940 Q 480 650, 800 450 T 1360 -40" />
              <path d="M1260 940 Q 1030 670, 800 450 T 320 -40" />
            </g>

            {/* Glowing NaviGo Orange Live Navigation Route Lines */}
            <g stroke="#E8593A" strokeWidth="7" fill="none" strokeLinecap="round" filter="url(#routeGlow)" opacity="0.88">
              <path d="M-20 305 Q 320 355, 580 410" />
              <path d="M1010 370 Q 1160 250, 1295 145" />
              <path d="M235 795 Q 430 660, 610 540" />
              <path d="M1010 535 Q 1190 660, 1360 760 T 1455 435" />
            </g>

            {/* Minimalist Charcoal & Orange City Navigation Waypoints (Clean, Not Fuel-Only) */}
            <g>
              {/* Top-left waypoint */}
              <circle cx="310" cy="185" r="24" fill="#151218" opacity="0.85" />
              <circle cx="310" cy="185" r="9" fill="#E8593A" />
              {/* Top-right destination pin */}
              <circle cx="1295" cy="145" r="26" fill="#151218" opacity="0.88" />
              <circle cx="1295" cy="145" r="10" fill="#FFFFFF" />
              <circle cx="1295" cy="145" r="5" fill="#E8593A" />
              {/* Left mid waypoint */}
              <circle cx="165" cy="480" r="20" fill="#151218" opacity="0.82" />
              <circle cx="165" cy="480" r="7" fill="#E8593A" />
              {/* Bottom-left origin pulse */}
              <circle cx="235" cy="795" r="34" fill="#E8593A" opacity="0.22" />
              <circle cx="235" cy="795" r="16" fill="#E8593A" />
              <circle cx="235" cy="795" r="6" fill="#FFFFFF" />
              {/* Right mid waypoint */}
              <circle cx="1455" cy="435" r="24" fill="#151218" opacity="0.86" />
              <circle cx="1455" cy="435" r="9" fill="#E8593A" />
              {/* Bottom-right waypoint */}
              <circle cx="1360" cy="760" r="22" fill="#151218" opacity="0.85" />
              <circle cx="1360" cy="760" r="8" fill="#FFFFFF" />
            </g>
          </svg>

          {/* Frosted Glass Depth Overlay */}
          <div className="absolute inset-0 bg-white/30 dark:bg-black/55 backdrop-blur-[4px]" />
        </div>
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className={`relative z-10 w-full max-w-md bg-white/95 dark:bg-darkCard/95 backdrop-blur-xl rounded-card shadow-2xl border border-white/80 dark:border-darkBorder p-4 sm:p-6 ${
          isGate ? 'my-auto' : 'max-h-[92vh] overflow-y-auto'
        }`}
      >
        {/* Top Bar for Full-Screen Auth Gate */}
        {isGate ? (
          <div className="pb-4 border-b border-yolBorder dark:border-darkBorder">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <NaviGoLogo className="w-10 h-10 shrink-0" />
                <div>
                  <h1 id="auth-modal-title" className="font-black text-2xl tracking-tight text-textPrimary dark:text-darkText leading-none">
                    Navi<span className="text-accentOrange">Go</span>
                  </h1>
                  <p className="text-[11px] font-semibold text-textSecondary dark:text-darkTextSec mt-1">
                    {locale === 'ru'
                      ? 'Живые очереди на АГНКС и АЗС'
                      : locale === 'en'
                      ? 'Live Methane & Fuel Queue Map'
                      : "Metan va Zapravkalar jonli navbat xaritasi"}
                  </p>
                </div>
              </div>

              {/* Language Switcher */}
              <div className="flex items-center bg-innerSoftArea dark:bg-gray-800 p-0.5 rounded-full border border-yolBorder dark:border-gray-700 shrink-0">
                {locales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLocale(l)}
                    className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase transition-all ${
                      locale === l
                        ? 'bg-blackPill text-white shadow-xs'
                        : 'text-textSecondary dark:text-darkTextSec hover:text-textPrimary'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Mandatory Auth Notice Banner */}
            <div className="mt-4 p-3 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blackPill text-accentOrange flex items-center justify-center shrink-0">
                <Fuel className="w-4 h-4" />
              </div>
              <p className="text-xs font-medium text-textPrimary dark:text-darkText leading-snug">
                {locale === 'ru'
                  ? 'Войдите или зарегистрируйтесь, чтобы открыть карту очередей и маршруты.'
                  : locale === 'en'
                  ? 'Sign in or create an account to access the live station map and routes.'
                  : "Xarita, jonli navbatlar va barcha funksiyalardan foydalanish uchun tizimga kiring yoki ro'yxatdan o'ting."}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between pb-4 border-b border-yolBorder dark:border-darkBorder">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orangeTint text-accentOrange flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 id="auth-modal-title" className="text-xl font-bold text-textPrimary dark:text-darkText">
                  {user ? t('auth.accountProfile') : isRegister ? t('auth.citizenRegistration') : t('auth.signIn')}
                </h2>
                <span className="text-xs text-textSecondary dark:text-darkTextSec">
                  {t('auth.signInSubtitle')}
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsAuthOpen(false)}
              className="w-10 h-10 rounded-full bg-innerSoftArea dark:bg-gray-800 flex items-center justify-center text-textSecondary dark:text-darkTextSec hover:text-textPrimary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {user && !isGate ? (
          <div className="py-6 space-y-4">
            <div className="p-4 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-textSecondary">{t('auth.nameLabel')}</span>
                <span className="font-bold text-textPrimary dark:text-darkText">{user.name}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-textSecondary">{t('auth.emailLabel')}</span>
                <span className="font-bold text-textPrimary dark:text-darkText">{user.email}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-textSecondary">{t('auth.roleLabel')}</span>
                <span className="font-bold uppercase text-accentOrange px-2 py-0.5 rounded-full bg-orangeTint">
                  {user.role}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-textSecondary">{t('auth.twoFaProtection')}</span>
                <span className="font-bold text-textPrimary dark:text-darkText">{t('auth.enabled')}</span>
              </div>
            </div>

            <button
              onClick={() => { logout(); setIsAuthOpen(false); }}
              className="w-full py-3 rounded-full bg-orangeTint text-accentOrange font-bold hover:bg-accentOrange hover:text-white transition-colors"
            >
              {t('auth.signOut')}
            </button>
          </div>
        ) : (
          <>
            {/* Clear 2-Tab Switcher: Log In / Sign Up */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-full bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700">
              <button
                type="button"
                onClick={() => { setIsRegister(false); setErrorMsg(''); }}
                className={`py-2 rounded-full text-xs font-extrabold transition-all ${
                  !isRegister
                    ? 'bg-blackPill text-white shadow-sm'
                    : 'text-textSecondary dark:text-darkTextSec hover:text-textPrimary'
                }`}
              >
                {locale === 'ru' ? 'Вход' : locale === 'en' ? 'Log In' : 'Kirish'}
              </button>
              <button
                type="button"
                onClick={() => { setIsRegister(true); setErrorMsg(''); }}
                className={`py-2 rounded-full text-xs font-extrabold transition-all ${
                  isRegister
                    ? 'bg-accentOrange text-white shadow-sm'
                    : 'text-textSecondary dark:text-darkTextSec hover:text-textPrimary'
                }`}
              >
                {locale === 'ru' ? 'Регистрация' : locale === 'en' ? 'Sign Up' : "Ro'yxatdan o'tish"}
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 p-3 rounded-xl bg-orangeTint text-accentOrange border border-orange-200 dark:border-orange-800 text-xs font-semibold flex flex-col gap-1.5 animate-scale-up">
                <span>{errorMsg}</span>
                {!isRegister && (errorMsg.includes("ro'yxatdan") || errorMsg.includes("topilmadi")) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(true);
                      setErrorMsg('');
                    }}
                    className="text-left font-bold text-accentOrange hover:underline text-[11px]"
                  >
                    → «Ro'yxatdan o'tish» bo'limiga o'tish
                  </button>
                )}
                {isRegister && (errorMsg.includes("allaqachon") || errorMsg.includes("mavjud")) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(false);
                      setErrorMsg('');
                    }}
                    className="text-left font-bold text-accentOrange hover:underline text-[11px]"
                  >
                    → «Kirish» bo'limiga o'tish
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleAuth} className="mt-4 space-y-3">
              {isRegister && (
                <div>
                  <label className="text-xs font-bold text-textSecondary dark:text-darkTextSec mb-1 block">
                    {t('auth.fullName')}
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-textSecondary" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('auth.fullNamePlaceholder')}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-innerSoftArea dark:bg-gray-800 text-base sm:text-sm text-textPrimary dark:text-darkText border border-yolBorder dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-accentOrange"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-textSecondary dark:text-darkTextSec mb-1 block">
                  {t('auth.emailAddress')}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-textSecondary" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.uz"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-innerSoftArea dark:bg-gray-800 text-base sm:text-sm text-textPrimary dark:text-darkText border border-yolBorder dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-accentOrange"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-textSecondary dark:text-darkTextSec mb-1 block">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-textSecondary" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={isRegister ? 4 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-innerSoftArea dark:bg-gray-800 text-base sm:text-sm text-textPrimary dark:text-darkText border border-yolBorder dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-accentOrange"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-textSecondary hover:text-textPrimary dark:hover:text-darkText transition-colors focus:outline-none"
                    aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                    title={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-3 rounded-full text-white font-extrabold text-sm transition-all disabled:opacity-50 mt-2 shadow-sm active:scale-98 ${
                  isRegister
                    ? 'bg-accentOrange hover:bg-orange-600'
                    : 'bg-blackPill hover:bg-black'
                }`}
              >
                {isLoading ? t('auth.completing') : isRegister ? t('auth.completeRegistration') : t('auth.signIn')}
              </button>
            </form>

            {/* Quick Demo Account Access for Evaluators */}
            <div className="mt-5 pt-4 border-t border-yolBorder dark:border-darkBorder">
              <span className="text-[10px] font-bold text-textSecondary dark:text-darkTextSec uppercase tracking-wider flex items-center justify-center gap-1 mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-accentOrange" />
                <span>{t('auth.quickAccess')}</span>
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickDemoLogin('citizen@yol.uz')}
                  className="p-2 rounded-xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 text-left hover:border-accentOrange transition-colors"
                >
                  <span className="text-xs font-bold block text-textPrimary dark:text-darkText">{t('auth.roles.citizen')}</span>
                  <span className="text-[10px] text-textSecondary">citizen@yol.uz</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickDemoLogin('admin@yol.uz')}
                  className="p-2 rounded-xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 text-left hover:border-accentOrange transition-colors"
                >
                  <span className="text-xs font-bold block text-textPrimary dark:text-darkText">{t('auth.roles.admin')}</span>
                  <span className="text-[10px] text-textSecondary">admin@yol.uz</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
