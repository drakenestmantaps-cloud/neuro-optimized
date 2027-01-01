import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { m, useMotionValue, useMotionValueEvent, useSpring } from 'framer-motion';
import { soundEngine } from '../utils/soundEngine';

interface DailyTargetDialProps {
  value: number; // 5 .. 30 minutes
  onChange: (minutes: number) => void;
}

const MIN_MINUTES = 5;
const MAX_MINUTES = 60;
const DEG_PER_MIN = 3.2; // 5 minutes = 16 deg -> shows 5, 10, 15, 20 cleanly matching Ref 2!
const PX_PER_MIN = 15; // Smooth tactile horizontal drag sensitivity
const DRUM_FLUTE_STEP = 0.92;

// Full-width precision mechanical arc geometry
const VB_W = 430;
const VB_H = 186;
const CX = VB_W / 2; // 215
const CY = 446;

const R_ARCH_OUTER = 434;
const R_ARCH_INNER = 423;
const R_DRUM_OUTER = 424;
const R_DRUM_INNER = 388;
const R_RULER_OUTER = 389;
const R_TICK_TOP = 385;
const R_TICK_FINE = 376;
const R_TICK_MED = 371.5;
const R_TICK_MAJOR = 365;
const R_NUMERAL = 351;
const R_RULER_BOTTOM = 330;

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

function describeArcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const p1 = polar(cx, cy, r, startDeg);
  const p2 = polar(cx, cy, r, endDeg);
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

export const DailyTargetDial: React.FC<DailyTargetDialProps> = ({ value, onChange }) => {
  const initialMin = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, value || 10));
  const activeMinutes = useMotionValue<number>(initialMin);

  // Playful subtle dragon lean & bounce synced to wheel velocity
  const rawDragonTilt = useMotionValue(0);
  const dragonTilt = useSpring(rawDragonTilt, { stiffness: 260, damping: 20 });

  const wheelGroupRef = useRef<SVGGElement | null>(null);
  const drumGroupRef = useRef<SVGGElement | null>(null);
  const animRafRef = useRef<number | null>(null);

  const lastTickIntRef = useRef<number>(Math.round(initialMin));
  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    pointerId: number;
    lastX: number;
    lastTime: number;
    velocityMinPerSec: number;
    movedPx: number;
  }>({
    active: false,
    captured: false,
    pointerId: -1,
    lastX: 0,
    lastTime: 0,
    velocityMinPerSec: 0,
    movedPx: 0,
  });

  const applySvgTransforms = useCallback((mins: number) => {
    const wheelDeg = -(mins * DEG_PER_MIN);
    const drumMod = -((((mins * DEG_PER_MIN) % DRUM_FLUTE_STEP) + DRUM_FLUTE_STEP) % DRUM_FLUTE_STEP);
    if (wheelGroupRef.current) {
      wheelGroupRef.current.setAttribute('transform', `rotate(${wheelDeg.toFixed(3)} ${CX} ${CY})`);
    }
    if (drumGroupRef.current) {
      drumGroupRef.current.setAttribute('transform', `rotate(${drumMod.toFixed(3)} ${CX} ${CY})`);
    }
  }, []);

  useEffect(() => {
    applySvgTransforms(activeMinutes.get());
  }, [activeMinutes, applySvgTransforms]);

  useMotionValueEvent(activeMinutes, 'change', applySvgTransforms);

  useEffect(() => {
    return () => {
      if (animRafRef.current !== null) cancelAnimationFrame(animRafRef.current);
    };
  }, []);

  const cancelAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  const setContinuousMinutes = useCallback(
    (nextMins: number, speedMinPerSec: number, emitAudio = true) => {
      const clamped = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, nextMins));
      activeMinutes.set(clamped);

      const rounded = Math.round(clamped);
      if (rounded !== lastTickIntRef.current) {
        lastTickIntRef.current = rounded;
        if (emitAudio) {
          if (rounded % 5 === 0) {
            soundEngine.playUnitSnap();
          } else {
            const speedNorm = Math.min(1, Math.abs(speedMinPerSec) / 26);
            soundEngine.playTick(speedNorm);
          }
        }
        onChange(rounded);
      }
    },
    [activeMinutes, onChange]
  );

  const animateToMinutes = useCallback(
    (targetMins: number, durationMs = 260) => {
      cancelAnim();
      const start = activeMinutes.get();
      const target = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(targetMins)));
      if (Math.abs(target - start) < 0.01) {
        rawDragonTilt.set(0);
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = start + (target - start) * eased;
        const speed = ((target - start) * 3 * Math.pow(1 - t, 2)) / (durationMs / 1000);

        setContinuousMinutes(cur, speed, true);
        rawDragonTilt.set(Math.max(-5, Math.min(5, -speed * 0.25)));

        if (t < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          rawDragonTilt.set(0);
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [activeMinutes, cancelAnim, rawDragonTilt, setContinuousMinutes]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      soundEngine.unlock();
      cancelAnim();

      // Defer pointer capture until a real drag starts so tapping minute numerals still clicks
      dragRef.current = {
        active: true,
        captured: false,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastTime: performance.now(),
        velocityMinPerSec: 0,
        movedPx: 0,
      };
    },
    [cancelAnim]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;

      const now = performance.now();
      const dx = e.clientX - d.lastX;
      if (dx === 0) return;

      if (!d.captured) {
        const dist = Math.abs(dx);
        if (dist < 6) return;
        d.movedPx = dist;
        d.captured = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      } else {
        d.movedPx += Math.abs(dx);
      }

      const dt = Math.max(0.006, (now - d.lastTime) / 1000);
      // Dragging wheel LEFT rotates higher minutes into center (10 -> 15 -> 20)
      const deltaMin = -dx / PX_PER_MIN;
      const instantVel = deltaMin / dt;

      d.velocityMinPerSec = d.velocityMinPerSec * 0.52 + instantVel * 0.48;
      d.lastX = e.clientX;
      d.lastTime = now;

      const next = activeMinutes.get() + deltaMin;
      setContinuousMinutes(next, d.velocityMinPerSec, true);
      rawDragonTilt.set(Math.max(-6, Math.min(6, -d.velocityMinPerSec * 0.22)));
    },
    [activeMinutes, rawDragonTilt, setContinuousMinutes]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;

      d.active = false;
      const wasCaptured = d.captured;
      d.captured = false;
      if (wasCaptured) {
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
      }

      if (d.movedPx < 6) return;

      const pauseMs = performance.now() - d.lastTime;
      let vel = pauseMs > 70 ? 0 : Math.max(-42, Math.min(42, d.velocityMinPerSec));

      cancelAnim();
      let prevTime = performance.now();

      const coast = (now: number) => {
        const dt = Math.min(0.04, Math.max(0.004, (now - prevTime) / 1000));
        prevTime = now;

        const cur = activeMinutes.get();
        const next = cur + vel * dt;

        if (next <= MIN_MINUTES || next >= MAX_MINUTES) {
          const edge = next <= MIN_MINUTES ? MIN_MINUTES : MAX_MINUTES;
          setContinuousMinutes(edge, 0, true);
          rawDragonTilt.set(0);
          animRafRef.current = null;
          return;
        }

        vel *= Math.pow(0.91, dt * 60);
        setContinuousMinutes(next, vel, true);
        rawDragonTilt.set(Math.max(-5, Math.min(5, -vel * 0.2)));

        if (Math.abs(vel) > 1.2) {
          animRafRef.current = requestAnimationFrame(coast);
        } else {
          // Gentle magnetic detent settle onto nearest minute
          animateToMinutes(Math.round(next), 190);
        }
      };

      if (Math.abs(vel) > 1.4) {
        animRafRef.current = requestAnimationFrame(coast);
      } else {
        animateToMinutes(Math.round(activeMinutes.get()), 180);
      }
    },
    [activeMinutes, animateToMinutes, cancelAnim, rawDragonTilt, setContinuousMinutes]
  );

  // Precompute precision full-width time ticks (0..38 mins for lead-in/out aesthetics) & fluted grooves
  const { ticks, numerals, drumGrooves, leftWingGrooves, rightWingGrooves } = useMemo(() => {
    const tickList: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      width: number;
    }> = [];

    // 2 fine sub-ticks per minute (every 0.5 min) from -8 to +72 so edges are always richly populated
    for (let half = -16; half <= 144; half++) {
      const m = half / 2;
      const deg = m * DEG_PER_MIN;
      const isFive = half % 10 === 0;
      const isWhole = half % 2 === 0;
      const inRange = m >= MIN_MINUTES && m <= MAX_MINUTES;

      const rEnd = isFive ? R_TICK_MAJOR : isWhole ? R_TICK_MED : R_TICK_FINE;
      const p1 = polar(CX, CY, R_TICK_TOP, deg);
      const p2 = polar(CX, CY, rEnd, deg);

      tickList.push({
        key: `mt-${half}`,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        stroke: !inRange
          ? '#C4C8DF'
          : isFive
            ? '#1E2A78'
            : isWhole
              ? '#6A729C'
              : '#A5ABC7',
        width: isFive ? 2.1 : isWhole ? 1.25 : 0.85,
      });
    }

    const numList = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((m) => {
      const deg = m * DEG_PER_MIN;
      const p = polar(CX, CY, R_NUMERAL, deg);
      return {
        value: m,
        deg,
        x: p.x,
        y: p.y,
      };
    });

    // ~48 ultra-crisp 3D fluted ribs on central royal indigo roller
    const dGrooves: Array<{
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
    for (let a = -23; a <= 23; a += DRUM_FLUTE_STEP) {
      const p1 = polar(CX, CY, R_DRUM_OUTER - 1, a);
      const p2 = polar(CX, CY, R_DRUM_INNER + 1, a);
      const h1 = polar(CX, CY, R_DRUM_OUTER - 1, a + 0.35);
      const h2 = polar(CX, CY, R_DRUM_INNER + 1, a + 0.35);
      dGrooves.push({
        key: `dg-${a.toFixed(2)}`,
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

    // Matching sculpted silver-pearl knurled wing rollers on left & right
    const lGrooves: Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> = [];
    const rGrooves: Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> = [];
    for (let a = -38; a <= -21.2; a += 1.05) {
      const p1 = polar(CX, CY, R_DRUM_OUTER - 3, a);
      const p2 = polar(CX, CY, R_DRUM_INNER + 3, a);
      lGrooves.push({ key: `lw-${a.toFixed(2)}`, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
    }
    for (let a = 21.2; a <= 38; a += 1.05) {
      const p1 = polar(CX, CY, R_DRUM_OUTER - 3, a);
      const p2 = polar(CX, CY, R_DRUM_INNER + 3, a);
      rGrooves.push({ key: `rw-${a.toFixed(2)}`, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
    }

    return {
      ticks: tickList,
      numerals: numList,
      drumGrooves: dGrooves,
      leftWingGrooves: lGrooves,
      rightWingGrooves: rGrooves,
    };
  }, []);

  const outerArchRim = useMemo(
    () => describeArcBand(CX, CY, R_ARCH_OUTER, R_ARCH_INNER, -40, 40),
    []
  );
  const fullRulerBand = useMemo(
    () => describeArcBand(CX, CY, R_RULER_OUTER, R_RULER_BOTTOM, -40, 40),
    []
  );
  const centralDrumBand = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_OUTER, R_DRUM_INNER, -20.2, 20.2),
    []
  );
  const leftSilverRoller = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_OUTER - 2, R_DRUM_INNER + 2, -40, -21.2),
    []
  );
  const rightSilverRoller = useMemo(
    () => describeArcBand(CX, CY, R_DRUM_OUTER - 2, R_DRUM_INNER + 2, 21.2, 40),
    []
  );
  const rollerCastShadow = useMemo(
    () => describeArcBand(CX, CY, R_RULER_OUTER, R_RULER_OUTER - 10, -40, 40),
    []
  );

  return (
    <div className="relative flex w-full flex-col items-center select-none">
      {/* Cheering 3D Baby Dragon Perched Right on Top of the Curved Dial */}
      <div className="pointer-events-none relative z-20 -mb-[26px] flex flex-col items-center">
        <m.img
          src="/assets/mascot/mascot-cheer.webp"
          alt="Neuro baby dragon standing on the daily target dial"
          style={{ rotate: dragonTilt }}
          animate={{ y: [0, -3.5, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="h-auto w-[178px] object-contain drop-shadow-[0_12px_18px_rgba(30,42,120,0.16)]"
          draggable={false}
        />
        {/* Subtle foot contact shadow sitting directly on top of the pearl bezel arc */}
        <div
          className="-mt-3 h-3 w-28 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(30, 42, 120, 0.22) 0%, rgba(30, 42, 120, 0) 74%)',
          }}
        />
      </div>

      {/* Interactive Mechanical Rotary Time Dial Zone (`touch-action: none`) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{ touchAction: 'none' }}
        className="relative z-10 w-full cursor-grab active:cursor-grabbing"
        role="slider"
        aria-label="Daily learning target minutes"
        aria-valuemin={MIN_MINUTES}
        aria-valuemax={MAX_MINUTES}
        aria-valuenow={value}
      >
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="block h-auto w-full overflow-visible"
          preserveAspectRatio="xMidYMin meet"
        >
          <defs>
            <linearGradient id="tdArchRimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ECEAF5" />
              <stop offset="48%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#D6D3E5" />
            </linearGradient>

            <linearGradient id="tdSilverRollerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D0CDE0" />
              <stop offset="32%" stopColor="#F8F7FC" />
              <stop offset="72%" stopColor="#E6E4F1" />
              <stop offset="100%" stopColor="#BFBCD1" />
            </linearGradient>

            <linearGradient id="tdIndigoDrumHoriz" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0D143D" />
              <stop offset="10%" stopColor="#1B2870" />
              <stop offset="32%" stopColor="#2B3D9D" />
              <stop offset="50%" stopColor="#3E52C0" />
              <stop offset="68%" stopColor="#2B3D9D" />
              <stop offset="90%" stopColor="#1B2870" />
              <stop offset="100%" stopColor="#0D143D" />
            </linearGradient>

            <linearGradient id="tdIndigoDrumVert" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(7, 11, 36, 0.54)" />
              <stop offset="28%" stopColor="rgba(196, 210, 255, 0.24)" />
              <stop offset="58%" stopColor="rgba(255, 255, 255, 0.04)" />
              <stop offset="100%" stopColor="rgba(8, 12, 38, 0.58)" />
            </linearGradient>

            <linearGradient id="tdRulerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ECEAF5" />
              <stop offset="22%" stopColor="#FFFFFF" />
              <stop offset="82%" stopColor="#F8F7FC" />
              <stop offset="100%" stopColor="#E3E0F0" />
            </linearGradient>

            <linearGradient id="tdCastShadowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(19, 27, 79, 0.18)" />
              <stop offset="100%" stopColor="rgba(19, 27, 79, 0)" />
            </linearGradient>

            <linearGradient id="tdGoldPointerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE18C" />
              <stop offset="48%" stopColor="#F5A623" />
              <stop offset="100%" stopColor="#C47807" />
            </linearGradient>

            <filter id="tdRulerShadow" x="-10%" y="-10%" width="120%" height="145%">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#1E2A78" floodOpacity="0.14" />
            </filter>

            <filter id="tdPointerShadow" x="-40%" y="-20%" width="180%" height="180%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#131B4F" floodOpacity="0.34" />
            </filter>

            <clipPath id="tdRulerClip">
              <path d={fullRulerBand} />
            </clipPath>
            <clipPath id="tdDrumClip">
              <path d={centralDrumBand} />
            </clipPath>
            <clipPath id="tdLeftRollerClip">
              <path d={leftSilverRoller} />
            </clipPath>
            <clipPath id="tdRightRollerClip">
              <path d={rightSilverRoller} />
            </clipPath>
          </defs>

          {/* 1. Full-Width Curved Ceramic White Ruler Base with Elevated Shadow */}
          <g filter="url(#tdRulerShadow)">
            <path
              d={fullRulerBand}
              fill="url(#tdRulerGrad)"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="1.8"
            />
          </g>

          {/* 2. Continuously Rotating Curved Time Scale (5, 10, 15, 20, 25, 30) */}
          <g clipPath="url(#tdRulerClip)">
            <g
              ref={wheelGroupRef}
              transform={`rotate(${(-(activeMinutes.get() * DEG_PER_MIN)).toFixed(3)} ${CX} ${CY})`}
            >
              {ticks.map((t) => (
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

              {numerals.map((n) => (
                <text
                  key={n.value}
                  x={n.x}
                  y={n.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${n.deg}, ${n.x}, ${n.y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dragRef.current.movedPx < 8) {
                      soundEngine.unlock();
                      animateToMinutes(n.value, 300);
                    }
                  }}
                  className="font-sans-num cursor-pointer select-none"
                  fill="#1E2A78"
                  fontSize="15.5"
                  fontWeight="800"
                >
                  {n.value}
                </text>
              ))}
            </g>

            {/* Cast shadow from the upper drum onto the curved ruler */}
            <path d={rollerCastShadow} fill="url(#tdCastShadowGrad)" />
          </g>

          {/* Bottom polished rim stroke along the sweeping curved ruler */}
          <path
            d={describeArcPath(CX, CY, R_RULER_BOTTOM, -39, 39)}
            fill="none"
            stroke="rgba(182, 178, 212, 0.6)"
            strokeWidth="1.4"
          />

          {/* 3. Left & Right Silver Fluted Side Rollers */}
          <g clipPath="url(#tdLeftRollerClip)">
            <path d={leftSilverRoller} fill="url(#tdSilverRollerGrad)" />
            {leftWingGrooves.map((g) => (
              <line
                key={g.key}
                x1={g.x1}
                y1={g.y1}
                x2={g.x2}
                y2={g.y2}
                stroke="rgba(130, 128, 156, 0.36)"
                strokeWidth="1.25"
              />
            ))}
          </g>
          <path d={leftSilverRoller} fill="none" stroke="rgba(162, 158, 190, 0.52)" strokeWidth="1" />

          <g clipPath="url(#tdRightRollerClip)">
            <path d={rightSilverRoller} fill="url(#tdSilverRollerGrad)" />
            {rightWingGrooves.map((g) => (
              <line
                key={g.key}
                x1={g.x1}
                y1={g.y1}
                x2={g.x2}
                y2={g.y2}
                stroke="rgba(130, 128, 156, 0.36)"
                strokeWidth="1.25"
              />
            ))}
          </g>
          <path d={rightSilverRoller} fill="none" stroke="rgba(162, 158, 190, 0.52)" strokeWidth="1" />

          {/* 4. Recessed Deep Royal Indigo 3D Cylindrical Knurled Central Drum */}
          <g clipPath="url(#tdDrumClip)">
            <path d={centralDrumBand} fill="url(#tdIndigoDrumHoriz)" />
            <g ref={drumGroupRef}>
              {drumGrooves.map((g) => (
                <g key={g.key}>
                  <line
                    x1={g.x1}
                    y1={g.y1}
                    x2={g.x2}
                    y2={g.y2}
                    stroke="rgba(9, 14, 46, 0.62)"
                    strokeWidth="1.55"
                  />
                  <line
                    x1={g.hx1}
                    y1={g.hy1}
                    x2={g.hx2}
                    y2={g.hy2}
                    stroke="rgba(170, 186, 255, 0.24)"
                    strokeWidth="0.75"
                  />
                </g>
              ))}
            </g>
            <path d={centralDrumBand} fill="url(#tdIndigoDrumVert)" />
          </g>

          {/* 5. Continuous Sculpted Top Pearl Arch Rim */}
          <path
            d={outerArchRim}
            fill="url(#tdArchRimGrad)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.9"
          />
          <path
            d={describeArcPath(CX, CY, R_ARCH_INNER, -39, 39)}
            fill="none"
            stroke="rgba(148, 144, 178, 0.52)"
            strokeWidth="1.15"
          />

          {/* 6. Fixed Center Precision Beveled Amber-Gold Pointer */}
          <g transform={`translate(${CX}, 52)`} filter="url(#tdPointerShadow)">
            <path
              d="M -6 0 L 6 0 L 5.2 13 L 0 20.5 L -5.2 13 Z"
              fill="url(#tdGoldPointerGrad)"
              stroke="#A96505"
              strokeWidth="1.05"
              strokeLinejoin="round"
            />
            <line
              x1="0"
              y1="2"
              x2="0"
              y2="15.5"
              stroke="rgba(255, 252, 232, 0.72)"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
