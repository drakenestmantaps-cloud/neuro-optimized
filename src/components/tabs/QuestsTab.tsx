import React, { useMemo, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  Trophy,
  Zap,
  CheckCircle2,
  Flame,
  Crown,
  Clock,
  Sparkles,
  ArrowUp,
} from 'lucide-react';
import { getLocalDayKey, MASCOT_AVATAR_MAP, useNeuroStore } from '../../store/useNeuroStore';
import { useT } from '../../data/i18n';
import { buildIndigoLeague } from '../../data/mockSocial';
import { soundEngine } from '../../utils/soundEngine';

interface QuestsTabProps {
  onShowToast: (msg: string) => void;
}

export const QuestsTab: React.FC<QuestsTabProps> = ({ onShowToast }) => {
  const t = useT();
  const {
    displayName,
    avatarId,
    customAvatarDataUrl,
    xp,
    streak,
    isPro,
    language,
    dailyStatsDate,
    claimedQuestIds,
    dailyLessonsCompleted,
    dailyExercisesCompleted,
    dailyXpEarned,
    claimQuest,
  } = useNeuroStore();

  const isSameDay = dailyStatsDate === getLocalDayKey();
  const todayClaimedIds = isSameDay ? claimedQuestIds : [];
  const todayLessons = isSameDay ? dailyLessonsCompleted : 0;
  const todayExercises = isSameDay ? dailyExercisesCompleted : 0;
  const todayXp = isSameDay ? dailyXpEarned : 0;

  const [segment, setSegment] = useState<'quests' | 'league'>('quests');

  const quests = useMemo(
    () => [
      {
        id: 'quest-lesson-1',
        title: language === 'id' ? 'Selesaikan 1 Pelajaran AI' : 'Complete 1 AI Lesson',
        desc:
          language === 'id'
            ? 'Selesaikan 1 pelajaran apa saja di jalur belajar'
            : 'Finish any lesson along your AI path',
        current: Math.min(1, todayLessons),
        target: 1,
        rewardXp: 30,
      },
      {
        id: 'quest-xp-50',
        title: language === 'id' ? 'Kumpulkan 50 XP Hari Ini' : 'Earn 50 XP Today',
        desc:
          language === 'id'
            ? 'Dapatkan XP dari pelajaran atau latihan prompt'
            : 'Earn XP from lessons, drills, or quests',
        current: Math.min(50, todayXp),
        target: 50,
        rewardXp: 40,
      },
      {
        id: 'quest-drills-8',
        title: language === 'id' ? 'Kuasai 8 Latihan Prompt' : 'Master 8 Prompt Exercises',
        desc:
          language === 'id'
            ? 'Rakit prompt chip, A/B prompt, dan sandbox'
            : 'Solve chip assembly, A/B checks & sandboxes',
        current: Math.min(8, todayExercises),
        target: 8,
        rewardXp: 50,
      },
    ],
    [language, todayLessons, todayXp, todayExercises]
  );

  const leagueRows = useMemo(
    () => buildIndigoLeague(xp, streak, isPro, displayName.trim() || t.youLabel),
    [xp, streak, isPro, displayName, t.youLabel]
  );

  const handleClaim = (questId: string, rewardXp: number) => {
    soundEngine.unlock();
    soundEngine.playCorrect();
    claimQuest(questId, rewardXp);
    onShowToast(`+${rewardXp} XP ${language === 'id' ? 'diklaim!' : 'claimed!'}`);
  };

  return (
    <m.div
      key="quests-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="no-scrollbar flex-1 overflow-y-auto px-5 pt-2 pb-28"
    >
      {/* Segmented Switcher: Daily Quests | Indigo League */}
      <div className="neuro-frosted mb-4 grid grid-cols-2 rounded-full border border-white/95 p-1 shadow-[0_6px_18px_-6px_rgba(30,42,120,0.12)]">
        {(['quests', 'league'] as const).map((tabKey) => {
          const active = segment === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playTick(0.5);
                setSegment(tabKey);
              }}
              className={`relative flex h-[38px] cursor-pointer items-center justify-center rounded-full text-[13px] font-extrabold transition-colors ${
                active ? 'text-white' : 'text-[#5A628A]'
              }`}
            >
              {active && (
                <m.span
                  layoutId="quests-segment-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#1E2A78] shadow-[0_3px_10px_rgba(30,42,120,0.28)]"
                />
              )}
              <span className="relative z-10">
                {tabKey === 'quests' ? t.questsTabLabel : t.leagueTabLabel}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {segment === 'quests' ? (
          <m.div
            key="daily-quests"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-3.5 flex items-center justify-between">
              <div>
                <h1 className="font-display text-[32px] leading-none font-extrabold text-[#1E2A78]">
                  {t.dailyQuestsHeading}
                </h1>
                <p className="mt-1 text-[12.5px] font-semibold text-[#5C648D]">
                  {t.dailyQuestsSub}
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4DE] shadow-sm">
                <Sparkles className="h-5 w-5 text-[#F5A623]" />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {quests.map((q) => {
                const pct = Math.min(100, Math.round((q.current / q.target) * 100));
                const isClaimed = todayClaimedIds.includes(q.id);
                const canClaim = !isClaimed && q.current >= q.target;

                return (
                  <div
                    key={q.id}
                    className={`neuro-frosted rounded-[22px] p-4 shadow-[0_10px_24px_-10px_rgba(30,42,120,0.12)] ${
                      canClaim
                        ? 'border-2 border-[#F5A623]'
                        : 'border border-white/95'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[15px] font-extrabold text-[#1A1F3C]">
                          {q.title}
                        </h3>
                        <p className="mt-0.5 text-[12px] font-semibold text-[#646C94]">
                          {q.desc}
                        </p>
                      </div>
                      <span className="font-sans-num inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FEF0D4] px-2.5 py-1 text-[11.5px] font-extrabold text-[#B36B00]">
                        <Zap className="h-3 w-3 fill-[#F5A623] text-[#D9870C]" />
                        +{q.rewardXp} XP
                      </span>
                    </div>

                    {/* Progress Meter */}
                    <div className="mt-3 flex items-center gap-2.5">
                      <div className="h-[11px] flex-1 overflow-hidden rounded-full bg-[#E6DFF7] shadow-inner">
                        <m.div
                          initial={false}
                          animate={{ width: `${Math.max(6, pct)}%` }}
                          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                          className="h-full rounded-full"
                          style={{
                            background: isClaimed
                              ? 'linear-gradient(90deg, #22C55E, #16A34A)'
                              : 'linear-gradient(90deg, #F5A623, #FFCA57)',
                          }}
                        />
                      </div>
                      <span className="font-sans-num text-[12px] font-extrabold text-[#1E2A78]">
                        {q.current}/{q.target}
                      </span>
                    </div>

                    {/* Claim Button / Status */}
                    <div className="mt-3">
                      {isClaimed ? (
                        <div className="flex h-[38px] w-full items-center justify-center gap-1.5 rounded-full bg-[#DCFCE7] text-[12.5px] font-extrabold text-[#15803D]">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>{t.claimedBadge}</span>
                        </div>
                      ) : canClaim ? (
                        <button
                          type="button"
                          onClick={() => handleClaim(q.id, q.rewardXp)}
                          className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#FFCA57] to-[#F5A623] text-[13.5px] font-extrabold text-[#1A1F3C] shadow-[0_4px_0_#C97E0A] transition-transform active:translate-y-[2px]"
                        >
                          <Zap className="h-4 w-4 fill-[#1A1F3C]" />
                          <span>{t.claimRewardBtn(q.rewardXp)}</span>
                        </button>
                      ) : (
                        <div className="flex h-[36px] w-full items-center justify-center rounded-full bg-[#F1ECFA] text-[12px] font-bold text-[#7A82A8]">
                          {t.inProgressBadge}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </m.div>
        ) : (
          <m.div
            key="indigo-league"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
          >
            {/* Indigo League Crest Card */}
            <div
              className="mb-4 flex items-center justify-between rounded-[24px] p-4 text-white shadow-[0_14px_28px_-10px_rgba(30,42,120,0.36)]"
              style={{
                background:
                  'linear-gradient(145deg, #27389E 0%, #1E2A78 65%, #141D57 100%)',
              }}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5A623]/20 ring-2 ring-[#F5A623]/60">
                  <Trophy className="h-6 w-6 text-[#FFCA57]" />
                </div>
                <div>
                  <h2 className="font-display text-[28px] leading-none font-extrabold">
                    {t.leagueName}
                  </h2>
                  <p className="mt-1 text-[11.5px] font-medium text-[#CFD7FA]">
                    {t.leagueSub}
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-bold text-[#FFE08C]">
                <Clock className="h-3 w-3" />
                {t.leagueTimeLeft}
              </span>
            </div>

            {/* Weekly Ranking Table */}
            <div className="neuro-frosted overflow-hidden rounded-[24px] border border-white/95 shadow-[0_12px_28px_-10px_rgba(30,42,120,0.12)]">
              {leagueRows.map((member, index) => {
                const isTop3 = member.rank <= 3;
                return (
                  <React.Fragment key={member.id}>
                    <div
                      className={`flex items-center gap-3 px-4 py-3 ${
                        member.isUser
                          ? 'bg-[#1E2A78] text-white'
                          : index % 2 === 0
                            ? 'bg-white/70 text-[#1A1F3C]'
                            : 'bg-[#F6F3FB]/70 text-[#1A1F3C]'
                      }`}
                    >
                      {/* Rank Badge */}
                      <div
                        className={`font-sans-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12.5px] font-extrabold ${
                          member.rank === 1
                            ? 'bg-[#F5A623] text-[#1A1F3C]'
                            : member.rank === 2
                              ? 'bg-[#DCE1F5] text-[#1E2A78]'
                              : member.rank === 3
                                ? 'bg-[#F6C89F] text-[#5C3107]'
                                : member.isUser
                                  ? 'bg-white/20 text-white'
                                  : 'text-[#6A729B]'
                        }`}
                      >
                        {member.rank}
                      </div>

                      {/* Avatar Circle */}
                      {member.isUser ? (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/95 ring-2 ring-[#F5A623]">
                          <img
                            src={customAvatarDataUrl || MASCOT_AVATAR_MAP[avatarId]}
                            alt={member.name}
                            className={`h-full w-full ${customAvatarDataUrl ? 'object-cover' : 'p-0.5 object-contain'}`}
                          />
                        </div>
                      ) : (
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold text-[#1E2A78]"
                          style={{ backgroundColor: member.avatarBg }}
                        >
                          {member.initials}
                        </div>
                      )}

                      {/* Name + Streak */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[13.5px] font-extrabold">
                            {member.name}
                          </span>
                          {member.isPro && (
                            <Crown className="h-3.5 w-3.5 shrink-0 fill-[#F5A623] text-[#F5A623]" />
                          )}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center gap-1 text-[11px] font-semibold ${
                            member.isUser ? 'text-[#C8D1FA]' : 'text-[#737BA3]'
                          }`}
                        >
                          <Flame className="h-3 w-3 fill-[#F58220] text-[#E66510]" />
                          <span>{member.streak}d</span>
                        </div>
                      </div>

                      {/* Weekly XP */}
                      <div
                        className={`font-sans-num text-[13.5px] font-extrabold ${
                          member.isUser ? 'text-[#FFD36B]' : 'text-[#1E2A78]'
                        }`}
                      >
                        {member.xp.toLocaleString()} XP
                      </div>
                    </div>

                    {/* Promotion Zone Divider right after Top 3 */}
                    {isTop3 && member.rank === 3 && (
                      <div className="flex items-center justify-center gap-1.5 bg-[#DCFCE7]/85 py-1 text-[10.5px] font-extrabold tracking-wider text-[#15803D] uppercase">
                        <ArrowUp className="h-3 w-3 stroke-[3]" />
                        <span>{t.promotionZone}</span>
                        <ArrowUp className="h-3 w-3 stroke-[3]" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
};
