import React from 'react';
import { m } from 'framer-motion';
import {
  Crown,
  Flame,
  Zap,
  Trophy,
  Award,
  Sparkles,
  ShieldCheck,
  Infinity as InfinityIcon,
  CheckCircle2,
  Camera,
  Pencil,
} from 'lucide-react';
import { getLocalDayKey, MASCOT_AVATAR_MAP, useNeuroStore } from '../../store/useNeuroStore';
import { useT } from '../../data/i18n';
import { getUserLeagueRank } from '../../data/mockSocial';
import { soundEngine } from '../../utils/soundEngine';

interface ProfileTabProps {
  onOpenPaywall: () => void;
  onOpenEditProfile: () => void;
  onShowToast: (msg: string) => void;
}

const STREAK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S', 'M', 'T', 'W', 'T', 'F'];

export const ProfileTab: React.FC<ProfileTabProps> = ({
  onOpenPaywall,
  onOpenEditProfile,
  onShowToast,
}) => {
  const t = useT();
  const {
    displayName,
    username,
    bio,
    avatarId,
    avatarBg,
    customAvatarDataUrl,
    streak,
    xp,
    isPro,
    language,
    completedLessonIds,
    lastCheckInDate,
    lastStreakLessonDate,
    dailyCheckIn,
  } = useNeuroStore();

  const shownName = displayName.trim() || t.youLabel;

  const todayStr = getLocalDayKey();
  const hasCheckedInToday =
    lastCheckInDate === todayStr || lastStreakLessonDate === todayStr;

  const level = Math.floor(xp / 100);
  const leagueRank = getUserLeagueRank(xp);

  // Dynamic AI Skill Mastery bars starting cleanly at 0% with zero progress
  const doneCount = completedLessonIds.length;
  const u1Done = completedLessonIds.filter((id) => id.startsWith('u1-')).length;
  const u2Done = completedLessonIds.filter((id) => id.startsWith('u2-')).length;
  const u3Done = completedLessonIds.filter((id) => id.startsWith('u3-')).length;

  const skills = [
    { label: 'Prompting', pct: Math.min(100, Math.round((u1Done / 6) * 100)), color: '#1E2A78' },
    { label: 'Workflows', pct: Math.min(100, Math.round((u2Done / 6) * 100)), color: '#5E4FD4' },
    { label: 'Logic', pct: Math.min(100, Math.round((doneCount / 18) * 100)), color: '#F5A623' },
    { label: 'Agents', pct: Math.min(100, Math.round((u3Done / 6) * 100)), color: '#16A34A' },
  ];

  const badges = [
    {
      title: language === 'id' ? 'Api Pertama' : 'First Flame',
      icon: <Flame className="h-5 w-5 fill-[#F58220] text-[#E66510]" />,
      bg: '#FFEDD5',
      unlocked: streak >= 1,
    },
    {
      title: language === 'id' ? 'Arsitek Prompt' : 'Prompt Crafter',
      icon: <Sparkles className="h-5 w-5 text-[#1E2A78]" />,
      bg: '#E8E1FA',
      unlocked: doneCount >= 1,
    },
    {
      title: language === 'id' ? 'Anti Halusinasi' : 'Fact Grounded',
      icon: <ShieldCheck className="h-5 w-5 text-[#15803D]" />,
      bg: '#DCFCE7',
      unlocked: doneCount >= 3,
    },
    {
      title: language === 'id' ? 'Juara Indigo' : 'Indigo Top 5',
      icon: <Award className="h-5 w-5 text-[#B36B00]" />,
      bg: '#FEF0D4',
      unlocked: xp > 0 && leagueRank <= 5,
    },
  ];

  return (
    <m.div
      key="profile-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="no-scrollbar flex-1 overflow-y-auto px-5 pt-2 pb-28"
    >
      {/* 1. Editable Mascot / Photo Avatar Hero Card */}
      <div className="neuro-frosted rounded-[26px] border border-white/95 p-4 shadow-[0_14px_30px_-10px_rgba(30,42,120,0.14)]">
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playTick(0.45);
              onOpenEditProfile();
            }}
            aria-label={t.editProfileBtn}
            className="relative flex h-[72px] w-[72px] shrink-0 cursor-pointer items-center justify-center rounded-2xl p-1 shadow-inner transition-transform active:scale-95"
            style={{ backgroundColor: avatarBg }}
          >
            <div className="h-full w-full overflow-hidden rounded-xl">
              {customAvatarDataUrl ? (
                <img
                  src={customAvatarDataUrl}
                  alt={shownName}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              ) : (
                <img
                  src={MASCOT_AVATAR_MAP[avatarId]}
                  alt={shownName}
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              )}
            </div>
            <span className="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#1E2A78] text-white shadow-sm">
              <Camera className="h-3 w-3" />
            </span>
            {isPro && (
              <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#F5A623] shadow-sm">
                <Crown className="h-3.5 w-3.5 fill-[#1A1F3C] text-[#1A1F3C]" />
              </span>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h1 className="truncate text-[18px] font-extrabold text-[#1A1F3C]">
                    {shownName}
                  </h1>
                  <span className="font-sans-num rounded-full bg-[#1E2A78] px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {t.levelPrefix} {String(level).padStart(2, '0')}
                  </span>
                  {isPro && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F5A623] px-2 py-0.5 text-[10px] font-extrabold text-[#1A1F3C]">
                      PRO
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[12px] font-bold text-[#6E769E]">
                  @{username || 'neuro_learner'} · {t.learnerRole}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTick(0.45);
                  onOpenEditProfile();
                }}
                className="flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#EFEBF9] px-2.5 py-1 text-[11px] font-extrabold text-[#1E2A78] transition-transform active:scale-95"
              >
                <Pencil className="h-3 w-3" />
                <span>{t.editProfileBtn}</span>
              </button>
            </div>

            {bio.trim() && (
              <p className="mt-1.5 text-[12px] leading-snug font-medium text-[#4D557D]">
                {bio}
              </p>
            )}
          </div>
        </div>

        {/* 3 Key Stat Tiles */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-[#ECE6F8] bg-[#FAF8F3] p-2.5 text-center">
            <Zap className="mx-auto h-4 w-4 fill-[#F5A623] text-[#D9870C]" />
            <div className="font-sans-num mt-1 text-[15px] font-extrabold text-[#1E2A78]">
              {xp.toLocaleString()}
            </div>
            <div className="text-[10px] font-bold text-[#6E759C]">{t.totalXpLabel}</div>
          </div>

          <div className="rounded-2xl border border-[#ECE6F8] bg-[#FAF8F3] p-2.5 text-center">
            <Trophy className="mx-auto h-4 w-4 text-[#5E4FD4]" />
            <div className="font-sans-num mt-1 text-[15px] font-extrabold text-[#1E2A78]">
              {xp === 0 ? '—' : `#${leagueRank}`}
            </div>
            <div className="text-[10px] font-bold text-[#6E759C]">{t.leagueRankLabel}</div>
          </div>

          <div className="rounded-2xl border border-[#ECE6F8] bg-[#FAF8F3] p-2.5 text-center">
            <Sparkles className="mx-auto h-4 w-4 text-[#16A34A]" />
            <div className="font-sans-num mt-1 text-[15px] font-extrabold text-[#1E2A78]">
              {doneCount}/18
            </div>
            <div className="text-[10px] font-bold text-[#6E759C]">{t.lessonsDoneLabel}</div>
          </div>
        </div>
      </div>

      {/* 2. Neuro Pro Banner */}
      <button
        type="button"
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playUnitSnap();
          onOpenPaywall();
        }}
        className="mt-3.5 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[24px] p-4 text-left text-white shadow-[0_14px_28px_-10px_rgba(30,42,120,0.38)] transition-transform active:scale-[0.985]"
        style={{
          background: isPro
            ? 'linear-gradient(135deg, #15803D 0%, #1E2A78 100%)'
            : 'linear-gradient(135deg, #27389E 0%, #1E2A78 58%, #3B2885 100%)',
        }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {isPro ? (
              <InfinityIcon className="h-4 w-4 text-[#FFCA57]" />
            ) : (
              <Crown className="h-4 w-4 fill-[#FFCA57] text-[#FFCA57]" />
            )}
            <span className="text-[14.5px] font-extrabold">
              {isPro ? t.proActiveTitle : t.proBannerTitle}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] leading-snug font-medium text-[#D6DDFC]">
            {isPro ? t.proActiveDesc : t.proBannerDesc}
          </p>
        </div>

        {!isPro && (
          <span className="shrink-0 rounded-full bg-[#F5A623] px-3 py-1.5 text-[11.5px] font-extrabold text-[#1A1F3C] shadow-[0_3px_0_#C97E0A]">
            {t.proBannerCta}
          </span>
        )}
      </button>

      {/* 3. 12-Day Streak Calendar Strip */}
      <div className="neuro-frosted mt-3.5 rounded-[24px] border border-white/95 p-4 shadow-[0_10px_24px_-10px_rgba(30,42,120,0.1)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Flame className="h-[18px] w-[18px] fill-[#F58220] text-[#E66510]" />
            <h2 className="text-[14px] font-extrabold text-[#1A1F3C]">
              {t.streakCalendarTitle}
            </h2>
          </div>
          <span className="font-sans-num text-[11.5px] font-extrabold text-[#D97706]">
            {t.streakCalendarSub(streak)}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-6 gap-2">
          {STREAK_DAYS.map((dayLetter, idx) => {
            const activeCount = Math.min(STREAK_DAYS.length, streak);
            const isCompleted = idx < activeCount;
            const isCurrentDay = activeCount > 0 && idx === activeCount - 1;
            return (
              <div
                key={idx}
                className={`flex flex-col items-center rounded-xl py-1.5 transition-colors ${
                  isCurrentDay
                    ? 'bg-[#1E2A78] text-white ring-2 ring-[#F5A623]'
                    : isCompleted
                      ? 'bg-[#FFF5E2] text-[#9A5B04]'
                      : 'bg-[#F3EFFA] text-[#9CA2C0]'
                }`}
              >
                <span className="text-[9.5px] font-bold opacity-80">{dayLetter}</span>
                <Flame
                  className={`mt-0.5 h-3.5 w-3.5 ${
                    isCurrentDay
                      ? 'fill-[#FFCA57] text-[#F5A623]'
                      : isCompleted
                        ? 'fill-[#F5A623] text-[#D97706]'
                        : 'fill-transparent text-[#C2B8EE]'
                  }`}
                />
                <span className="font-sans-num mt-0.5 text-[9.5px] font-extrabold">
                  {idx + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Daily Check-In / Login Harian Button */}
        <div className="mt-3.5">
          {hasCheckedInToday ? (
            <div className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#DCFCE7] text-[13px] font-extrabold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{t.streakCheckedInBtn}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                if (dailyCheckIn()) {
                  soundEngine.playCorrect();
                  onShowToast(t.streakCheckInToast);
                }
              }}
              className="flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFCA57] to-[#F5A623] text-[13.5px] font-extrabold text-[#1A1F3C] shadow-[0_4px_0_#C97E0A] transition-transform active:translate-y-[2px]"
            >
              <Flame className="h-4 w-4 fill-[#1A1F3C] text-[#1A1F3C]" />
              <span>{t.streakCheckInBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. AI Skill Mastery Bars */}
      <div className="neuro-frosted mt-3.5 rounded-[24px] border border-white/95 p-4 shadow-[0_10px_24px_-10px_rgba(30,42,120,0.1)]">
        <h2 className="mb-3 text-[14px] font-extrabold text-[#1A1F3C]">
          {t.skillMasteryTitle}
        </h2>
        <div className="flex flex-col gap-2.5">
          {skills.map((s) => (
            <div key={s.label}>
              <div className="mb-1 flex items-center justify-between text-[12px] font-bold">
                <span className="text-[#2C3357]">{s.label}</span>
                <span className="font-sans-num text-[#1E2A78]">{s.pct}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4F8]">
                <m.div
                  initial={false}
                  animate={{ width: `${s.pct}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: s.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Achievement Badges */}
      <div className="neuro-frosted mt-3.5 rounded-[24px] border border-white/95 p-4 shadow-[0_10px_24px_-10px_rgba(30,42,120,0.1)]">
        <h2 className="mb-3 text-[14px] font-extrabold text-[#1A1F3C]">
          {t.achievementsTitle}
        </h2>
        <div className="grid grid-cols-4 gap-2">
          {badges.map((b) => (
            <div
              key={b.title}
              className={`flex flex-col items-center rounded-2xl p-2 text-center transition-opacity ${
                b.unlocked ? 'opacity-100' : 'opacity-40 grayscale'
              }`}
              style={{ backgroundColor: b.bg }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/85 shadow-sm">
                {b.icon}
              </div>
              <span className="mt-1.5 text-[10px] leading-tight font-extrabold text-[#1E2440]">
                {b.title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </m.div>
  );
};
