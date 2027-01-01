import React from 'react';
import { m } from 'framer-motion';
import { NeuroLogo } from '../components/NeuroLogo';
import { soundEngine } from '../utils/soundEngine';

interface SplashScreenProps {
  onContinue: () => void;
}

const CONFETTI = [
  { x: '16%', y: '14%', w: 9, h: 5, color: '#E88B2B', rot: 22, delay: 0.05 },
  { x: '44%', y: '11%', w: 11, h: 6, color: '#E07A22', rot: -12, delay: 0.1 },
  { x: '77%', y: '16%', w: 10, h: 5, color: '#1E2A78', rot: -24, delay: 0.07 },
  { x: '29%', y: '19%', w: 8, h: 5, color: '#24328A', rot: 18, delay: 0.14 },
  { x: '61%', y: '23%', w: 7, h: 5, color: '#F5A623', rot: -15, delay: 0.11 },
  { x: '89%', y: '20%', w: 8, h: 5, color: '#F5A623', rot: 35, delay: 0.16 },
  { x: '12%', y: '26%', w: 10, h: 6, color: '#E07A22', rot: 28, delay: 0.13 },
  { x: '83%', y: '29%', w: 7, h: 5, color: '#1E2A78', rot: -40, delay: 0.08 },
  { x: '8%', y: '37%', w: 7, h: 5, color: '#24328A', rot: -32, delay: 0.18 },
  { x: '91%', y: '41%', w: 9, h: 5, color: '#F5A623', rot: 16, delay: 0.2 },
  { x: '15%', y: '46%', w: 10, h: 5, color: '#E07A22', rot: 12, delay: 0.15 },
  { x: '38%', y: '45%', w: 7, h: 5, color: '#1E2A78', rot: -22, delay: 0.22 },
  { x: '73%', y: '44%', w: 8, h: 5, color: '#F5A623', rot: 30, delay: 0.12 },
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onContinue }) => {
  const handleTap = () => {
    soundEngine.unlock();
    soundEngine.playTick(0.4);
    onContinue();
  };

  return (
    <m.div
      onClick={handleTap}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35 }}
      className="neuro-canvas relative h-full w-full cursor-pointer overflow-hidden"
    >
      {/* Synchronized Hero Floating Layer: Neuro Logo + ALL Confetti rise & fall in exact lockstep */}
      <m.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {/* Confetti particles locked to the exact same 2.8s phase as the Neuro logo */}
        {CONFETTI.map((c, idx) => (
          <m.span
            key={idx}
            initial={{ opacity: 0, scale: 0.5, rotate: c.rot - 18 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotate: [c.rot, c.rot + 8, c.rot],
            }}
            transition={{
              opacity: { duration: 0.4, delay: c.delay },
              scale: { duration: 0.4, delay: c.delay },
              rotate: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              position: 'absolute',
              left: c.x,
              top: c.y,
              width: c.w,
              height: c.h,
              borderRadius: '2px',
              backgroundColor: c.color,
            }}
          />
        ))}

        {/* Big Bouncy Neuro Logo (~72% width) anchored cleanly at top-[28%] */}
        <div className="absolute inset-x-0 top-[28%] flex justify-center">
          <m.div
            initial={{ scale: 0.78, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.08 }}
            className="inline-flex justify-center"
          >
            <NeuroLogo size="xl" />
          </m.div>
        </div>
      </m.div>

      {/* Higher, Bolder Wavy Deep Royal Indigo Ribbon at top-[48%] with taller arches */}
      <svg
        viewBox="0 0 430 260"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-[48%] left-0 z-[5] h-[250px] w-full"
        aria-hidden="true"
      >
        <m.path
          d="M -30 128 C 35 12, 118 8, 174 128 C 228 242, 286 218, 336 124 C 378 52, 422 68, 465 138"
          stroke="#1E2A78"
          strokeWidth="44"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      {/* Soft luminous cloud ground glow behind bottom mascot */}
      <div
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-[6] h-[34%]"
        style={{
          background:
            'radial-gradient(ellipse 96% 72% at 50% 96%, rgba(255,255,255,0.95) 0%, rgba(236,230,248,0.45) 60%, transparent 100%)',
        }}
      />

      {/* Larger Foreground 3D Matte-Clay Dragon Mascot lifted cleanly above tap prompt */}
      <m.div
        initial={{ y: 46, opacity: 0, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.14 }}
        className="pointer-events-none absolute inset-x-0 z-10 flex justify-center"
        style={{ bottom: 'calc(var(--safe-bottom) + 36px)' }}
      >
        <img
          src="/assets/mascot/mascot-splash.webp"
          alt="Neuro baby dragon mascot ready to learn"
          className="h-auto w-[90%] max-w-[376px] object-contain object-bottom drop-shadow-[0_18px_28px_rgba(30,42,120,0.16)]"
          draggable={false}
        />
      </m.div>

      {/* Subtle floating tap prompt cleanly visible below the mascot's feet */}
      <m.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.56 }}
        transition={{ delay: 0.65, duration: 0.4 }}
        className="pointer-events-none absolute inset-x-0 z-30 text-center text-[11px] font-bold tracking-[0.08em] text-[#1E2A78] uppercase"
        style={{ bottom: 'calc(var(--safe-bottom) + 12px)' }}
      >
        Tap anywhere to continue
      </m.p>
    </m.div>
  );
};
