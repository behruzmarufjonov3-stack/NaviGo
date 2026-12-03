import React from 'react';
import { useApp } from '../context/AppContext';
import { X, ShieldCheck, Users, Fuel, Clock, Gauge, CheckCircle2 } from 'lucide-react';

export const LegendModal: React.FC = () => {
  const { isLegendOpen, setIsLegendOpen, t } = useApp();

  if (!isLegendOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="legend-modal-title"
        className="w-full max-w-lg bg-white dark:bg-darkCard rounded-card shadow-float border border-yolBorder dark:border-darkBorder p-6 max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-4 border-b border-yolBorder dark:border-darkBorder">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orangeTint text-accentOrange flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="legend-modal-title" className="text-lg font-extrabold text-textPrimary dark:text-darkText leading-tight">
                Ma'lumotlar qayerdan olinadi?
              </h2>
              <p className="text-xs text-textSecondary dark:text-darkTextSec">
                NaviGo — shaffof va realistik ma'lumot modeli
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsLegendOpen(false)}
            aria-label={t('common.close')}
            className="w-9 h-9 rounded-full bg-innerSoftArea dark:bg-gray-800 flex items-center justify-center text-textSecondary dark:text-darkTextSec hover:text-textPrimary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-accentOrange">
            Navbat, ochiqlik va bosim manbalari
          </h3>
          <div className="grid grid-cols-1 gap-2.5">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700">
              <div className="w-9 h-9 rounded-full bg-orangeTint text-accentOrange flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-textPrimary dark:text-darkText">
                  1. Haydovchilar tasdig'i (Crowdsourcing)
                </h4>
                <p className="text-xs text-textSecondary dark:text-darkTextSec mt-0.5 leading-relaxed">
                  Hech qanday yashirin sensor yoki davlat API'si talab qilinmaydi. Shoxobchada gaz quyib chiqqan haydovchi kolonka ekranida ko'rgan bosim darajasini (A'lo / O'rtacha / Past) va navbat uzunligini 1 ta tugma bilan tasdiqlaydi — xuddi Waze kabi.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700">
              <div className="w-9 h-9 rounded-full bg-blackPill text-accentOrange flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-textPrimary dark:text-darkText">
                  2. Shoxobcha ma'muri paneli (B2B)
                </h4>
                <p className="text-xs text-textSecondary dark:text-darkTextSec mt-0.5 leading-relaxed">
                  Zapravka egalari o'z shoxobchasi kartasidagi «Ma'mur» tugmasi orqali ochiq/yopiqlik, narx va navbatni bevosita yangilaydi. Bunday shoxobchalar «Shoxobcha ma'muri ✓» belgisi bilan ajralib turadi.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700">
              <div className="w-9 h-9 rounded-full bg-orangeTint text-accentOrange flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-textPrimary dark:text-darkText">
                  3. Ma'lumot yangiligi nazorati (Freshness)
                </h4>
                <p className="text-xs text-textSecondary dark:text-darkTextSec mt-0.5 leading-relaxed">
                  Har bir shoxobchada oxirgi yangilanish vaqti (masalan, «3 daqiqa oldin») va nechta haydovchi tasdiqlagani ko'rsatiladi — bu haydovchiga ma'lumot qanchalik yangi ekanini baholash imkonini beradi.
                </p>
              </div>
            </div>
          </div>

          <h3 className="text-xs font-black uppercase tracking-wider text-accentOrange pt-1">
            Xaritadagi belgilar
          </h3>
          <div className="space-y-2">
            <div className="p-3 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Fuel className="w-4 h-4 text-accentOrange shrink-0" />
                <span className="text-xs font-bold text-textPrimary dark:text-darkText">Ochiq Metan / Propan / Benzin</span>
              </div>
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-blackPill text-accentOrange border border-white">
                Metan • ~5 daq
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-accentOrange shrink-0" />
                <span className="text-xs font-bold text-textPrimary dark:text-darkText">Shoxobcha ma'muri tasdiqlagan</span>
              </div>
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-blackPill text-white border-2 border-accentOrange">
                Metan • Bo'sh
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-innerSoftArea dark:bg-gray-800 border border-yolBorder dark:border-gray-700 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <X className="w-4 h-4 text-textSecondary shrink-0" />
                <span className="text-xs font-bold text-textPrimary dark:text-darkText">Vaqtincha yopiq / Gaz yo'q</span>
              </div>
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-blackPill/70 text-white/75">
                Metan • Yopiq
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsLegendOpen(false)}
          className="mt-5 w-full py-3 rounded-full bg-blackPill text-white text-xs font-extrabold hover:bg-blackPillHover transition-colors"
        >
          Tushunarli
        </button>
      </div>
    </div>
  );
};
