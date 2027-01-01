import React from 'react';
import { m } from 'framer-motion';
import type { HomeTab } from '../store/useNeuroStore';
import { useT } from '../data/i18n';
import { soundEngine } from '../utils/soundEngine';

interface BottomDockProps {
  activeTab: HomeTab;
  onSelectTab: (tab: HomeTab) => void;
}

/**
 * Custom solid/cutout glyphs crafted to match Reference 2's floating frosted bottom dock:
 * - Learn: solid rounded house with crisp negative-space doorway cutout
 * - Practice: solid soft-filled open book with clean center spine & page lines
 * - Quests: solid sculpted trophy cup with smooth handles & stepped base
 * - Profile: solid circular badge with clean negative-space avatar silhouette
 */

const LearnIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 28 28" className="h-[25px] w-[25px]" aria-hidden="true">
    <path
      fill={active ? '#1E2A78' : '#8D95B8'}
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12.74 3.74a2 2 0 0 1 2.52 0l8.35 6.82c.56.46.89 1.15.89 1.88v9.81A2.75 2.75 0 0 1 21.75 25H6.25a2.75 2.75 0 0 1-2.75-2.75v-9.81c0-.73.33-1.42.89-1.88l8.35-6.82ZM11.5 17.75A2.5 2.5 0 0 1 14 15.25a2.5 2.5 0 0 1 2.5 2.5V25h-5v-7.25Z"
    />
  </svg>
);

const PracticeIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const fill = active ? '#1E2A78' : '#8D95B8';
  return (
    <svg viewBox="0 0 28 28" className="h-[25px] w-[25px]" aria-hidden="true">
      {/* Left page */}
      <path
        fill={fill}
        d="M3.5 7.2c0-1.15.96-2.06 2.11-1.95 2.66.24 5.23 1.07 7.14 2.45.28.2.45.52.45.87v13.28c0 .54-.61.86-1.06.56-1.85-1.22-4.29-1.92-6.85-2.08a1.9 1.9 0 0 1-1.79-1.9V7.2Z"
      />
      {/* Right page */}
      <path
        fill={fill}
        d="M24.5 7.2c0-1.15-.96-2.06-2.11-1.95-2.66.24-5.23 1.07-7.14 2.45a1.08 1.08 0 0 0-.45.87v13.28c0 .54.61.86 1.06.56 1.85-1.22 4.29-1.92 6.85-2.08a1.9 1.9 0 0 0 1.79-1.9V7.2Z"
      />
      {/* Crisp subtle page detail lines */}
      <path
        d="M6.4 10.6c1.55.22 3.02.66 4.2 1.32M6.4 14.3c1.55.22 3.02.66 4.2 1.32M21.6 10.6c-1.55.22-3.02.66-4.2 1.32M21.6 14.3c-1.55.22-3.02.66-4.2 1.32"
        stroke="rgba(255,255,255,0.68)"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
};

const QuestsIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const fill = active ? '#1E2A78' : '#8D95B8';
  return (
    <svg viewBox="0 0 28 28" className="h-[25px] w-[25px]" aria-hidden="true">
      {/* Handles */}
      <path
        d="M8.4 7.5H5.8a1.8 1.8 0 0 0-1.8 1.8v1.1a4.2 4.2 0 0 0 4.2 4.2h.6M19.6 7.5h2.6a1.8 1.8 0 0 1 1.8 1.8v1.1a4.2 4.2 0 0 1-4.2 4.2h-.6"
        fill="none"
        stroke={fill}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Solid cup body */}
      <path
        fill={fill}
        d="M7.6 5.5A1.5 1.5 0 0 1 9.1 4h9.8a1.5 1.5 0 0 1 1.5 1.5v5.6a6.4 6.4 0 0 1-12.8 0V5.5Z"
      />
      {/* Stem & pedestal base */}
      <rect x="12.3" y="16.4" width="3.4" height="4.8" rx="1" fill={fill} />
      <path
        fill={fill}
        d="M9.4 22.8c0-1.1.9-2 2-2h5.2a2 2 0 0 1 2 2v.4a1.3 1.3 0 0 1-1.3 1.3H10.7a1.3 1.3 0 0 1-1.3-1.3v-.4Z"
      />
    </svg>
  );
};

const ProfileIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const fill = active ? '#1E2A78' : '#8D95B8';
  return (
    <svg viewBox="0 0 28 28" className="h-[25px] w-[25px]" aria-hidden="true">
      <circle cx="14" cy="14" r="10.8" fill={fill} />
      {/* Negative-space white head & shoulders silhouette matching Ref 2 */}
      <circle cx="14" cy="11.2" r="3.45" fill="#F8F7FC" />
      <path
        d="M7.9 21.15a6.85 6.85 0 0 1 12.2 0A10.72 10.72 0 0 1 14 24.8a10.72 10.72 0 0 1-6.1-3.65Z"
        fill="#F8F7FC"
      />
    </svg>
  );
};

const TABS: Array<{
  id: HomeTab;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}> = [
  { id: 'learn', label: 'Learn', renderIcon: (a) => <LearnIcon active={a} /> },
  { id: 'practice', label: 'Practice', renderIcon: (a) => <PracticeIcon active={a} /> },
  { id: 'quests', label: 'Quests', renderIcon: (a) => <QuestsIcon active={a} /> },
  { id: 'profile', label: 'Profile', renderIcon: (a) => <ProfileIcon active={a} /> },
];

export const BottomDock: React.FC<BottomDockProps> = ({ activeTab, onSelectTab }) => {
  const t = useT();
  const labelMap: Record<HomeTab, string> = {
    learn: t.navLearn,
    practice: t.navPractice,
    quests: t.navQuests,
    profile: t.navProfile,
  };
  return (
    <div
      className="pointer-events-none absolute right-0 bottom-0 left-0 z-40 flex justify-center px-6"
      style={{
        paddingBottom: 'calc(var(--safe-bottom) + 14px)',
      }}
    >
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex h-[64px] w-full max-w-[356px] items-center justify-around rounded-[26px] border border-white/90 px-4"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 255, 255, 0.84) 0%, rgba(246, 244, 252, 0.80) 100%)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow:
            '0 14px 32px -6px rgba(30, 42, 120, 0.14), 0 3px 10px -2px rgba(30, 42, 120, 0.06), inset 0 1.5px 1px rgba(255, 255, 255, 0.95), inset 0 -1px 2px rgba(194, 184, 238, 0.35)',
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playTick(0.45);
                onSelectTab(tab.id);
              }}
              aria-label={labelMap[tab.id]}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex h-12 w-16 cursor-pointer flex-col items-center justify-center rounded-2xl transition-transform active:scale-[0.9]"
            >
              <m.div
                animate={{
                  y: isActive ? -1 : 0,
                  scale: isActive ? 1.04 : 1,
                }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="flex items-center justify-center"
              >
                {tab.renderIcon(isActive)}
              </m.div>

              <div className="mt-1.5 flex h-[5px] items-center justify-center">
                {isActive && (
                  <m.span
                    layoutId="neuro-dock-active-dot"
                    transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                    className="h-[4.5px] w-[4.5px] rounded-full bg-[#1E2A78]"
                  />
                )}
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
