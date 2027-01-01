import React, { useEffect, useMemo, useRef } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_LESSONS, LESSONS_PER_UNIT, UNITS } from '../data/curriculum';
import { useT } from '../data/i18n';

interface CurvedRotaryDialProps {
  activePosition: MotionValue<number>;
  activeUnitIndex: number;
  activeLessonInUnit: number;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
  onJumpToUnit: (unitIndex: number) => void;
}

/**
 * Precision 3D Mechanical Watch-Style Curved Rotary Dial
 * Designed to match & elevate Reference 2:
 * - Sculpted pearl-silver outer arch bezel wrapping cleanly over the recessed drum pocket
 * - Left & right fluted silver-ceramic side rollers with curved adjacent unit indicators (zero clipping)
 * - Recessed Deep Royal Indigo 3D cylindrical knurled drum (~48 fine fluted ribs + ambient pocket shadow)
 * - Elevated rounded-corner pearl ceramic ruler window showing 5 lesson numerals simultaneously (1 2 3 4 5)
 * - 10 fine watchmaker sub-ticks per lesson gliding seamlessly under a beveled amber-gold pointer
 */

const VB_W = 430;
const VB_H = 154;
const CX = VB_W / 2; // 215
const CY = 420; // Rich watch-bezel curvature matching Ref 2

const R_ARCH_OUTER = 412;
const R_ARCH_INNER = 400; // Top lip of recessed drum pocket
const R_DRUM_OUTER = 401;
const R_DRUM_INNER = 368; // 33px tall cylindrical indigo roller
const R_TICK_TOP = 364;
const R_TICK_FINE = 356;
const R_TICK_MID = 352.5;
const R_TICK_MAJOR = 348.5;
const R_NUMERAL = 336;
const R_WINDOW_BOTTOM = 320;

const WINDOW_HALF_DEG = 17.4; // Central window spans 34.8 deg -> cleanly frames 1, 2, 3, 4, 5!
export const DEG_PER_LESSON = 6.9; // 5 lessons = 27.6 deg, generous breathing room on both sides

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcBand(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polar(cx, cy, rOuter, startDeg);
  const p2 = polar(cx, cy, rOuter, endDeg);
  const p3 = polar(cx, cy, rInner, endDeg);
  const p4 = polar(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Curved ceramic bezel window with softly rounded bottom corners (quadratic fillets)
 * matching the machined watch-window geometry of Reference 2.
 */
function describeRoundedArcWindow(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  halfDeg: number,
  cornerDeg = 2.0,
  cornerRad = 12
) {
  const tl = polar(cx, cy, rOuter, -halfDeg);
  const tr = polar(cx, cy, rOuter, halfDeg);

  // Right side approaching bottom-right corner
  const brStart = polar(cx, cy, rInner + cornerRad, halfDeg);
  const brCorner = polar(cx, cy, rInner, halfDeg);
  const brEnd = polar(cx, cy, rInner, halfDeg - cornerDeg);

  // Bottom arc approaching bottom-left corner
  const blStart = polar(cx, cy, rInner, -halfDeg + cornerDeg);
  const blCorner = polar(cx, cy, rInner, -halfDeg);
  const blEnd = polar(cx, cy, rInner + cornerRad, -halfDeg);

  return [
    `M ${tl.x.toFixed(2)} ${tl.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${tr.x.toFixed(2)} ${tr.y.toFixed(2)}`,
    `L ${brStart.x.toFixed(2)} ${brStart.y.toFixed(2)}`,
    `Q ${brCorner.x.toFixed(2)} ${brCorner.y.toFixed(2)} ${brEnd.x.toFixed(2)} ${brEnd.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${blStart.x.toFixed(2)} ${blStart.y.toFixed(2)}`,
    `Q ${blCorner.x.toFixed(2)} ${blCorner.y.toFixed(2)} ${blEnd.x.toFixed(2)} ${blEnd.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function describeArcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const p1 = polar(cx, cy, r, startDeg);
  const p2 = polar(cx, cy, r, endDeg);
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

export const CurvedRotaryDial: React.FC<CurvedRotaryDialProps> = ({
  activePosition,
  activeUnitIndex,
  activeLessonInUnit,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onJumpToUnit,
}) => {
  const t = useT();
  const wheelGroupRef = useRef<SVGGElement | null>(null);
  const drumGroupRef = useRef<SVGGElement | null>(null);

  const DRUM_FLUTE_STEP = 0.88; // Fine 3D knurled watch-crown pitch

  const applyWheelTransforms = (pos: number) => {
    const wheelDeg = -(pos * DEG_PER_LESSON);
    const drumMod = -((((pos * DEG_PER_LESSON) % DRUM_FLUTE_STEP) + DRUM_FLUTE_STEP) % DRUM_FLUTE_STEP);
    if (wheelGroupRef.current) {
      wheelGroupRef.current.setAttribute('transform', `rotate(${wheelDeg.toFixed(3)} ${CX} ${CY})`);
    }
    if (drumGroupRef.current) {
      drumGroupRef.current.setAttribute('transform', `rotate(${drumMod.toFixed(3)} ${CX} ${CY})`);
    }
  };

  useEffect(() => {
    applyWheelTransforms(activePosition.get());
  }, [activePosition]);

  useMotionValueEvent(activePosition, 'change', applyWheelTransforms);

  const currentUnit = UNITS[activeUnitIndex] ?? UNITS[0];
  const prevUnit = activeUnitIndex > 0 ? UNITS[activeUnitIndex - 1] : null;
  const nextUnit = activeUnitIndex < UNITS.length - 1 ? UNITS[activeUnitIndex + 1] : null;

  const {
    tickElements,
    numeralElements,
    drumGrooves,
    leftWingGrooves,
    rightWingGrooves,
    leftWingTicks,
    rightWingTicks,
  } = useMemo(() => {
    const totalLessons = ALL_LESSONS.length;
    const subTicksPerLesson = 10; // Fine watchmaker tenths matching Ref 2 density!

    const ticks: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      width: number;
    }> = [];

    const minSub = -25;
    const maxSub = (totalLessons - 1) * subTicksPerLesson + 25;

    for (let s = minSub; s <= maxSub; s++) {
      const deg = (s / subTicksPerLesson) * DEG_PER_LESSON;
      const isMajor = s % subTicksPerLesson === 0;
      const isHalf = !isMajor && Math.abs(s % subTicksPerLesson) === 5;
      const lessonIdx = Math.round(s / subTicksPerLesson);
      const isUnitStart =
        isMajor && lessonIdx >= 0 && lessonIdx < totalLessons && lessonIdx % LESSONS_PER_UNIT === 0;

      const rEnd = isMajor ? R_TICK_MAJOR : isHalf ? R_TICK_MID : R_TICK_FINE;
      const p1 = polar(CX, CY, R_TICK_TOP, deg);
      const p2 = polar(CX, CY, rEnd, deg);

      ticks.push({
        key: `t-${s}`,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        stroke: isUnitStart ? '#1E2A78' : isMajor ? '#2F3A72' : isHalf ? '#767DA1' : '#A6ACC7',
        width: isUnitStart ? 2.0 : isMajor ? 1.55 : isHalf ? 1.15 : 0.8,
      });
    }

    const numerals = ALL_LESSONS.map((lesson) => {
      const deg = lesson.globalIndex * DEG_PER_LESSON;
      const p = polar(CX, CY, R_NUMERAL, deg);
      return {
        key: lesson.id,
        label: String(lesson.lessonNumber),
        deg,
        x: p.x,
        y: p.y,
        isUnitStart: lesson.lessonNumber === 1,
      };
    });

    // ~48 ultra-fine fluted ribs on central royal indigo roller drum
    const grooves: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      hx1: number;
      hy1: number;
      hx2: number;
      hy2: number;
    }> = [];
    for (let a = -20.5; a <= 20.5; a += DRUM_FLUTE_STEP) {
      const p1 = polar(CX, CY, R_DRUM_OUTER - 1, a);
      const p2 = polar(CX, CY, R_DRUM_INNER + 1, a);
      const h1 = polar(CX, CY, R_DRUM_OUTER - 1, a + 0.34);
      const h2 = polar(CX, CY, R_DRUM_INNER + 1, a + 0.34);
      grooves.push({
        key: `g-${a.toFixed(2)}`,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        hx1: h1.x,
        hy1: h1.y,
        hx2: h2.x,
        hy2: h2.y,
      });
    }

    // Matching silver-ceramic knurled flutes on left & right wings
    const lGrooves: Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> = [];
    const rGrooves: Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> = [];
    for (let a = -36; a <= -19.2; a += 1.05) {
      const p1 = polar(CX, CY, R_DRUM_OUTER - 4, a);
      const p2 = polar(CX, CY, R_DRUM_INNER + 5, a);
      lGrooves.push({ key: `lg-${a.toFixed(2)}`, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
    }
    for (let a = 19.2; a <= 36; a += 1.05) {
      const p1 = polar(CX, CY, R_DRUM_OUTER - 4, a);
      const p2 = polar(CX, CY, R_DRUM_INNER + 5, a);
      rGrooves.push({ key: `rg-${a.toFixed(2)}`, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
    }

    // Wing scale hairlines directly under the silver rollers
    const lTicks: Array<{ key: string; x1: number; y1: number; x2: number; y2: number; major: boolean }> = [];
    const rTicks: Array<{ key: string; x1: number; y1: number; x2: number; y2: number; major: boolean }> = [];
    for (let i = 0; i <= 18; i++) {
      const aL = -34.5 + i * 0.8;
      const majL = i % 5 === 0;
      const p1L = polar(CX, CY, 362, aL);
      const p2L = polar(CX, CY, majL ? 350 : 355, aL);
      lTicks.push({ key: `lt-${i}`, x1: p1L.x, y1: p1L.y, x2: p2L.x, y2: p2L.y, major: majL });

      const aR = 20.0 + i * 0.8;
      const majR = i % 5 === 0;
      const p1R = polar(CX, CY, 362, aR);
      const p2R = polar(CX, CY, majR ? 350 : 355, aR);
      rTicks.push({ key: `rt-${i}`, x1: p1R.x, y1: p1R.y, x2: p2R.x, y2: p2R.y, major: majR });
    }

    return {
      tickElements: ticks,
      numeralElements: numerals,
      drumGrooves: grooves,
      leftWingGrooves: lGrooves,
      rightWingGrooves: rGrooves,
      leftWingTicks: lTicks,
      rightWingTicks: rTicks,
    };
  }, []);

  // Precomputed precision SVG bezel geometries
  const outerArchRim = useMemo(
    () => describeArcBand(CX, CY, R_ARCH_OUTER, R_ARCH_INNER, -38, 38),
    []
  );
  const outerBezelBody = useMemo(
    () => describeArcBand(CX, CY, R_ARCH_OUTER, R_DRUM_INNER + 2, -38, 38),
    []
  );
  const leftSilverRoller = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_OUTER - 3, R_DRUM_INNER + 4, -37, -18.8),
    []
  );
  const rightSilverRoller = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_OUTER - 3, R_DRUM_INNER + 4, 18.8, 37),
    []
  );
  const centralWindowOuter = useMemo(
    () => describeRoundedArcWindow(CX, CY, R_DRUM_OUTER, R_WINDOW_BOTTOM, WINDOW_HALF_DEG, 2.2, 13),
    []
  );
  const centralWindowInner = useMemo(
    () =>
      describeRoundedArcWindow(CX, CY, R_DRUM_OUTER - 1, R_WINDOW_BOTTOM + 2.2, WINDOW_HALF_DEG - 0.35, 2.0, 11),
    []
  );
  const centralDrumBand = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_OUTER, R_DRUM_INNER, -(WINDOW_HALF_DEG + 0.2), WINDOW_HALF_DEG + 0.2),
    []
  );
  const centralRulerBand = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_INNER + 1, R_WINDOW_BOTTOM, -(WINDOW_HALF_DEG + 0.2), WINDOW_HALF_DEG + 0.2),
    []
  );
  const drumLipShadow = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_INNER + 1, R_DRUM_INNER - 9, -(WINDOW_HALF_DEG + 0.2), WINDOW_HALF_DEG + 0.2),
    []
  );
  const leftWingTextPath = useMemo(() => describeArcPath(CX, CY, 336, -37.2, -18.2), []);
  const rightWingTextPath = useMemo(() => describeArcPath(CX, CY, 336, 18.2, 37.2), []);

  return (
    <div className="relative z-30 w-full select-none">
      {/* Interactive Rotary Dial Touch Zone (`touch-action: none` for smooth horizontal drag) */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{ touchAction: 'none' }}
        className="relative w-full cursor-grab active:cursor-grabbing"
        role="slider"
        aria-label="Lesson rotary dial"
        aria-valuemin={1}
        aria-valuemax={ALL_LESSONS.length}
        aria-valuenow={activeUnitIndex * LESSONS_PER_UNIT + activeLessonInUnit}
      >
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="block h-auto w-full overflow-visible"
          preserveAspectRatio="xMidYMin meet"
        >
          <defs>
            {/* Outer sculpted ceramic pearl arch housing */}
            <linearGradient id="archRimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E5E3EE" />
              <stop offset="45%" stopColor="#F8F7FC" />
              <stop offset="100%" stopColor="#D2CFDF" />
            </linearGradient>

            <linearGradient id="archBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ECEAF4" />
              <stop offset="55%" stopColor="#F7F6FB" />
              <stop offset="100%" stopColor="#E1DEEC" />
            </linearGradient>

            {/* Silver side knurled roller shading */}
            <linearGradient id="silverRollerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C8C5D6" />
              <stop offset="30%" stopColor="#F1F0F7" />
              <stop offset="72%" stopColor="#E1DFEC" />
              <stop offset="100%" stopColor="#B8B5C8" />
            </linearGradient>

            {/* Deep Royal Indigo 3D cylindrical knurled drum (curved horizontal falloff) */}
            <linearGradient id="indigoDrumHoriz" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0D143D" />
              <stop offset="11%" stopColor="#1B2870" />
              <stop offset="32%" stopColor="#2B3D9D" />
              <stop offset="50%" stopColor="#3C50BD" />
              <stop offset="68%" stopColor="#2B3D9D" />
              <stop offset="89%" stopColor="#1B2870" />
              <stop offset="100%" stopColor="#0D143D" />
            </linearGradient>

            {/* Vertical cylindrical convexity sheen on the indigo roller */}
            <linearGradient id="indigoDrumVert" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(7, 11, 36, 0.52)" />
              <stop offset="26%" stopColor="rgba(190, 204, 255, 0.22)" />
              <stop offset="54%" stopColor="rgba(255, 255, 255, 0.04)" />
              <stop offset="100%" stopColor="rgba(8, 12, 38, 0.58)" />
            </linearGradient>

            {/* Recessed pocket ambient shadow on left & right inside central window */}
            <linearGradient id="windowEdgeFade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(232, 229, 243, 0.92)" />
              <stop offset="12%" stopColor="rgba(255, 255, 255, 0)" />
              <stop offset="88%" stopColor="rgba(255, 255, 255, 0)" />
              <stop offset="100%" stopColor="rgba(232, 229, 243, 0.92)" />
            </linearGradient>

            {/* Ceramic pearl ruler face */}
            <linearGradient id="rulerCeramicGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E6E4F0" />
              <stop offset="18%" stopColor="#FBFBFE" />
              <stop offset="80%" stopColor="#F5F4FA" />
              <stop offset="100%" stopColor="#E2DFEE" />
            </linearGradient>

            {/* Cast shadow directly beneath the indigo roller lip */}
            <linearGradient id="rollerLipShadowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(19, 27, 79, 0.22)" />
              <stop offset="100%" stopColor="rgba(19, 27, 79, 0)" />
            </linearGradient>

            {/* Machined amber-gold indicator pointer */}
            <linearGradient id="goldPointerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE18C" />
              <stop offset="45%" stopColor="#F5A623" />
              <stop offset="100%" stopColor="#C47807" />
            </linearGradient>

            {/* Elevated soft ambient shadow under the central ceramic dial window */}
            <filter id="elevatedWindowShadow" x="-18%" y="-15%" width="136%" height="165%">
              <feDropShadow dx="0" dy="7" stdDeviation="6.5" floodColor="#1E2A78" floodOpacity="0.16" />
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#1E2A78" floodOpacity="0.08" />
            </filter>

            <filter id="pointerShadow" x="-40%" y="-25%" width="180%" height="180%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#131B4F" floodOpacity="0.34" />
            </filter>

            <clipPath id="centralInnerClip">
              <path d={centralWindowInner} />
            </clipPath>

            <clipPath id="centralDrumClip">
              <path d={centralDrumBand} />
            </clipPath>

            <clipPath id="leftWingRollerClip">
              <path d={leftSilverRoller} />
            </clipPath>

            <clipPath id="rightWingRollerClip">
              <path d={rightSilverRoller} />
            </clipPath>

            <path id="leftWingUnitArc" d={leftWingTextPath} />
            <path id="rightWingUnitArc" d={rightWingTextPath} />
          </defs>

          {/* 1. Outer Bezel Housing Body & Sculpted Arch Rim */}
          <path
            d={outerBezelBody}
            fill="url(#archBodyGrad)"
            stroke="rgba(180, 176, 206, 0.55)"
            strokeWidth="1"
          />

          {/* 2. Left & Right Silver Fluted Side Rollers (matching Ref 2) */}
          <g clipPath="url(#leftWingRollerClip)">
            <path d={leftSilverRoller} fill="url(#silverRollerGrad)" />
            {leftWingGrooves.map((g) => (
              <line
                key={g.key}
                x1={g.x1}
                y1={g.y1}
                x2={g.x2}
                y2={g.y2}
                stroke="rgba(128, 126, 152, 0.36)"
                strokeWidth="1.2"
              />
            ))}
          </g>
          <path
            d={leftSilverRoller}
            fill="none"
            stroke="rgba(154, 150, 180, 0.45)"
            strokeWidth="0.9"
          />

          <g clipPath="url(#rightWingRollerClip)">
            <path d={rightSilverRoller} fill="url(#silverRollerGrad)" />
            {rightWingGrooves.map((g) => (
              <line
                key={g.key}
                x1={g.x1}
                y1={g.y1}
                x2={g.x2}
                y2={g.y2}
                stroke="rgba(128, 126, 152, 0.36)"
                strokeWidth="1.2"
              />
            ))}
          </g>
          <path
            d={rightSilverRoller}
            fill="none"
            stroke="rgba(154, 150, 180, 0.45)"
            strokeWidth="0.9"
          />

          {/* 3. Wing Precision Ticks Below Side Rollers */}
          <g opacity="0.62">
            {leftWingTicks.map((t) => (
              <line
                key={t.key}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke="#858BA8"
                strokeWidth={t.major ? 1.3 : 0.85}
                strokeLinecap="round"
              />
            ))}
            {rightWingTicks.map((t) => (
              <line
                key={t.key}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke="#858BA8"
                strokeWidth={t.major ? 1.3 : 0.85}
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* 4. Adjacent Unit Curved Wing Labels (fit comfortably inside viewport, clickable) */}
          {prevUnit && (
            <text
              onClick={(e) => {
                e.stopPropagation();
                onJumpToUnit(prevUnit.unitIndex);
              }}
              className="cursor-pointer fill-[#7B81A3] text-[9px] font-bold tracking-[0.03em]"
            >
              <textPath href="#leftWingUnitArc" startOffset="50%" textAnchor="middle">
                ← {prevUnit.shortWingLabel}
              </textPath>
            </text>
          )}

          {nextUnit && (
            <text
              onClick={(e) => {
                e.stopPropagation();
                onJumpToUnit(nextUnit.unitIndex);
              }}
              className="cursor-pointer fill-[#7B81A3] text-[9px] font-bold tracking-[0.03em]"
            >
              <textPath href="#rightWingUnitArc" startOffset="50%" textAnchor="middle">
                {nextUnit.shortWingLabel} →
              </textPath>
            </text>
          )}

          {/* 5. Central Elevated Rounded-Corner Ceramic Window Shell */}
          <g filter="url(#elevatedWindowShadow)">
            <path
              d={centralWindowOuter}
              fill="#F7F6FC"
              stroke="rgba(255, 255, 255, 0.96)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>

          {/* 6. Central Window Interior (Rotating Ruler + Recessed Indigo Knurled Roller) */}
          <g clipPath="url(#centralInnerClip)">
            {/* Curved Ceramic White Ruler Face */}
            <path d={centralRulerBand} fill="url(#rulerCeramicGrad)" />

            {/* Continuously Rotating Watchmaker Ticks & Lesson Numerals */}
            <g
              ref={wheelGroupRef}
              transform={`rotate(${(-(activePosition.get() * DEG_PER_LESSON)).toFixed(3)} ${CX} ${CY})`}
            >
              {tickElements.map((t) => (
                <line
                  key={t.key}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={t.stroke}
                  strokeWidth={t.width}
                  strokeLinecap="round"
                />
              ))}

              {numeralElements.map((n) => (
                <text
                  key={n.key}
                  x={n.x}
                  y={n.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${n.deg}, ${n.x}, ${n.y})`}
                  className="font-sans-num select-none"
                  fill={n.isUnitStart ? '#1E2A78' : '#2E3663'}
                  fontSize="13"
                  fontWeight={n.isUnitStart ? '800' : '700'}
                >
                  {n.label}
                </text>
              ))}
            </g>

            {/* Soft edge fade on left/right of ruler window */}
            <path d={centralRulerBand} fill="url(#windowEdgeFade)" />

            {/* Subtle cast shadow from the indigo drum onto the ceramic ruler */}
            <path d={drumLipShadow} fill="url(#rollerLipShadowGrad)" />

            {/* Recessed Deep Royal Indigo Cylindrical Knurled Drum */}
            <g clipPath="url(#centralDrumClip)">
              <path d={centralDrumBand} fill="url(#indigoDrumHoriz)" />
              <g ref={drumGroupRef}>
                {drumGrooves.map((g) => (
                  <g key={g.key}>
                    <line
                      x1={g.x1}
                      y1={g.y1}
                      x2={g.x2}
                      y2={g.y2}
                      stroke="rgba(9, 14, 46, 0.62)"
                      strokeWidth="1.5"
                    />
                    <line
                      x1={g.hx1}
                      y1={g.hy1}
                      x2={g.hx2}
                      y2={g.hy2}
                      stroke="rgba(168, 184, 255, 0.24)"
                      strokeWidth="0.75"
                    />
                  </g>
                ))}
              </g>
              {/* Cylindrical top/bottom specular & pocket shadow */}
              <path d={centralDrumBand} fill="url(#indigoDrumVert)" />
            </g>

            {/* Crisp ceramic inner bezel outline */}
            <path
              d={centralWindowInner}
              fill="none"
              stroke="rgba(180, 174, 214, 0.52)"
              strokeWidth="1.1"
            />
          </g>

          {/* 7. Continuous Sculpted Top Pearl Arch Rim wrapping OVER the drum pocket (key Ref 2 realism!) */}
          <path
            d={outerArchRim}
            fill="url(#archRimGrad)"
            stroke="rgba(255, 255, 255, 0.85)"
            strokeWidth="0.9"
          />
          <path
            d={describeArcPath(CX, CY, R_ARCH_INNER, -36, 36)}
            fill="none"
            stroke="rgba(148, 144, 176, 0.5)"
            strokeWidth="1.1"
          />

          {/* 8. Fixed Center Precision Beveled Amber-Gold Mechanical Needle */}
          <g transform={`translate(${CX}, 47)`} filter="url(#pointerShadow)">
            <path
              d="M -5.4 0 L 5.4 0 L 4.8 11.2 L 0 17.5 L -4.8 11.2 Z"
              fill="url(#goldPointerGrad)"
              stroke="#A96505"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            {/* Crisp metallic center ridge highlight */}
            <line
              x1="0"
              y1="1.8"
              x2="0"
              y2="13.5"
              stroke="rgba(255, 252, 232, 0.72)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Unit Header Row with Left / Right Arrow Buttons matching Reference 2 */}
      <div className="-mt-4 flex items-center justify-between px-6 pb-2">
        <button
          type="button"
          onClick={() => prevUnit && onJumpToUnit(prevUnit.unitIndex)}
          disabled={!prevUnit}
          aria-label="Previous unit"
          className={`neuro-frosted flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D9D2F2] text-[#515A87] shadow-[0_4px_12px_rgba(30,42,120,0.09)] transition-all active:scale-[0.92] ${
            !prevUnit ? 'cursor-default opacity-35' : 'hover:border-[#1E2A78]/35'
          }`}
        >
          <ChevronLeft className="h-[18px] w-[18px] stroke-[2.4]" />
        </button>

        <div className="min-w-0 flex-1 px-2 text-center">
          <h1 className="font-display text-[30px] leading-[1.02] font-extrabold tracking-[0.015em] text-[#1E2A78]">
            {currentUnit.fullHeader}
          </h1>
          <p className="font-sans-num mt-0.5 truncate text-[12.5px] font-semibold text-[#5E658C]">
            {currentUnit.subtitle} · {t.lessonOf(activeLessonInUnit, LESSONS_PER_UNIT)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => nextUnit && onJumpToUnit(nextUnit.unitIndex)}
          disabled={!nextUnit}
          aria-label="Next unit"
          className={`neuro-frosted flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D9D2F2] text-[#515A87] shadow-[0_4px_12px_rgba(30,42,120,0.09)] transition-all active:scale-[0.92] ${
            !nextUnit ? 'cursor-default opacity-35' : 'hover:border-[#1E2A78]/35'
          }`}
        >
          <ChevronRight className="h-[18px] w-[18px] stroke-[2.4]" />
        </button>
      </div>
    </div>
  );
};
