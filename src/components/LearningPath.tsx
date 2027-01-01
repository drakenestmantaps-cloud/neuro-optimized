import React, { useMemo } from 'react';
import { m } from 'framer-motion';
import { Lock, Star, Check } from 'lucide-react';
import {
  ALL_LESSONS,
  LESSONS_PER_UNIT,
  UNITS,
  type LessonItem,
} from '../data/curriculum';
import { useT } from '../data/i18n';

export const NODE_STEP_Y = 140;
export const UNIT_GAP_Y = 104; // Extra vertical breathing room between Unit 1 -> 2 -> 3
export const PATH_BASE_X = 215; // Reference coordinate width = 430
export const PATH_AMPLITUDE_X = 128; // Horizontal swing left/right from center

/**
 * Deterministic vertical center Y of lesson `globalIndex` (0..17) relative to top of track.
 */
export function getLessonTrackY(globalIndex: number): number {
  const unitIndex = Math.floor(globalIndex / LESSONS_PER_UNIT);
  return globalIndex * NODE_STEP_Y + unitIndex * UNIT_GAP_Y;
}

/**
 * Exact continuous piecewise-linear mapping from continuous `position` (0..17) to track Y.
 */
export function positionToTrackY(pos: number): number {
  const maxIdx = ALL_LESSONS.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, pos));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(maxIdx, i0 + 1);
  const frac = clamped - i0;
  const y0 = getLessonTrackY(i0);
  const y1 = getLessonTrackY(i1);
  return y0 + (y1 - y0) * frac;
}

/**
 * Exact inverse mapping from track Y to continuous `position` (0..17).
 */
export function trackYToPosition(y: number): number {
  const maxIdx = ALL_LESSONS.length - 1;
  if (y <= getLessonTrackY(0)) return 0;
  if (y >= getLessonTrackY(maxIdx)) return maxIdx;

  for (let i = 0; i < maxIdx; i++) {
    const y0 = getLessonTrackY(i);
    const y1 = getLessonTrackY(i + 1);
    if (y >= y0 && y <= y1) {
      return i + (y - y0) / (y1 - y0);
    }
  }
  return maxIdx;
}

interface LearningPathProps {
  topAnchorPx: number;
  bottomPadPx: number;
  completedLessonIds: string[];
  currentLessonId: string;
  centeredGlobalIndex: number;
  onSelectLesson: (lesson: LessonItem) => void;
}

const TreasureChestIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="h-[54px] w-[54px] -mt-2.5 drop-shadow-[0_6px_8px_rgba(30,42,120,0.28)]">
    <defs>
      <linearGradient id="chestLid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#A97CF2" />
        <stop offset="100%" stopColor="#6D48B8" />
      </linearGradient>
      <linearGradient id="chestBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7C56C9" />
        <stop offset="100%" stopColor="#523396" />
      </linearGradient>
      <linearGradient id="chestGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFD262" />
        <stop offset="55%" stopColor="#F5A623" />
        <stop offset="100%" stopColor="#C97E0A" />
      </linearGradient>
    </defs>
    {/* Chest base */}
    <rect x="11" y="29" width="42" height="24" rx="5" fill="url(#chestBody)" stroke="#42267D" strokeWidth="1.5" />
    {/* Chest rounded lid */}
    <path
      d="M 10 29 C 10 17, 17 12, 32 12 C 47 12, 54 17, 54 29 Z"
      fill="url(#chestLid)"
      stroke="#4B2E8C"
      strokeWidth="1.5"
    />
    {/* Gold horizontal trim & corner straps */}
    <rect x="10" y="27" width="44" height="5.5" rx="2" fill="url(#chestGold)" />
    <rect x="15" y="14" width="5.5" height="39" rx="2" fill="url(#chestGold)" />
    <rect x="43.5" y="14" width="5.5" height="39" rx="2" fill="url(#chestGold)" />
    <rect x="10" y="48.5" width="44" height="4.5" rx="2" fill="url(#chestGold)" />
    {/* Center clasp lock */}
    <rect x="26.5" y="25.5" width="11" height="12.5" rx="3" fill="url(#chestGold)" stroke="#9A5C04" strokeWidth="1.2" />
    <circle cx="32" cy="30.8" r="1.9" fill="#5D3702" />
    <path d="M 31.2 31.8 L 32.8 31.8 L 33.2 35.4 L 30.8 35.4 Z" fill="#5D3702" />
    {/* Specular highlight on lid */}
    <path d="M 22 17 Q 32 15 41 17" stroke="rgba(255,255,255,0.45)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
  </svg>
);

export const LearningPath: React.FC<LearningPathProps> = ({
  topAnchorPx,
  bottomPadPx,
  completedLessonIds,
  currentLessonId,
  centeredGlobalIndex,
  onSelectLesson,
}) => {
  const t = useT();
  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);

  const totalTrackHeight =
    topAnchorPx + getLessonTrackY(ALL_LESSONS.length - 1) + bottomPadPx;

  // Build smooth S-curved ribbon SVG path connecting all 18 nodes
  const ribbonPathD = useMemo(() => {
    const pts = ALL_LESSONS.map((l) => ({
      x: PATH_BASE_X + l.xOffset * PATH_AMPLITUDE_X,
      y: topAnchorPx + getLessonTrackY(l.globalIndex),
    }));

    if (pts.length === 0) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dy = b.y - a.y;
      // Smooth S-bend control points matching Ref 2's playful winding ribbon
      const c1x = a.x + (b.x - a.x) * 0.72;
      const c1y = a.y + dy * 0.16;
      const c2x = b.x - (b.x - a.x) * 0.72;
      const c2y = b.y - dy * 0.16;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
    return d;
  }, [topAnchorPx]);

  return (
    <div
      className="relative mx-auto w-full max-w-[430px]"
      style={{ height: `${totalTrackHeight}px` }}
    >
      {/* Continuous S-Curved Dotted Lavender Ribbon */}
      <svg
        viewBox={`0 0 430 ${totalTrackHeight}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Outer soft recessed edge */}
        <path
          d={ribbonPathD}
          fill="none"
          stroke="rgba(182, 173, 224, 0.42)"
          strokeWidth="25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner ribbon body */}
        <path
          d={ribbonPathD}
          fill="none"
          stroke="#E4DFF6"
          strokeWidth="21"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dotted center trail */}
        <path
          d={ribbonPathD}
          fill="none"
          stroke="#BEB5E4"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeDasharray="0.1 15.5"
        />
      </svg>

      {/* Unit Separator Markers between Unit 1->2 and Unit 2->3 */}
      {UNITS.slice(1).map((u) => {
        const firstLessonY = topAnchorPx + getLessonTrackY(u.unitIndex * LESSONS_PER_UNIT);
        const dividerY = firstLessonY - (NODE_STEP_Y + UNIT_GAP_Y) * 0.46;
        return (
          <div
            key={u.id}
            style={{ top: `${dividerY}px` }}
            className="pointer-events-none absolute right-6 left-6 z-10 -translate-y-1/2"
          >
            <div className="flex items-center gap-3">
              <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#C2B8EE]/80 to-[#C2B8EE]" />
              <div className="neuro-frosted rounded-full border border-[#C2B8EE]/75 px-3.5 py-1 shadow-[0_4px_12px_rgba(30,42,120,0.08)]">
                <span className="font-display text-[14.5px] font-extrabold tracking-[0.06em] text-[#1E2A78]">
                  {u.fullHeader}
                </span>
              </div>
              <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#C2B8EE]/80 to-[#C2B8EE]" />
            </div>
          </div>
        );
      })}

      {/* 18 Lesson Nodes across 3 Units */}
      {ALL_LESSONS.map((lesson) => {
        const isCompleted = completedSet.has(lesson.id);
        const isCurrent = lesson.id === currentLessonId;
        const isChest = lesson.kind === 'chest';
        const isCentered = centeredGlobalIndex === lesson.globalIndex;

        const leftPct = ((PATH_BASE_X + lesson.xOffset * PATH_AMPLITUDE_X) / 430) * 100;
        const centerY = topAnchorPx + getLessonTrackY(lesson.globalIndex);

        return (
          <div
            key={lesson.id}
            style={{
              left: `${leftPct}%`,
              top: `${centerY}px`,
            }}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
          >
            {/* Floating START -> speech bubble cleanly positioned above active node with clear breathing room */}
            {isCurrent && (
              <m.button
                type="button"
                onClick={() => onSelectLesson(lesson)}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-[40px] left-1/2 z-30 flex -translate-x-1/2 cursor-pointer items-center gap-1 rounded-full bg-[#1E2A78] px-3.5 py-1 text-[11.5px] font-extrabold tracking-[0.04em] whitespace-nowrap text-white shadow-[0_6px_14px_rgba(30,42,120,0.34)] active:scale-95"
              >
                <span>{t.startPill}</span>
                <span className="text-[#F5A623]">→</span>
                <span
                  className="absolute -bottom-[4px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#1E2A78]"
                  aria-hidden="true"
                />
              </m.button>
            )}

            {/* 3D Tactile Circular Node Button */}
            <m.button
              type="button"
              onClick={() => onSelectLesson(lesson)}
              whileTap={{ scale: 0.93, y: 2 }}
              animate={{
                scale: isCentered ? 1.05 : 1,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              aria-label={`${lesson.code} ${lesson.title}`}
              className="relative flex cursor-pointer items-center justify-center rounded-full focus:outline-none"
              style={{
                width: isCurrent ? 86 : 80,
                height: isCurrent ? 86 : 80,
              }}
            >
              {/* Outer soft white / gold ceramic ring */}
              {isCurrent ? (
                <div
                  className="relative flex h-full w-full items-center justify-center rounded-full p-[6px]"
                  style={{
                    background: 'linear-gradient(180deg, #FFD36B 0%, #F5A623 65%, #D9870C 100%)',
                    boxShadow:
                      '0 6px 0 #C97E0A, 0 14px 26px -4px rgba(245, 166, 35, 0.45), 0 0 0 5px rgba(255, 255, 255, 0.72)',
                  }}
                >
                  {/* Deep Royal Indigo core with crisp gold inner ring */}
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full"
                    style={{
                      background: 'radial-gradient(circle at 38% 28%, #3447AD 0%, #1E2A78 65%, #151F5B 100%)',
                      boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.22), inset 0 -4px 8px rgba(10,14,44,0.45)',
                    }}
                  >
                    <div className="h-[46px] w-[46px] rounded-full border-[2.5px] border-[#F5A623]/90 shadow-[0_0_12px_rgba(245,166,35,0.45)]" />
                  </div>
                </div>
              ) : isCompleted ? (
                <div
                  className="relative flex h-full w-full items-center justify-center rounded-full bg-white p-[6px]"
                  style={{
                    boxShadow:
                      '0 6px 0 rgba(194, 184, 238, 0.55), 0 12px 22px -6px rgba(30, 42, 120, 0.16)',
                  }}
                >
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full"
                    style={{
                      background: 'linear-gradient(180deg, #FFCA58 0%, #F5A623 70%, #DF8D0E 100%)',
                      boxShadow:
                        'inset 0 3px 4px rgba(255,255,255,0.48), inset 0 -4px 0 rgba(188,113,5,0.42)',
                    }}
                  >
                    {lesson.kind === 'badge' ? (
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE7AE] shadow-[0_2px_4px_rgba(168,100,4,0.28)]">
                        <Check className="h-5 w-5 stroke-[3.4] text-[#D88408]" />
                      </div>
                    ) : (
                      <Star className="h-8 w-8 fill-[#FFE8B2] text-[#E69718] drop-shadow-[0_2px_3px_rgba(160,96,4,0.3)]" />
                    )}
                  </div>
                </div>
              ) : isChest ? (
                <div
                  className="relative flex h-full w-full items-center justify-center rounded-full bg-white p-[6px]"
                  style={{
                    boxShadow:
                      '0 6px 0 rgba(194, 184, 238, 0.6), 0 12px 22px -6px rgba(30, 42, 120, 0.16)',
                  }}
                >
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full"
                    style={{
                      background: 'linear-gradient(180deg, #C7B2F4 0%, #9E83DF 75%, #8165C9 100%)',
                      boxShadow:
                        'inset 0 3px 5px rgba(255,255,255,0.4), inset 0 -4px 0 rgba(88,58,158,0.35)',
                    }}
                  >
                    <TreasureChestIcon />
                  </div>
                </div>
              ) : (
                <div
                  className="relative flex h-full w-full items-center justify-center rounded-full bg-white/95 p-[6px]"
                  style={{
                    boxShadow:
                      '0 6px 0 rgba(194, 184, 238, 0.55), 0 10px 20px -6px rgba(30, 42, 120, 0.12)',
                  }}
                >
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full"
                    style={{
                      background: 'linear-gradient(180deg, #DCD5F8 0%, #C7BFEF 75%, #B4A8E4 100%)',
                      boxShadow:
                        'inset 0 3px 4px rgba(255,255,255,0.55), inset 0 -4px 0 rgba(138,125,196,0.35)',
                    }}
                  >
                    <Lock className="h-6 w-6 stroke-[2.4] text-[#8F85BE]" />
                  </div>
                </div>
              )}
            </m.button>

            {/* Clean Lesson Title Centered Directly Underneath Node */}
            <div
              className={`pointer-events-none absolute top-full left-1/2 mt-2 w-[154px] -translate-x-1/2 text-center leading-[1.22] transition-opacity duration-200 ${
                isCentered ? 'opacity-100' : 'opacity-90'
              }`}
            >
              <span
                className={`font-sans-num inline-block rounded-lg px-1.5 py-0.5 text-[13px] font-bold ${
                  isCurrent || isCentered
                    ? 'text-[#1E2A78]'
                    : 'text-[#2C3357]'
                }`}
                style={{
                  textShadow: '0 1px 8px rgba(250, 248, 243, 0.95)',
                }}
              >
                {lesson.code} · {lesson.title}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
