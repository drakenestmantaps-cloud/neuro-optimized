import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useMotionValue } from 'framer-motion';
import { Flame, Zap, Heart, X, Sparkles, Play, Lock, Infinity as InfinityIcon, Settings } from 'lucide-react';
import { NeuroLogo } from '../components/NeuroLogo';
import { CurvedRotaryDial } from '../components/CurvedRotaryDial';
import {
  LearningPath,
  positionToTrackY,
  trackYToPosition,
} from '../components/LearningPath';
import { BottomDock } from '../components/BottomDock';
import { PracticeTab } from '../components/tabs/PracticeTab';
import { QuestsTab } from '../components/tabs/QuestsTab';
import { ProfileTab } from '../components/tabs/ProfileTab';
import { ProPaywallModal } from '../components/ProPaywallModal';
import { SettingsSheet } from '../components/SettingsSheet';
import { EditProfileModal } from '../components/EditProfileModal';
import {
  ALL_LESSONS,
  INITIAL_ACTIVE_LESSON_INDEX,
  LESSONS_PER_UNIT,
  UNITS,
  type LessonItem,
} from '../data/curriculum';
import { useT } from '../data/i18n';
import { useNeuroStore, type HomeTab } from '../store/useNeuroStore';
import { soundEngine } from '../utils/soundEngine';

interface HomeScreenProps {
  onReplayFlow: () => void;
  onStartLesson: (
    lessonId: string,
    options?: { xpAward?: number; isDrill?: boolean }
  ) => void;
  onTabRouteChange?: (tab: HomeTab) => void;
  onProgressReset?: () => void;
  focusLessonId?: string | null;
}

const MAX_POS = ALL_LESSONS.length - 1;
const TICKS_PER_LESSON = 5; // 5 crisp mechanical ticks per lesson (matches visual sub-ticks)
const DIAL_PX_PER_LESSON = 66; // Smooth 1:1 horizontal finger travel per lesson on curved dial

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onReplayFlow,
  onStartLesson,
  onTabRouteChange,
  onProgressReset,
  focusLessonId,
}) => {
  const t = useT();
  const {
    streak,
    xp,
    hearts,
    isPro,
    soundEnabled,
    hapticsEnabled,
    completedLessonIds,
    currentLessonId,
    activeTab,
    setActiveTab,
  } = useNeuroStore();

  const [showPaywall, setShowPaywall] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const initialFocusIndex = (() => {
    const targetId = focusLessonId || currentLessonId;
    const found = ALL_LESSONS.findIndex((l) => l.id === targetId);
    return found >= 0 ? found : INITIAL_ACTIVE_LESSON_INDEX;
  })();

  // Continuous lesson position (0.0 .. 17.0), starting cleanly at active lesson
  const activePosition = useMotionValue<number>(initialFocusIndex);

  const [headerMeta, setHeaderMeta] = useState({
    unitIndex: Math.floor(initialFocusIndex / LESSONS_PER_UNIT),
    lessonInUnit: (initialFocusIndex % LESSONS_PER_UNIT) + 1,
    centeredGlobalIndex: initialFocusIndex,
  });

  const [viewportHeight, setViewportHeight] = useState<number>(600);
  const [selectedPreview, setSelectedPreview] = useState<LessonItem | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Bidirectional sync mutex: prevents Scroll <-> Dial feedback loops & jitter
  const syncDriverRef = useRef<'scroll' | 'dial' | null>(null);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const animRafRef = useRef<number | null>(null);

  // Tick tracking refs for zero-latency real mechanical watch clicks
  const lastTickBucketRef = useRef<number>(
    Math.round(initialFocusIndex * TICKS_PER_LESSON)
  );
  const lastUnitBucketRef = useRef<number>(
    Math.floor(initialFocusIndex / LESSONS_PER_UNIT)
  );
  const lastScrollSampleRef = useRef<{ pos: number; time: number }>({
    pos: initialFocusIndex,
    time: performance.now(),
  });

  // Dial pointer drag & inertia refs
  const dragStateRef = useRef<{
    active: boolean;
    captured: boolean;
    pointerId: number;
    lastX: number;
    lastTime: number;
    velocityLessonsPerSec: number;
    movedPx: number;
  }>({
    active: false,
    captured: false,
    pointerId: -1,
    lastX: 0,
    lastTime: 0,
    velocityLessonsPerSec: 0,
    movedPx: 0,
  });

  // Keep sound & haptics engine synced with Zustand toggles
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    soundEngine.setHapticsEnabled(hapticsEnabled);
  }, [soundEnabled, hapticsEnabled]);

  // Anchor Lesson 01 cleanly near the upper area with full room for its floating START -> pill
  const topAnchorPx = Math.max(106, Math.min(126, Math.round(viewportHeight * 0.2)));
  const bottomPadPx = Math.max(380, viewportHeight - topAnchorPx + 140);

  const cancelRunningAnimation = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  /**
   * Central continuous position updater:
   * - Updates Framer Motion `activePosition` (drives SVG dial rotation at 60fps with 0 React re-renders)
   * - Fires real mechanical watch ticks & unit-latch audio cleanly across tick/unit boundaries
   * - Updates React Unit headline ONLY when the integer lesson or unit changes
   */
  const applyContinuousPosition = useCallback(
    (nextPos: number, speedLessonsPerSec: number, emitAudio = true) => {
      const clamped = Math.max(0, Math.min(MAX_POS, nextPos));
      activePosition.set(clamped);

      const tickBucket = Math.round(clamped * TICKS_PER_LESSON);
      const nearestIdx = Math.max(0, Math.min(MAX_POS, Math.round(clamped)));
      const unitIdx = Math.floor(nearestIdx / LESSONS_PER_UNIT);
      const lessonInUnit = (nearestIdx % LESSONS_PER_UNIT) + 1;

      if (emitAudio) {
        if (unitIdx !== lastUnitBucketRef.current) {
          lastUnitBucketRef.current = unitIdx;
          lastTickBucketRef.current = tickBucket;
          soundEngine.playUnitSnap();
        } else if (tickBucket !== lastTickBucketRef.current) {
          lastTickBucketRef.current = tickBucket;
          const speedNorm = Math.min(1, Math.abs(speedLessonsPerSec) / 14);
          soundEngine.playTick(speedNorm);
        }
      } else {
        lastTickBucketRef.current = tickBucket;
        lastUnitBucketRef.current = unitIdx;
      }

      setHeaderMeta((prev) => {
        if (
          prev.unitIndex === unitIdx &&
          prev.lessonInUnit === lessonInUnit &&
          prev.centeredGlobalIndex === nearestIdx
        ) {
          return prev;
        }
        return {
          unitIndex: unitIdx,
          lessonInUnit,
          centeredGlobalIndex: nearestIdx,
        };
      });
    },
    [activePosition]
  );

  // Measure viewport & center directly on Lesson 03 (Role Prompting) immediately on mount / tab return
  useLayoutEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || activeTab !== 'learn') return;

    const updateHeight = () => {
      setViewportHeight(el.clientHeight || 600);
    };
    updateHeight();

    // Position scroll cleanly onto current activePosition (Lesson 03 on first open)
    const initialPos = activePosition.get();
    syncDriverRef.current = 'dial';
    el.scrollTop = positionToTrackY(initialPos);
    applyContinuousPosition(initialPos, 0, false);
    const releaseId = requestAnimationFrame(() => {
      if (syncDriverRef.current === 'dial') syncDriverRef.current = null;
    });

    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);

    return () => {
      cancelAnimationFrame(releaseId);
      ro.disconnect();
    };
  }, [activeTab, activePosition, applyContinuousPosition]);

  // Cleanup timers & rAF on unmount
  useEffect(() => {
    return () => {
      cancelRunningAnimation();
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
      if (scrollIdleTimerRef.current !== null) window.clearTimeout(scrollIdleTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, [cancelRunningAnimation]);

  /**
   * 1. VERTICAL PATH SCROLL -> CONTINUOUSLY ROTATES CURVED DIAL
   */
  const handlePathScroll = useCallback(() => {
    if (syncDriverRef.current === 'dial') return;

    const el = scrollContainerRef.current;
    if (!el) return;

    syncDriverRef.current = 'scroll';

    if (scrollIdleTimerRef.current !== null) {
      window.clearTimeout(scrollIdleTimerRef.current);
    }
    scrollIdleTimerRef.current = window.setTimeout(() => {
      if (syncDriverRef.current === 'scroll') {
        syncDriverRef.current = null;
      }
    }, 95);

    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      if (syncDriverRef.current === 'dial') return;
      const container = scrollContainerRef.current;
      if (!container) return;

      const pos = trackYToPosition(container.scrollTop);
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastScrollSampleRef.current.time) / 1000);
      const speed = (pos - lastScrollSampleRef.current.pos) / dt;
      lastScrollSampleRef.current = { pos, time: now };

      applyContinuousPosition(pos, speed, true);
    });
  }, [applyContinuousPosition]);

  /**
   * Smooth rAF tween to a target lesson position (used for unit arrows, node taps, or post-drag soft settle)
   */
  const animateDialToPosition = useCallback(
    (targetPos: number, durationMs = 340, playSnapAtEnd = false) => {
      cancelRunningAnimation();
      const startPos = activePosition.get();
      const clampedTarget = Math.max(0, Math.min(MAX_POS, targetPos));
      if (Math.abs(clampedTarget - startPos) < 0.003) {
        syncDriverRef.current = null;
        return;
      }

      syncDriverRef.current = 'dial';
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        // Smooth cubic ease-out
        const eased = 1 - Math.pow(1 - t, 3);
        const curPos = startPos + (clampedTarget - startPos) * eased;
        const approxSpeed =
          ((clampedTarget - startPos) * 3 * Math.pow(1 - t, 2)) / (durationMs / 1000);

        const el = scrollContainerRef.current;
        if (el) {
          el.scrollTop = positionToTrackY(curPos);
        }
        applyContinuousPosition(curPos, approxSpeed, true);

        if (t < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          if (playSnapAtEnd) soundEngine.playUnitSnap();
          // Release mutex on next frame so final programmatic scroll event is ignored cleanly
          requestAnimationFrame(() => {
            if (!dragStateRef.current.active && animRafRef.current === null) {
              syncDriverRef.current = null;
            }
          });
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [activePosition, applyContinuousPosition, cancelRunningAnimation]
  );

  /**
   * 2. HORIZONTAL DIAL TOUCH DRAG -> CONTINUOUSLY SCROLLS VERTICAL PATH WITH LIGHT INERTIA + SOFT SETTLE
   */
  const handleDialPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      soundEngine.unlock();
      cancelRunningAnimation();
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }

      // Defer pointer capture until a real drag begins so clicks on wing unit labels still fire
      dragStateRef.current = {
        active: true,
        captured: false,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastTime: performance.now(),
        velocityLessonsPerSec: 0,
        movedPx: 0,
      };
    },
    [cancelRunningAnimation]
  );

  const handleDialPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const now = performance.now();
      const dx = e.clientX - drag.lastX;
      if (dx === 0) return;

      if (!drag.captured) {
        const dist = Math.abs(dx);
        if (dist < 6) return;
        drag.movedPx = dist;
        drag.captured = true;
        syncDriverRef.current = 'dial';
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      } else {
        drag.movedPx += Math.abs(dx);
      }

      const dt = Math.max(0.006, (now - drag.lastTime) / 1000);
      // Dragging top dial LEFT advances lessons forward (scrolls path DOWN)
      const posDelta = -dx / DIAL_PX_PER_LESSON;
      const instantVel = posDelta / dt;

      // Exponential smoothing on release velocity for buttery inertia
      drag.velocityLessonsPerSec = drag.velocityLessonsPerSec * 0.55 + instantVel * 0.45;
      drag.lastX = e.clientX;
      drag.lastTime = now;

      const nextPos = Math.max(0, Math.min(MAX_POS, activePosition.get() + posDelta));
      const el = scrollContainerRef.current;
      if (el) {
        el.scrollTop = positionToTrackY(nextPos);
      }
      applyContinuousPosition(nextPos, drag.velocityLessonsPerSec, true);
    },
    [activePosition, applyContinuousPosition]
  );

  const finishDialDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      drag.active = false;
      const wasCaptured = drag.captured;
      drag.captured = false;
      if (wasCaptured) {
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
      }

      if (drag.movedPx < 6) return;

      // If pointer paused before release, damp velocity cleanly
      const pauseMs = performance.now() - drag.lastTime;
      let velocity = pauseMs > 75 ? 0 : Math.max(-18, Math.min(18, drag.velocityLessonsPerSec));

      cancelRunningAnimation();
      let prevTime = performance.now();

      const coast = (now: number) => {
        const dt = Math.min(0.04, Math.max(0.004, (now - prevTime) / 1000));
        prevTime = now;

        const curPos = activePosition.get();
        const nextPos = curPos + velocity * dt;

        // Boundary stop
        if (nextPos <= 0 || nextPos >= MAX_POS) {
          const clamped = nextPos <= 0 ? 0 : MAX_POS;
          const el = scrollContainerRef.current;
          if (el) el.scrollTop = positionToTrackY(clamped);
          applyContinuousPosition(clamped, 0, true);
          animRafRef.current = null;
          requestAnimationFrame(() => {
            if (!dragStateRef.current.active) syncDriverRef.current = null;
          });
          return;
        }

        // Light natural mechanical inertia decay
        velocity *= Math.pow(0.91, dt * 60);

        const el = scrollContainerRef.current;
        if (el) el.scrollTop = positionToTrackY(nextPos);
        applyContinuousPosition(nextPos, velocity, true);

        if (Math.abs(velocity) > 0.45) {
          animRafRef.current = requestAnimationFrame(coast);
        } else {
          // Gentle soft settle toward nearest lesson detent ONLY after finger release & coast slow-down
          const nearest = Math.round(nextPos);
          if (Math.abs(nearest - nextPos) > 0.02) {
            animateDialToPosition(nearest, 220, false);
          } else {
            animRafRef.current = null;
            requestAnimationFrame(() => {
              if (!dragStateRef.current.active) syncDriverRef.current = null;
            });
          }
        }
      };

      if (Math.abs(velocity) > 0.5) {
        animRafRef.current = requestAnimationFrame(coast);
      } else {
        const curPos = activePosition.get();
        const nearest = Math.round(curPos);
        if (Math.abs(nearest - curPos) > 0.03) {
          animateDialToPosition(nearest, 210, false);
        } else {
          requestAnimationFrame(() => {
            if (!dragStateRef.current.active) syncDriverRef.current = null;
          });
        }
      }
    },
    [activePosition, animateDialToPosition, applyContinuousPosition, cancelRunningAnimation]
  );

  const handleJumpToUnit = useCallback(
    (unitIndex: number) => {
      soundEngine.unlock();
      const clampedUnit = Math.max(0, Math.min(UNITS.length - 1, unitIndex));
      const targetLessonIndex = clampedUnit * LESSONS_PER_UNIT;
      animateDialToPosition(targetLessonIndex, 420, true);
    },
    [animateDialToPosition]
  );

  const handleSelectLesson = useCallback(
    (lesson: LessonItem) => {
      soundEngine.unlock();
      const isCurrent = lesson.id === currentLessonId;
      const isCompleted = completedLessonIds.includes(lesson.id);

      // Tapping active node or START -> launches interactive lesson immediately
      if (isCurrent) {
        soundEngine.playUnitSnap();
        onStartLesson(lesson.id);
        return;
      }

      soundEngine.playTick(0.6);
      animateDialToPosition(lesson.globalIndex, 320, false);
      setSelectedPreview(lesson);
      if (isCompleted) {
        // Keep preview open with instant "Practice Again" CTA
        return;
      }
    },
    [animateDialToPosition, completedLessonIds, currentLessonId, onStartLesson]
  );

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="neuro-canvas relative flex h-full w-full flex-col overflow-hidden"
    >
      {/* TOP BAR: Exact bubbly Neuro logo + Streak (12), XP (1,450), Hearts (5) */}
      <header
        className="relative z-40 flex items-center justify-between px-4 pb-1.5"
        style={{
          paddingTop: 'calc(var(--safe-top) + 10px)',
        }}
      >
        <NeuroLogo size="sm" />

        <div className="flex items-center gap-1.5">
          {/* Streak Pill */}
          <div className="neuro-frosted flex h-[31px] items-center gap-1 rounded-full border border-white/90 px-2.5 shadow-[0_4px_12px_rgba(30,42,120,0.08)]">
            <Flame className="h-[14px] w-[14px] fill-[#F58220] text-[#E66510]" />
            <span className="font-sans-num text-[12.5px] font-extrabold text-[#1E2440]">
              {streak}
            </span>
          </div>

          {/* XP Pill */}
          <div className="neuro-frosted flex h-[31px] items-center gap-1 rounded-full border border-white/90 px-2.5 shadow-[0_4px_12px_rgba(30,42,120,0.08)]">
            <Zap className="h-[14px] w-[14px] fill-[#F5A623] text-[#E08A08]" />
            <span className="font-sans-num text-[12.5px] font-extrabold text-[#1E2440]">
              {xp.toLocaleString()}
            </span>
          </div>

          {/* Hearts Pill (clickable -> opens Neuro Pro Paywall; shows ∞ when Pro) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playTick(0.5);
              setShowPaywall(true);
            }}
            aria-label={isPro ? 'Neuro Pro Unlimited Hearts' : 'Hearts & Neuro Pro'}
            className={`neuro-frosted flex h-[31px] cursor-pointer items-center gap-1 rounded-full border px-2.5 shadow-[0_4px_12px_rgba(30,42,120,0.08)] transition-transform active:scale-[0.92] ${
              isPro
                ? 'border-[#F5A623]/80 bg-[#FFF9EC]/95'
                : 'border-white/90'
            }`}
          >
            <Heart className="h-[13.5px] w-[13.5px] fill-[#EB4763] text-[#D83451]" />
            {isPro ? (
              <InfinityIcon className="h-[14px] w-[14px] stroke-[2.6] text-[#1E2A78]" />
            ) : (
              <span className="font-sans-num text-[12.5px] font-extrabold text-[#1E2440]">
                {hearts}
              </span>
            )}
          </button>

          {/* Settings Gear Button beside Hearts */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playTick(0.5);
              setShowSettings(true);
            }}
            aria-label={t.settingsTitle}
            title={t.settingsTitle}
            className="neuro-frosted flex h-[31px] w-[31px] cursor-pointer items-center justify-center rounded-full border border-white/90 text-[#1E2A78] shadow-[0_4px_12px_rgba(30,42,120,0.08)] transition-transform active:scale-90"
          >
            <Settings className="h-[14.5px] w-[14.5px] stroke-[2.3]" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT: Learn Tab vs Stub Tabs */}
      {activeTab === 'learn' ? (
        <div className="relative flex min-h-0 flex-1 flex-col">
          {/* Curved Mechanical Rotary Dial Header */}
          <CurvedRotaryDial
            activePosition={activePosition}
            activeUnitIndex={headerMeta.unitIndex}
            activeLessonInUnit={headerMeta.lessonInUnit}
            onPointerDown={handleDialPointerDown}
            onPointerMove={handleDialPointerMove}
            onPointerUp={finishDialDrag}
            onPointerCancel={finishDialDrag}
            onJumpToUnit={handleJumpToUnit}
          />

          {/* Vertical Scrollable Learning Path (1:1 Continuous Sync with Dial) */}
          <div className="relative min-h-0 flex-1 overflow-hidden">
            {/* Soft top fade directly under dial title so scrolling nodes tuck smoothly under header */}
            <div
              className="pointer-events-none absolute top-0 right-0 left-0 z-30 h-8"
              style={{
                background:
                  'linear-gradient(180deg, rgba(248, 245, 250, 0.96) 0%, rgba(248, 245, 250, 0) 100%)',
              }}
            />

            <div
              ref={scrollContainerRef}
              onScroll={handlePathScroll}
              onTouchStart={() => {
                soundEngine.unlock();
                cancelRunningAnimation();
                if (syncDriverRef.current === 'dial' && !dragStateRef.current.active) {
                  syncDriverRef.current = null;
                }
              }}
              className="no-scrollbar h-full w-full overflow-y-auto overscroll-none"
              style={{
                WebkitOverflowScrolling: 'touch',
                touchAction: 'pan-y',
              }}
            >
              <LearningPath
                topAnchorPx={topAnchorPx}
                bottomPadPx={bottomPadPx}
                completedLessonIds={completedLessonIds}
                currentLessonId={currentLessonId}
                centeredGlobalIndex={headerMeta.centeredGlobalIndex}
                onSelectLesson={handleSelectLesson}
              />
            </div>

            {/* Soft bottom fade behind floating dock */}
            <div
              className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 h-20"
              style={{
                background:
                  'linear-gradient(0deg, rgba(236, 230, 248, 0.92) 0%, rgba(236, 230, 248, 0) 100%)',
              }}
            />
          </div>
        </div>
      ) : activeTab === 'practice' ? (
        <PracticeTab
          onStartLesson={onStartLesson}
          onOpenPaywall={() => setShowPaywall(true)}
          onShowToast={showToast}
        />
      ) : activeTab === 'quests' ? (
        <QuestsTab onShowToast={showToast} />
      ) : (
        <ProfileTab
          onOpenPaywall={() => setShowPaywall(true)}
          onOpenEditProfile={() => setShowEditProfile(true)}
          onShowToast={showToast}
        />
      )}

      {/* Sleek Frosted Lesson Preview Card when tapping a node */}
      <AnimatePresence>
        {selectedPreview && activeTab === 'learn' && (
          <m.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="pointer-events-auto absolute right-5 left-5 z-50"
            style={{
              bottom: 'calc(var(--safe-bottom) + 84px)',
            }}
          >
            <div className="neuro-frosted relative rounded-[24px] border border-white/95 p-4 shadow-[0_18px_40px_-8px_rgba(30,42,120,0.24)]">
              <button
                type="button"
                onClick={() => setSelectedPreview(null)}
                aria-label="Close lesson preview"
                className="absolute top-3 right-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#ECE6F8] text-[#515A87] active:scale-90"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#1E2A78] px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-white uppercase">
                  Unit {UNITS[selectedPreview.unitIndex].numberLabel} · Lesson {selectedPreview.code}
                </span>
                <span className="rounded-full bg-[#FEF0D4] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#B36B00]">
                  +25 XP
                </span>
              </div>

              <h3 className="mt-2 pr-7 text-[16.5px] font-extrabold text-[#1A1F3C]">
                {selectedPreview.title}
              </h3>
              <p className="mt-0.5 text-[13px] font-medium text-[#545C85]">
                {selectedPreview.subtitle}
              </p>

              {completedLessonIds.includes(selectedPreview.id) ||
              selectedPreview.id === currentLessonId ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playUnitSnap();
                    const id = selectedPreview.id;
                    setSelectedPreview(null);
                    onStartLesson(id);
                  }}
                  className="btn-tactile-indigo mt-3 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[14px] font-bold text-white"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>
                    {completedLessonIds.includes(selectedPreview.id)
                      ? t.practiceAgain
                      : t.startLesson}
                  </span>
                </button>
              ) : (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F4F0FC] px-3 py-2 text-[12px] font-bold text-[#5A628A]">
                  <span className="flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-[#8A91B4]" />
                    {t.completeActiveToUnlock}
                  </span>
                  <Sparkles className="h-3.5 w-3.5 text-[#F5A623]" />
                </div>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* FLOATING FROSTED 4-TAB BOTTOM DOCK */}
      <BottomDock
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setSelectedPreview(null);
          setActiveTab(tab);
          onTabRouteChange?.(tab);
        }}
      />

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <m.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="pointer-events-none absolute inset-x-0 z-50 flex justify-center px-6"
            style={{ bottom: 'calc(var(--safe-bottom) + 92px)' }}
          >
            <div className="rounded-full bg-[#1E2A78] px-4 py-2 text-[12.5px] font-bold text-white shadow-[0_12px_28px_-6px_rgba(19,27,79,0.45)]">
              {toastMsg}
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Neuro Pro Monetization Paywall Modal */}
      <AnimatePresence>
        {showPaywall && (
          <ProPaywallModal
            onClose={() => setShowPaywall(false)}
            onActivated={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      {/* Top-Bar Settings Sheet */}
      <AnimatePresence>
        {showSettings && (
          <SettingsSheet
            onClose={() => setShowSettings(false)}
            onReplayIntro={onReplayFlow}
            onProgressReset={() => {
              cancelRunningAnimation();
              setSelectedPreview(null);
              syncDriverRef.current = 'dial';
              const el = scrollContainerRef.current;
              if (el) el.scrollTop = positionToTrackY(INITIAL_ACTIVE_LESSON_INDEX);
              applyContinuousPosition(INITIAL_ACTIVE_LESSON_INDEX, 0, false);
              requestAnimationFrame(() => {
                if (!dragStateRef.current.active) syncDriverRef.current = null;
              });
              onProgressReset?.();
            }}
            onShowToast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Edit Profile Full-Frame Sheet */}
      <AnimatePresence>
        {showEditProfile && (
          <EditProfileModal
            onClose={() => setShowEditProfile(false)}
            onSaved={showToast}
          />
        )}
      </AnimatePresence>
    </m.div>
  );
};
