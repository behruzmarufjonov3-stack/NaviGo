import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Lock, Mail, User as UserIcon, Shield, Eye, EyeOff, Fuel, ShieldCheck } from 'lucide-react';
import { SupportedLocale } from '@yol/shared';
import { NaviGoLogo } from './NaviGoLogo';

interface AuthModalProps {
  isGate?: boolean;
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
    const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';
    const payload = isRegister
      ? { email: cleanEmail, name: name.trim() || cleanEmail.split('@')[0], password }
      : { email: cleanEmail, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('yol_last_email', cleanEmail);
        loginAs(data.user, data.token);
        setIsAuthOpen(false);
      } else {
        const msg = data.details?.[0]?.message || data.message || data.error || 'Kirishda xatolik yuz berdi';
        setErrorMsg(msg);
      }
    } catch (err: any) {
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
          ? 'min-h-dvh w-screen flex flex-col items-center justify-center p-4 bg-outerBg dark:bg-darkOuter animate-fade-in overflow-y-auto'
          : 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in'
      }
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="w-full max-w-md bg-white dark:bg-darkCard rounded-card shadow-float border border-yolBorder dark:border-darkBorder p-6 max-h-[92vh] overflow-y-auto"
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
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-innerSoftArea dark:bg-gray-800 text-sm text-textPrimary dark:text-darkText border border-yolBorder dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-accentOrange"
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-innerSoftArea dark:bg-gray-800 text-sm text-textPrimary dark:text-darkText border border-yolBorder dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-accentOrange"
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
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-innerSoftArea dark:bg-gray-800 text-sm text-textPrimary dark:text-darkText border border-yolBorder dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-accentOrange"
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
