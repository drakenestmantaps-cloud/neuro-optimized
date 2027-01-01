import React, { useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight, ChevronLeft, Check } from 'lucide-react';
import { DailyTargetDial } from '../components/DailyTargetDial';
import { useNeuroStore, type LearningGoal } from '../store/useNeuroStore';
import { soundEngine } from '../utils/soundEngine';

interface OnboardingScreenProps {
  onFinish: () => void;
}

const GOALS: Array<{
  id: LearningGoal;
  title: string;
  desc: string;
  iconSrc: string;
}> = [
  {
    id: 'work-productivity',
    title: 'Work Faster',
    desc: 'Save hours daily',
    iconSrc: '/assets/icons/goal-paper-plane.webp',
  },
  {
    id: 'build-ai-apps',
    title: 'AI Workflows',
    desc: 'Automate routines',
    iconSrc: '/assets/icons/goal-ai-cube.webp',
  },
  {
    id: 'creative-workflows',
    title: 'Creative AI',
    desc: 'Generate & design',
    iconSrc: '/assets/icons/goal-lightbulb.webp',
  },
  {
    id: 'career-switch',
    title: 'Career Growth',
    desc: 'Master key skills',
    iconSrc: '/assets/icons/goal-trophy.webp',
  },
];

function getPaceLabel(minutes: number): string {
  if (minutes <= 7) return 'Casual · 1 quick lesson/day';
  if (minutes <= 15) return 'Regular · Recommended daily pace';
  if (minutes <= 30) return 'Serious · Fast-track AI mastery';
  if (minutes <= 45) return 'Intense · Deep builder mode';
  return 'AI Master · Full immersion sprint';
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onFinish }) => {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const {
    selectedGoals,
    dailyTargetMinutes,
    toggleGoal,
    selectAllGoals,
    setDailyTargetMinutes,
    completeOnboarding,
  } = useNeuroStore();

  const safeGoals = Array.isArray(selectedGoals) ? selectedGoals : [];
  const allGoalIds = GOALS.map((g) => g.id);
  const allSelected = safeGoals.length === allGoalIds.length;

  const handleNext = () => {
    soundEngine.unlock();
    soundEngine.playUnitSnap();
    if (step < 2) {
      setStep((s) => (s + 1) as 0 | 1 | 2);
    } else {
      completeOnboarding();
      onFinish();
    }
  };

  const handleBack = () => {
    soundEngine.unlock();
    soundEngine.playTick(0.35);
    if (step > 0) setStep((s) => (s - 1) as 0 | 1 | 2);
  };

  return (
    <m.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.32 }}
      className="neuro-canvas relative flex h-full w-full flex-col overflow-hidden"
    >
      {/* Top Progress Bar (clean & minimal on Slide 1, sculpted pill bar on Slides 2 & 3) */}
      {step > 0 && (
        <div
          className="relative z-30 flex items-center justify-between px-6 pb-2"
          style={{ paddingTop: 'calc(var(--safe-top) + 14px)' }}
        >
          <div className="w-11">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Previous step"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/90 bg-white/92 text-[#1E2A78] shadow-[0_6px_16px_rgba(30,42,120,0.1)] transition-transform active:scale-90"
            >
              <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
            </button>
          </div>

          <div className="flex flex-col items-center">
            {step === 2 && (
              <span className="mb-1.5 text-[10.5px] font-bold tracking-[0.08em] text-[#7D83A6] uppercase">
                STEP 3 OF 3
              </span>
            )}
            <div className="flex items-center gap-2">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className={`h-[7px] w-[42px] rounded-full transition-colors duration-300 ${
                    idx <= step ? 'bg-[#1E2A78]' : 'bg-[#C2B8EE]/80'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="w-11 text-right">
            {step === 1 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTick(0.3);
                  completeOnboarding();
                  onFinish();
                }}
                className="cursor-pointer text-[14px] font-bold text-[#1E2A78] active:opacity-60"
              >
                Skip
              </button>
            )}
          </div>
        </div>
      )}

      {/* Animated Slides */}
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {/* SLIDE 1: LEARN AI EVERY DAY (unchanged pixel-exact Santorini hero) */}
          {step === 0 && (
            <m.div
              key="slide-0"
              initial={{ opacity: 0, x: 26 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -26 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full flex-col items-center overflow-hidden"
            >
              {/* FULL-BLEED Santorini Sky, Clouds & Village across entire screen (ZERO horizontal seam!) */}
              <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
                <img
                  src="/assets/backgrounds/onboarding-scenery.webp"
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover object-center"
                  draggable={false}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, #FAF8F3 0%, rgba(248,245,252,0.97) 26%, rgba(244,240,250,0.72) 37%, rgba(242,238,250,0.14) 47%, rgba(242,238,250,0) 58%)',
                  }}
                />
              </div>

              {/* Pixel-Exact 2-Line Tall Condensed Headline + Subtitle */}
              <div
                className="relative z-20 flex w-full flex-col items-center px-2 text-center"
                style={{ paddingTop: 'calc(var(--safe-top) + 7.5dvh)' }}
              >
                <svg
                  viewBox="0 0 430 226"
                  className="block h-auto w-full select-none overflow-visible"
                  role="heading"
                  aria-level={1}
                  aria-label="LEARN AI EVERY DAY."
                >
                  <g transform="translate(215, 0) scale(0.80, 1.12) translate(-215, 0)">
                    <text
                      x="215"
                      y="94"
                      textAnchor="middle"
                      fill="#5A628E"
                      fontFamily="'Barlow Condensed', sans-serif"
                      fontSize="120"
                      fontWeight="600"
                      letterSpacing="1"
                    >
                      LEARN AI
                    </text>
                  </g>
                  <g transform="translate(215, 0) scale(0.80, 1.12) translate(-215, 0)">
                    <text
                      x="215"
                      y="196"
                      textAnchor="middle"
                      fontFamily="'Barlow Condensed', sans-serif"
                      fontSize="120"
                      letterSpacing="1"
                    >
                      <tspan fill="#5A628E" fontWeight="600">
                        EVERY{' '}
                      </tspan>
                      <tspan fill="#1E2A78" fontWeight="700">
                        DAY.
                      </tspan>
                    </text>
                  </g>
                </svg>

                <p className="mx-auto mt-3.5 max-w-[266px] text-[14.5px] leading-[1.45] font-medium text-[#2A3052]">
                  Bite-sized AI lessons, daily streaks, and practical skills made for you.
                </p>
              </div>

              {/* Large Foreground Binoculars Mascot */}
              <div className="pointer-events-none absolute inset-x-0 bottom-[-8px] z-10 flex justify-center overflow-visible">
                <m.img
                  src="/assets/mascot/mascot-binoculars.webp"
                  alt="Neuro dragon looking through gold binoculars"
                  initial={{ y: 34, scale: 0.95, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 190, damping: 18, delay: 0.08 }}
                  className="h-auto w-[108%] max-w-[468px] object-contain object-bottom drop-shadow-[0_18px_32px_rgba(30,42,120,0.2)]"
                  draggable={false}
                />
              </div>

              {/* Floating Royal Indigo Next Pill */}
              <div
                className="absolute right-0 bottom-0 left-0 z-30 px-6"
                style={{ paddingBottom: 'calc(var(--safe-bottom) + 28px)' }}
              >
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex h-[50px] w-full cursor-pointer items-center justify-center rounded-full bg-gradient-to-b from-[#25358E] to-[#1E2A78] text-[15px] font-semibold text-white shadow-[0_8px_22px_-4px_rgba(19,27,79,0.5),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform active:scale-[0.98]"
                >
                  Next
                </button>
              </div>
            </m.div>
          )}

          {/* SLIDE 2: WHAT'S YOUR AI GOAL? — 2x2 Tactile 3D Clay Grid (Multi-Select) + Peeking Mascot */}
          {step === 1 && (
            <m.div
              key="slide-1"
              initial={{ opacity: 0, x: 26 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -26 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full flex-col justify-between px-6"
              style={{ paddingBottom: 'calc(var(--safe-bottom) + 26px)' }}
            >
              {/* Centered Bold Headline + Subtitle */}
              <div className="mt-2 flex flex-col items-center text-center">
                <h2
                  className="font-display font-extrabold tracking-tight text-[#1E2A78]"
                  style={{ fontSize: 'clamp(46px, 13vw, 54px)', lineHeight: 0.94 }}
                >
                  <span className="block">WHAT&apos;S YOUR</span>
                  <span className="block">AI GOAL?</span>
                </h2>
                <p className="mt-2 text-[14px] font-medium text-[#373E63]">
                  Choose what you want to achieve first.
                </p>

                {/* Subtle Select All / Clear toggle chip */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playTick(0.55);
                    selectAllGoals(allSelected ? [] : allGoalIds);
                  }}
                  className="mt-2 cursor-pointer rounded-full bg-[#ECE6F8]/90 px-3 py-0.5 text-[11px] font-extrabold text-[#1E2A78] transition-transform active:scale-95"
                >
                  {allSelected
                    ? `All ${GOALS.length} selected · Clear all`
                    : safeGoals.length === 0
                      ? 'Select 1 or more · Select all'
                      : `${safeGoals.length} selected · Tap to select all`}
                </button>
              </div>

              {/* 2x2 Tactile 3D Matte-Clay Goal Cards */}
              <div className="relative z-10 mx-auto my-auto grid w-full max-w-[360px] grid-cols-2 gap-3.5 py-2">
                {GOALS.map((g) => {
                  const active = safeGoals.includes(g.id);
                  return (
                    <m.button
                      key={g.id}
                      type="button"
                      whileTap={{ scale: 0.96, y: 2 }}
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playTick(0.55);
                        toggleGoal(g.id);
                      }}
                      className={`relative flex aspect-[0.94] w-full cursor-pointer flex-col items-center justify-between rounded-[24px] px-3 pt-4 pb-4 text-center transition-all duration-200 ${
                        active
                          ? 'text-white'
                          : 'border border-white/95 bg-[#FCFBF8] text-[#1A1F3C]'
                      }`}
                      style={
                        active
                          ? {
                              background:
                                'linear-gradient(160deg, #283A9E 0%, #1E2A78 62%, #172160 100%)',
                              boxShadow:
                                '0 10px 24px -6px rgba(30, 42, 120, 0.36), 0 4px 0 #131B4F, inset 0 1px 1px rgba(255,255,255,0.22)',
                            }
                          : {
                              boxShadow:
                                '0 10px 24px -8px rgba(30, 42, 120, 0.13), 0 4px 0 rgba(212, 206, 234, 0.55), inset 0 1.5px 1px rgba(255,255,255,0.98)',
                            }
                      }
                    >
                      {/* Warm Amber-Gold Checkmark Badge when Selected */}
                      {active && (
                        <m.span
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                          className="absolute top-2.5 right-2.5 flex h-[24px] w-[24px] items-center justify-center rounded-full bg-gradient-to-b from-[#FFCA57] to-[#F5A623] text-white shadow-[0_3px_8px_rgba(201,126,10,0.45)]"
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3.4]" />
                        </m.span>
                      )}

                      {/* Custom 3D Matte-Clay Icon */}
                      <div className="flex flex-1 items-center justify-center">
                        <img
                          src={g.iconSrc}
                          alt={g.title}
                          className="h-[84px] w-[84px] object-contain drop-shadow-[0_10px_14px_rgba(19,27,79,0.22)]"
                          draggable={false}
                        />
                      </div>

                      <div className="mt-1">
                        <div
                          className={`text-[15.5px] leading-tight font-extrabold ${
                            active ? 'text-white' : 'text-[#1A1F3C]'
                          }`}
                        >
                          {g.title}
                        </div>
                        <div
                          className={`mt-0.5 text-[11.5px] font-semibold ${
                            active ? 'text-[#C8D0FA]' : 'text-[#6D759B]'
                          }`}
                        >
                          {g.desc}
                        </div>
                      </div>
                    </m.button>
                  );
                })}
              </div>

              {/* Peeking Baby Dragon + Bottom Continue -> Pill */}
              <div className="relative z-20 mx-auto w-full max-w-[360px] pt-8">
                <m.img
                  src="/assets/mascot/mascot-cheer.webp"
                  alt="Neuro dragon peeking cheerfully"
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: [0, -3, 0], opacity: 1 }}
                  transition={{
                    opacity: { duration: 0.3 },
                    y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="pointer-events-none absolute right-2 bottom-[26px] z-10 h-[108px] w-[108px] object-contain drop-shadow-[0_10px_16px_rgba(30,42,120,0.18)]"
                  draggable={false}
                />

                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-tactile-indigo relative z-20 flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[16px] font-bold text-white"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-[18px] w-[18px]" />
                </button>
              </div>
            </m.div>
          )}

          {/* SLIDE 3: SET A DAILY TARGET. — Interactive Mechanical Watch Dial + Dragon + Live Readout */}
          {step === 2 && (
            <m.div
              key="slide-2"
              initial={{ opacity: 0, x: 26 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -26 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-full flex-col items-center justify-between"
              style={{ paddingBottom: 'calc(var(--safe-bottom) + 26px)' }}
            >
              {/* Centered Headline & Subtitle */}
              <div className="mt-3 px-6 text-center">
                <h2
                  className="font-display font-extrabold tracking-tight text-[#1E2A78]"
                  style={{ fontSize: 'clamp(42px, 12vw, 50px)', lineHeight: 0.96 }}
                >
                  SET A DAILY TARGET.
                </h2>
                <p className="mt-2 text-[14px] font-medium text-[#4D557D]">
                  How much time do you want to learn each day?
                </p>
              </div>

              {/* Centerpiece: Baby Dragon Perched on Full-Width Interactive Mechanical Time Dial */}
              <div className="flex w-full flex-col items-center">
                <DailyTargetDial
                  value={dailyTargetMinutes}
                  onChange={setDailyTargetMinutes}
                />

                {/* Live Elevated Readout Card (10 MIN / DAY) */}
                <div className="mt-3 flex flex-col items-center px-6">
                  <div className="flex min-w-[228px] flex-col items-center justify-center rounded-[20px] border border-white bg-white/95 px-7 py-3.5 shadow-[0_14px_30px_-8px_rgba(30,42,120,0.16),0_2px_6px_rgba(30,42,120,0.06)]">
                    <div className="font-display font-sans-num text-[44px] leading-none font-extrabold tracking-[0.02em] text-[#1E2A78]">
                      {dailyTargetMinutes} MIN / DAY
                    </div>
                  </div>
                  <p className="mt-2.5 text-[12px] font-bold text-[#666E96]">
                    {getPaceLabel(dailyTargetMinutes)}
                  </p>
                </div>
              </div>

              {/* Bottom CTA: Start My Path -> */}
              <div className="w-full px-6">
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-tactile-indigo flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[16px] font-bold text-white"
                >
                  <span>Start My Path</span>
                  <ArrowRight className="h-[18px] w-[18px]" />
                </button>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.div>
  );
};
