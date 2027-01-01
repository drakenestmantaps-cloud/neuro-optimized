import React from 'react';
import { m } from 'framer-motion';
import { useNeuroStore } from '../store/useNeuroStore';
import { soundEngine } from '../utils/soundEngine';

interface LoginScreenProps {
  onSuccess: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSuccess }) => {
  const setAuthProvider = useNeuroStore((s) => s.setAuthProvider);
  const selectAllGoals = useNeuroStore((s) => s.selectAllGoals);

  const handleAuth = (provider: 'apple' | 'google' | 'guest') => {
    soundEngine.unlock();
    soundEngine.playUnitSnap();
    setAuthProvider(provider);
    selectAllGoals([]);
    onSuccess();
  };

  return (
    <m.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6"
      style={{
        background:
          'linear-gradient(180deg, #FAF8F3 0%, #F4F0FA 28%, #EDE7F7 52%, #FAF8FD 68%, #FFFFFF 82%, #FFFFFF 100%)',
        paddingTop: 'calc(var(--safe-top) + 32px)',
        paddingBottom: 'calc(var(--safe-bottom) + 32px)',
      }}
    >
      {/* Cohesive Hero Group: Giant Tall WELL COME + Jumping Dragon */}
      <div className="relative flex w-full flex-col items-center">
        <m.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="font-display pointer-events-none flex w-full flex-col items-center select-none text-center"
          style={{ color: '#7D82AA' }}
          aria-hidden="true"
        >
          <span
            className="block font-semibold"
            style={{
              fontSize: 'clamp(158px, 41.5vw, 190px)',
              lineHeight: 0.82,
              letterSpacing: '0.012em',
              transform: 'scaleY(1.28)',
              transformOrigin: 'center top',
            }}
          >
            WELL
          </span>
          <span
            className="block font-semibold"
            style={{
              marginTop: '38px',
              fontSize: 'clamp(158px, 41.5vw, 190px)',
              lineHeight: 0.82,
              letterSpacing: '0.012em',
              transform: 'scaleY(1.28)',
              transformOrigin: 'center top',
            }}
          >
            COME
          </span>
        </m.div>

        {/* Soft luminous white cloud mist right behind the jumping dragon */}
        <div
          className="pointer-events-none absolute right-[-22%] bottom-[-14px] left-[-22%] h-[160px]"
          style={{
            background:
              'radial-gradient(ellipse 76% 66% at 50% 60%, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.9) 48%, rgba(255,255,255,0) 100%)',
          }}
        />

        {/* Dragon Mascot overlapping lower half of COME and sitting closely above Apple pill */}
        <m.div
          initial={{ scale: 0.85, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.08 }}
          className="relative z-10 -mt-[42px] flex flex-col items-center justify-center"
        >
          {/* Left golden motion sparks near raised hand */}
          <svg
            viewBox="0 0 40 40"
            className="pointer-events-none absolute top-[6%] left-[-12px] h-10 w-10"
            aria-hidden="true"
          >
            <line x1="28" y1="6" x2="17" y2="15" stroke="#F5A623" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="29" y1="19" x2="13" y2="21" stroke="#F5A623" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="30" y1="30" x2="17" y2="32" stroke="#F5A623" strokeWidth="3.2" strokeLinecap="round" />
          </svg>

          {/* Right golden motion sparks near raised hand */}
          <svg
            viewBox="0 0 40 40"
            className="pointer-events-none absolute top-[5%] right-[-12px] h-10 w-10"
            aria-hidden="true"
          >
            <line x1="12" y1="7" x2="23" y2="14" stroke="#F5A623" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="11" y1="19" x2="27" y2="20" stroke="#F5A623" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="11" y1="30" x2="23" y2="32" stroke="#F5A623" strokeWidth="3.2" strokeLinecap="round" />
          </svg>

          <m.img
            src="/assets/mascot/mascot-welcome.webp"
            alt="Neuro mascot welcoming you"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-auto w-[212px] object-contain drop-shadow-[0_14px_20px_rgba(30,42,120,0.14)]"
            draggable={false}
          />

          {/* Subtle soft contact shadow under leaping dragon matching ref */}
          <div
            className="-mt-1.5 h-3 w-28 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(164, 155, 212, 0.34) 0%, rgba(164, 155, 212, 0) 72%)',
            }}
          />
        </m.div>
      </div>

      {/* Tightly Grouped Auth Pills directly beneath mascot (gap ~36px, zero empty void) */}
      <m.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14 }}
        className="relative z-20 mt-9 flex w-full max-w-[336px] flex-col gap-3"
      >
        <button
          type="button"
          onClick={() => handleAuth('apple')}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#BDB2EA] text-[14.5px] font-semibold text-[#1E2556] shadow-[0_3px_12px_-3px_rgba(128,114,204,0.34)] transition-all active:scale-[0.98] active:brightness-95"
        >
          <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-[#1E2556]" aria-hidden="true">
            <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
          </svg>
          <span>Continue with Apple</span>
        </button>

        <button
          type="button"
          onClick={() => handleAuth('google')}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#DDD7EE] bg-white text-[14.5px] font-semibold text-[#1E2540] shadow-[0_2px_10px_-3px_rgba(30,42,120,0.08)] transition-all active:scale-[0.98] active:bg-[#FAF8FD]"
        >
          <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleAuth('guest')}
          className="mt-2 cursor-pointer py-1.5 text-center text-[13px] font-medium text-[#575F84] transition-opacity active:opacity-60"
        >
          New user? <span className="font-semibold text-[#1E2A78]">Create an account</span>
        </button>
      </m.div>
    </m.div>
  );
};
