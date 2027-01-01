import React from 'react';
import { m } from 'framer-motion';
import { Flame, Zap, Target, Unlock, ArrowRight } from 'lucide-react';
import type { LessonItem } from '../../data/curriculum';
import { useT } from '../../data/i18n';
import { soundEngine } from '../../utils/soundEngine';

interface LessonCompleteModalProps {
  lesson: LessonItem;
  earnedXp: number;
  newStreak: number;
  accuracyPct: number;
  unlockedLesson: LessonItem | null;
  onContinue: () => void;
}

const CELEBRATE_CONFETTI = [
  { x: '12%', y: '14%', color: '#F5A623', rot: 22 },
  { x: '28%', y: '9%', color: '#1E2A78', rot: -18 },
  { x: '76%', y: '12%', color: '#F5A623', rot: 35 },
  { x: '86%', y: '22%', color: '#7C56C9', rot: -26 },
  { x: '16%', y: '34%', color: '#16A34A', rot: 14 },
  { x: '82%', y: '38%', color: '#F5A623', rot: -12 },
];

export const LessonCompleteModal: React.FC<LessonCompleteModalProps> = ({
  lesson,
  earnedXp,
  newStreak,
  accuracyPct,
  unlockedLesson,
  onContinue,
}) => {
  const t = useT();
  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="neuro-canvas absolute inset-0 z-50 flex flex-col items-center justify-between overflow-hidden px-6"
      style={{
        paddingTop: 'calc(var(--safe-top) + 26px)',
        paddingBottom: 'calc(var(--safe-bottom) + 26px)',
      }}
    >
      {/* Floating celebration confetti */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CELEBRATE_CONFETTI.map((c, idx) => (
          <m.span
            key={idx}
            initial={{ opacity: 0, y: -20, scale: 0.4 }}
            animate={{
              opacity: 1,
              y: [0, 8, -4, 0],
              scale: 1,
              rotate: [c.rot, c.rot + 18, c.rot - 10, c.rot],
            }}
            transition={{
              opacity: { duration: 0.35, delay: idx * 0.06 },
              y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.08 },
              rotate: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              position: 'absolute',
              left: c.x,
              top: c.y,
              width: 10,
              height: 6,
              borderRadius: 2,
              backgroundColor: c.color,
            }}
          />
        ))}
      </div>

      {/* Hero Mascot + Victory Header */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative flex items-center justify-center">
          <div
            className="pointer-events-none absolute h-[196px] w-[196px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(245,166,35,0.34) 0%, rgba(194,184,238,0.22) 55%, transparent 74%)',
            }}
          />
          <m.img
            src="/assets/mascot/mascot-celebrate.webp"
            alt="Neuro dragon celebrating lesson completion"
            initial={{ scale: 0.65, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: [0, -7, 0], opacity: 1 }}
            transition={{
              scale: { type: 'spring', stiffness: 240, damping: 16 },
              opacity: { duration: 0.3 },
              y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.35 },
            }}
            className="relative z-10 h-[182px] w-[182px] object-contain drop-shadow-[0_18px_28px_rgba(30,42,120,0.18)]"
            draggable={false}
          />
        </div>

        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="mt-2"
        >
          <span className="inline-block rounded-full bg-[#FEF0D4] px-3.5 py-1 text-[11px] font-extrabold tracking-wider text-[#B36B00] uppercase">
            {lesson.code} · {lesson.title}
          </span>
          <h1 className="font-display mt-2 text-[48px] leading-[0.94] font-extrabold text-[#1E2A78]">
            {t.lessonCompleteTitle}
          </h1>
          <p className="mt-1.5 text-[13.5px] font-semibold text-[#545C85]">
            {t.lessonCompleteSub}
          </p>
        </m.div>

        {/* Animated Stat Cards: +25 XP, Streak, Accuracy % */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="mt-6 grid w-full max-w-[356px] grid-cols-3 gap-2.5"
        >
          <div className="neuro-frosted flex flex-col items-center rounded-[20px] border-2 border-[#F5A623]/60 px-2.5 py-3.5 shadow-[0_8px_20px_-8px_rgba(245,166,35,0.35)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF0D4]">
              <Zap className="h-5 w-5 fill-[#F5A623] text-[#D9870C]" />
            </div>
            <div className="font-sans-num mt-2 text-[19px] font-extrabold text-[#B36B00]">
              +{earnedXp} XP
            </div>
            <div className="text-[10.5px] font-bold text-[#6E759C] uppercase">{t.earnedLabel}</div>
          </div>

          <div className="neuro-frosted flex flex-col items-center rounded-[20px] border border-white/95 px-2.5 py-3.5 shadow-[0_8px_20px_-8px_rgba(30,42,120,0.12)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFEDD5]">
              <Flame className="h-5 w-5 fill-[#F58220] text-[#E66510]" />
            </div>
            <div className="font-sans-num mt-2 text-[19px] font-extrabold text-[#1E2A78]">
              {newStreak}
            </div>
            <div className="text-[10.5px] font-bold text-[#6E759C] uppercase">{t.dayStreakLabel}</div>
          </div>

          <div className="neuro-frosted flex flex-col items-center rounded-[20px] border border-white/95 px-2.5 py-3.5 shadow-[0_8px_20px_-8px_rgba(30,42,120,0.12)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7]">
              <Target className="h-5 w-5 text-[#15803D]" />
            </div>
            <div className="font-sans-num mt-2 text-[19px] font-extrabold text-[#15803D]">
              {accuracyPct}%
            </div>
            <div className="text-[10.5px] font-bold text-[#6E759C] uppercase">{t.accuracyLabel}</div>
          </div>
        </m.div>

        {/* Newly Unlocked Next Lesson Banner */}
        {unlockedLesson && (
          <m.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.36 }}
            className="mt-4 flex w-full max-w-[356px] items-center justify-center gap-2 rounded-2xl border border-[#C2B8EE]/80 bg-white/85 px-4 py-2.5 text-[12.5px] font-bold text-[#1E2A78] shadow-sm"
          >
            <Unlock className="h-4 w-4 text-[#F5A623]" />
            <span>
              {t.unlockedNextLabel}{' '}
              <strong className="font-extrabold">
                {unlockedLesson.code} · {unlockedLesson.title}
              </strong>
            </span>
          </m.div>
        )}
      </div>

      {/* Bottom Continue CTA */}
      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32 }}
        className="relative z-10 w-full max-w-[368px]"
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playUnitSnap();
            onContinue();
          }}
          className="btn-tactile-indigo flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[16px] font-bold text-white"
        >
          <span>{t.continueToPath}</span>
          <ArrowRight className="h-[18px] w-[18px]" />
        </button>
      </m.div>
    </m.div>
  );
};
