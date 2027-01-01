import React, { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { X, Check, Crown, Infinity as InfinityIcon, Sparkles, Shield, Award, Ban } from 'lucide-react';
import { useNeuroStore, type ProPlan } from '../store/useNeuroStore';
import { useT } from '../data/i18n';
import { soundEngine } from '../utils/soundEngine';

interface ProPaywallModalProps {
  onClose: () => void;
  onActivated?: (message: string) => void;
}

export const ProPaywallModal: React.FC<ProPaywallModalProps> = ({
  onClose,
  onActivated,
}) => {
  const t = useT();
  const { isPro, proPlan, activateProTrial, language } = useNeuroStore();
  const [selectedPlan, setSelectedPlan] = useState<ProPlan>(proPlan ?? 'annual');
  const [checkingOut, setCheckingOut] = useState(false);
  const checkoutTimerRef = useRef<number | null>(null);

  const cancelCheckoutTimer = () => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
    }
  };

  useEffect(() => cancelCheckoutTimer, []);

  const handleClose = () => {
    cancelCheckoutTimer();
    setCheckingOut(false);
    onClose();
  };

  const perks = [
    {
      icon: <InfinityIcon className="h-4 w-4 text-[#F5A623]" />,
      label: language === 'id' ? 'Nyawa Tanpa Batas (∞)' : 'Unlimited Hearts (∞)',
      free: false,
      pro: true,
    },
    {
      icon: <Sparkles className="h-4 w-4 text-[#F5A623]" />,
      label: language === 'id' ? 'AI Sandbox Pro & Latihan Fokus' : 'AI Sandbox Pro & Weak-Spot Drills',
      free: false,
      pro: true,
    },
    {
      icon: <Shield className="h-4 w-4 text-[#F5A623]" />,
      label: language === 'id' ? '2× Streak Freeze / bulan' : '2× Streak Freeze / month',
      free: false,
      pro: true,
    },
    {
      icon: <Ban className="h-4 w-4 text-[#F5A623]" />,
      label: language === 'id' ? '100% Bebas Iklan' : '100% Ad-Free Experience',
      free: false,
      pro: true,
    },
    {
      icon: <Award className="h-4 w-4 text-[#F5A623]" />,
      label: language === 'id' ? 'Sertifikat Skill AI Terverifikasi' : 'Verified AI Skill Certificate',
      free: false,
      pro: true,
    },
  ];

  const handleStartTrial = () => {
    if (checkingOut) return;
    soundEngine.unlock();
    soundEngine.playUnitSnap();
    setCheckingOut(true);

    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      activateProTrial(selectedPlan);
      soundEngine.playLessonComplete();
      setCheckingOut(false);
      onActivated?.(t.proActivatedToast);
      onClose();
    }, 620);
  };

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-end justify-center bg-[#131B4F]/55 backdrop-blur-[6px]"
      onClick={handleClose}
    >
      <m.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 330, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="neuro-canvas relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[34px] border-t border-white/90 shadow-[0_-24px_60px_-10px_rgba(19,27,79,0.45)]"
        style={{
          paddingBottom: 'calc(var(--safe-bottom) + 18px)',
        }}
      >
        {/* Top Royal Indigo Hero Banner */}
        <div
          className="relative px-5 pt-5 pb-4 text-center text-white"
          style={{
            background:
              'linear-gradient(155deg, #1E2A78 0%, #27379C 55%, #16205E 100%)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playTick(0.35);
              handleClose();
            }}
            aria-label="Close Pro paywall"
            className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-transform active:scale-90"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>

          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#F5A623] px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-[#1A1F3C] shadow-sm">
            <Crown className="h-3.5 w-3.5 fill-[#1A1F3C]" />
            <span>{t.proBadge}</span>
          </div>

          <div className="relative mx-auto mt-1 flex items-center justify-center">
            <div
              className="pointer-events-none absolute h-28 w-28 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(245,166,35,0.42) 0%, rgba(194,184,238,0.08) 65%, transparent 75%)',
              }}
            />
            <m.img
              src="/assets/mascot/mascot-celebrate.webp"
              alt="Neuro Pro dragon"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 h-[106px] w-[106px] object-contain drop-shadow-[0_12px_18px_rgba(10,14,44,0.38)]"
              draggable={false}
            />
          </div>

          <h2 className="font-display mt-1 text-[38px] leading-[0.94] font-extrabold tracking-wide text-white">
            {isPro ? t.proAlreadyTitle : t.proHeadline}
          </h2>
          <p className="mx-auto mt-1.5 max-w-[290px] text-[12.5px] leading-snug font-medium text-[#D6DDFC]">
            {isPro ? t.proAlreadyDesc : t.proSubheadline}
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-4 pb-2">
          {/* Plan Switcher (Annual vs Monthly) */}
          {!isPro && (
            <div className="grid grid-cols-2 gap-2.5">
              {/* Annual Plan */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTick(0.55);
                  setSelectedPlan('annual');
                }}
                className={`relative cursor-pointer rounded-[20px] p-3.5 text-left transition-all active:scale-[0.98] ${
                  selectedPlan === 'annual'
                    ? 'border-2 border-[#1E2A78] bg-white shadow-[0_5px_0_rgba(30,42,120,0.16)]'
                    : 'border border-[#D5CEF2] bg-white/75'
                }`}
              >
                <span className="absolute -top-2.5 right-2.5 rounded-full bg-[#F5A623] px-2 py-0.5 text-[9.5px] font-extrabold tracking-wide text-[#1A1F3C] shadow-sm">
                  {t.save50Badge}
                </span>
                <div className="text-[11px] font-extrabold tracking-wide text-[#5B6491] uppercase">
                  {t.annualPlan}
                </div>
                <div className="font-sans-num mt-1 flex items-baseline gap-0.5">
                  <span className="text-[22px] font-extrabold text-[#1E2A78]">$4.99</span>
                  <span className="text-[11.5px] font-bold text-[#6E759C]">{t.perMonth}</span>
                </div>
                <div className="mt-1 inline-block rounded-md bg-[#ECE6F8] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#1E2A78]">
                  {t.bestValueBadge}
                </div>
              </button>

              {/* Monthly Plan */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTick(0.45);
                  setSelectedPlan('monthly');
                }}
                className={`relative cursor-pointer rounded-[20px] p-3.5 text-left transition-all active:scale-[0.98] ${
                  selectedPlan === 'monthly'
                    ? 'border-2 border-[#1E2A78] bg-white shadow-[0_5px_0_rgba(30,42,120,0.16)]'
                    : 'border border-[#D5CEF2] bg-white/75'
                }`}
              >
                <div className="text-[11px] font-extrabold tracking-wide text-[#5B6491] uppercase">
                  {t.monthlyPlan}
                </div>
                <div className="font-sans-num mt-1 flex items-baseline gap-0.5">
                  <span className="text-[22px] font-extrabold text-[#1E2A78]">$9.99</span>
                  <span className="text-[11.5px] font-bold text-[#6E759C]">{t.perMonth}</span>
                </div>
                <div className="mt-1 text-[10px] font-semibold text-[#7A81A6]">
                  Flexible monthly
                </div>
              </button>
            </div>
          )}

          {/* Free vs Pro Perks Comparison Table */}
          <div className="neuro-frosted mt-3.5 rounded-[22px] border border-white/95 p-3.5 shadow-[0_10px_24px_-10px_rgba(30,42,120,0.12)]">
            <div className="mb-2 grid grid-cols-[1fr_44px_44px] items-center border-b border-[#ECE6F8] pb-2 text-[10.5px] font-extrabold tracking-wider uppercase">
              <span className="text-[#6B739C]">Perks</span>
              <span className="text-center text-[#8C93B5]">{t.freeCol}</span>
              <span className="text-center text-[#1E2A78]">{t.proCol}</span>
            </div>

            <div className="flex flex-col divide-y divide-[#F2EEF9]">
              {perks.map((perk) => (
                <div
                  key={perk.label}
                  className="grid grid-cols-[1fr_44px_44px] items-center py-2"
                >
                  <div className="flex items-center gap-2 pr-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFF5E0]">
                      {perk.icon}
                    </span>
                    <span className="text-[12.5px] leading-tight font-bold text-[#1E2440]">
                      {perk.label}
                    </span>
                  </div>
                  <div className="flex justify-center">
                    <span className="h-[2px] w-3 rounded-full bg-[#D0C9EA]" />
                  </div>
                  <div className="flex justify-center">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1E2A78] text-[#FFD36B]">
                      <Check className="h-3 w-3 stroke-[3.2]" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="px-5 pt-2">
          {isPro ? (
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile-indigo flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full text-[15.5px] font-extrabold text-white"
            >
              {t.awesomeBtn}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={checkingOut}
                onClick={handleStartTrial}
                className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFCA57] to-[#F5A623] text-[15.5px] font-extrabold text-[#1A1F3C] shadow-[0_5px_0_#C97E0A,0_12px_24px_-6px_rgba(245,166,35,0.45)] transition-transform active:translate-y-[2.5px] disabled:opacity-75"
              >
                <Crown className="h-[18px] w-[18px] fill-[#1A1F3C]" />
                <span>{checkingOut ? t.activatingTrial : t.startTrialCta}</span>
              </button>
              <p className="mt-2 text-center text-[11px] font-semibold text-[#6E759C]">
                {selectedPlan === 'annual' ? t.billedAnnually : t.billedMonthly}
              </p>
              <p className="mt-0.5 text-center text-[10px] font-medium text-[#9097BA]">
                {t.trialFinePrint}
              </p>
            </>
          )}
        </div>
      </m.div>
    </m.div>
  );
};
