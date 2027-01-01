import React from 'react';
import { m } from 'framer-motion';
import { X, Globe, Volume2, Smartphone, RotateCcw, RefreshCw, Settings } from 'lucide-react';
import { useNeuroStore } from '../store/useNeuroStore';
import { useT } from '../data/i18n';
import { soundEngine } from '../utils/soundEngine';

interface SettingsSheetProps {
  onClose: () => void;
  onReplayIntro: () => void;
  onProgressReset?: () => void;
  onShowToast: (msg: string) => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  onClose,
  onReplayIntro,
  onProgressReset,
  onShowToast,
}) => {
  const t = useT();
  const {
    language,
    soundEnabled,
    hapticsEnabled,
    setLanguage,
    toggleSound,
    toggleHaptics,
    resetDemoProgress,
  } = useNeuroStore();

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-end justify-center bg-[#131B4F]/45 backdrop-blur-[5px]"
      onClick={onClose}
    >
      <m.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="neuro-canvas relative w-full rounded-t-[32px] border-t border-white/95 px-5 pt-4 shadow-[0_-20px_50px_-10px_rgba(19,27,79,0.34)]"
        style={{
          paddingBottom: 'calc(var(--safe-bottom) + 22px)',
        }}
      >
        {/* Drag handle */}
        <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-[#D5CEF0]" />

        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECE6F8] text-[#1E2A78]">
              <Settings className="h-[18px] w-[18px]" />
            </div>
            <h2 className="font-display text-[28px] leading-none font-extrabold text-[#1E2A78]">
              {t.settingsTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTick(0.35);
              onClose();
            }}
            aria-label="Close settings"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#ECE6F8] text-[#515A87] transition-transform active:scale-90"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Settings Card */}
        <div className="neuro-frosted rounded-[24px] border border-white/95 p-4 shadow-[0_10px_24px_-10px_rgba(30,42,120,0.1)]">
          <div className="flex flex-col divide-y divide-[#EFEBF9]">
            {/* Language EN <-> ID Toggle */}
            <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECE6F8] text-[#1E2A78]">
                  <Globe className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <div className="text-[13.5px] font-bold text-[#1A1F3C]">
                    {t.languageLabel}
                  </div>
                  <div className="text-[11px] font-medium text-[#6C739B]">
                    {t.languageDesc}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 rounded-full bg-[#ECE6F8] p-0.5">
                {(['en', 'id'] as const).map((code) => {
                  const active = language === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playTick(0.55);
                        setLanguage(code);
                      }}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase transition-all ${
                        active
                          ? 'bg-[#1E2A78] text-white shadow-sm'
                          : 'text-[#5C648E]'
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dial Mechanical Sound SFX Toggle */}
            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECE6F8] text-[#1E2A78]">
                  <Volume2 className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <div className="text-[13.5px] font-bold text-[#1A1F3C]">
                    {t.dialSfxLabel}
                  </div>
                  <div className="text-[11px] font-medium text-[#6C739B]">
                    {t.dialSfxDesc}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={() => {
                  soundEngine.unlock();
                  const next = !soundEnabled;
                  toggleSound();
                  soundEngine.setEnabled(next);
                  if (next) soundEngine.playTick(0.55);
                }}
                className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                  soundEnabled ? 'bg-[#1E2A78]' : 'bg-[#D3CCF0]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                    soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Haptics Toggle */}
            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECE6F8] text-[#1E2A78]">
                  <Smartphone className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <div className="text-[13.5px] font-bold text-[#1A1F3C]">
                    {t.hapticsLabel}
                  </div>
                  <div className="text-[11px] font-medium text-[#6C739B]">
                    {t.hapticsDesc}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={hapticsEnabled}
                onClick={() => {
                  const next = !hapticsEnabled;
                  toggleHaptics();
                  soundEngine.setHapticsEnabled(next);
                  if (next) soundEngine.playTick(0.45);
                }}
                className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                  hapticsEnabled ? 'bg-[#1E2A78]' : 'bg-[#D3CCF0]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                    hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Utility Buttons */}
          <div className="mt-3.5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playUnitSnap();
                onClose();
                onReplayIntro();
              }}
              className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#EFEBF9] text-[13px] font-bold text-[#1E2A78] transition-transform active:scale-[0.98]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.replayIntroBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playUnitSnap();
                resetDemoProgress();
                onProgressReset?.();
                onClose();
                onShowToast(t.resetDemoToast);
              }}
              className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#FBCFE8] bg-[#FFF1F5] text-[13px] font-bold text-[#BE123C] transition-transform active:scale-[0.98]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t.resetDemoBtn}</span>
            </button>
          </div>
        </div>
      </m.div>
    </m.div>
  );
};
