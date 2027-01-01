import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppRoute = '/splash' | '/login' | '/onboarding' | '/home';
export type HomeTab = 'learn' | 'practice' | 'quests' | 'profile';
export type AppLanguage = 'en' | 'id';
export type ProPlan = 'annual' | 'monthly';
export type MascotAvatarId =
  | 'cheer'
  | 'splash'
  | 'welcome'
  | 'binoculars'
  | 'celebrate'
  | 'think';

export const MASCOT_AVATAR_MAP: Record<MascotAvatarId, string> = {
  cheer: '/assets/mascot/mascot-cheer.webp',
  splash: '/assets/mascot/mascot-splash.webp',
  welcome: '/assets/mascot/mascot-welcome.webp',
  binoculars: '/assets/mascot/mascot-binoculars.webp',
  celebrate: '/assets/mascot/mascot-celebrate.webp',
  think: '/assets/mascot/mascot-think.webp',
};

export type LearningGoal =
  | 'work-productivity'
  | 'build-ai-apps'
  | 'creative-workflows'
  | 'career-switch';

export type DailyTargetMinutes = number;

interface NeuroState {
  // User profile & progression
  displayName: string;
  username: string;
  bio: string;
  avatarId: MascotAvatarId;
  avatarBg: string;
  customAvatarDataUrl: string | null;
  streak: number;
  xp: number;
  hearts: number;
  maxHearts: number;
  lastStreakLessonDate: string | null;
  lastCheckInDate: string | null;

  // Preferences
  language: AppLanguage;
  soundEnabled: boolean;
  hapticsEnabled: boolean;

  // Monetization / Neuro Pro
  isPro: boolean;
  proPlan: ProPlan | null;

  // Onboarding
  authProvider: 'apple' | 'google' | 'guest' | null;
  selectedGoals: LearningGoal[];
  dailyTargetMinutes: DailyTargetMinutes;
  hasCompletedOnboarding: boolean;

  // Learning path & daily quests state
  completedLessonIds: string[];
  currentLessonId: string;
  activeTab: HomeTab;
  dailyStatsDate: string;
  claimedQuestIds: string[];
  dailyLessonsCompleted: number;
  dailyExercisesCompleted: number;
  dailyXpEarned: number;

  // Actions
  updateProfile: (patch: {
    displayName?: string;
    username?: string;
    bio?: string;
    avatarId?: MascotAvatarId;
    avatarBg?: string;
    customAvatarDataUrl?: string | null;
  }) => void;
  setLanguage: (lang: AppLanguage) => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setHapticsEnabled: (enabled: boolean) => void;
  toggleHaptics: () => void;
  activateProTrial: (plan: ProPlan) => void;
  setAuthProvider: (provider: 'apple' | 'google' | 'guest') => void;
  toggleGoal: (goal: LearningGoal) => void;
  selectAllGoals: (goals: LearningGoal[]) => void;
  setDailyTargetMinutes: (minutes: DailyTargetMinutes) => void;
  completeOnboarding: () => void;
  setActiveTab: (tab: HomeTab) => void;
  decrementHeart: () => void;
  refillHearts: () => void;
  dailyCheckIn: () => boolean;
  claimQuest: (questId: string, xpReward: number) => void;
  completeLesson: (
    lessonId: string,
    nextLessonId: string | null,
    xpAward: number,
    options?: { isDrill?: boolean }
  ) => {
    streakIncremented: boolean;
    newlyUnlockedId: string | null;
  };
  resetDemoFlow: () => void;
  resetDemoProgress: () => void;
}

export function getLocalDayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getFreshDaily(
  s: Pick<
    NeuroState,
    | 'dailyStatsDate'
    | 'claimedQuestIds'
    | 'dailyLessonsCompleted'
    | 'dailyExercisesCompleted'
    | 'dailyXpEarned'
  >,
  today: string
) {
  if (s.dailyStatsDate === today) {
    return {
      dailyStatsDate: today,
      claimedQuestIds: s.claimedQuestIds,
      dailyLessonsCompleted: s.dailyLessonsCompleted,
      dailyExercisesCompleted: s.dailyExercisesCompleted,
      dailyXpEarned: s.dailyXpEarned,
    };
  }
  return {
    dailyStatsDate: today,
    claimedQuestIds: [] as string[],
    dailyLessonsCompleted: 0,
    dailyExercisesCompleted: 0,
    dailyXpEarned: 0,
  };
}

function createInitialProgressState() {
  return {
    streak: 0,
    xp: 0,
    hearts: 5,
    maxHearts: 5,
    lastStreakLessonDate: null as string | null,
    lastCheckInDate: null as string | null,
    isPro: false,
    proPlan: null as ProPlan | null,
    completedLessonIds: [] as string[],
    currentLessonId: 'u1-l1',
    dailyStatsDate: getLocalDayKey(),
    claimedQuestIds: [] as string[],
    dailyLessonsCompleted: 0,
    dailyExercisesCompleted: 0,
    dailyXpEarned: 0,
  };
}

export const useNeuroStore = create<NeuroState>()(
  persist(
    (set, get) => ({
      ...createInitialProgressState(),
      displayName: '',
      username: 'neuro_learner',
      bio: '',
      avatarId: 'cheer',
      avatarBg: '#EFEBF9',
      customAvatarDataUrl: null,
      language: 'en',
      soundEnabled: true,
      hapticsEnabled: true,
      authProvider: null,
      selectedGoals: [],
      dailyTargetMinutes: 10,
      hasCompletedOnboarding: false,
      activeTab: 'learn',

      updateProfile: (patch) =>
        set((s) => ({
          displayName:
            patch.displayName !== undefined ? patch.displayName.slice(0, 24) : s.displayName,
          username:
            patch.username !== undefined
              ? patch.username.replace(/^@+/, '').replace(/\s+/g, '_').slice(0, 20)
              : s.username,
          bio: patch.bio !== undefined ? patch.bio.slice(0, 80) : s.bio,
          avatarId: patch.avatarId ?? s.avatarId,
          avatarBg: patch.avatarBg ?? s.avatarBg,
          customAvatarDataUrl:
            patch.customAvatarDataUrl !== undefined
              ? patch.customAvatarDataUrl
              : s.customAvatarDataUrl,
        })),
      setLanguage: (language) => set({ language }),
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
      toggleHaptics: () => set((s) => ({ hapticsEnabled: !s.hapticsEnabled })),
      activateProTrial: (plan) =>
        set((s) => ({
          isPro: true,
          proPlan: plan,
          hearts: s.maxHearts,
        })),
      setAuthProvider: (provider) => set({ authProvider: provider }),
      toggleGoal: (goal) =>
        set((s) => {
          const current = Array.isArray(s.selectedGoals) ? s.selectedGoals : [];
          const exists = current.includes(goal);
          return {
            selectedGoals: exists
              ? current.filter((g) => g !== goal)
              : [...current, goal],
          };
        }),
      selectAllGoals: (goals) => set({ selectedGoals: goals }),
      setDailyTargetMinutes: (minutes) =>
        set({ dailyTargetMinutes: Math.max(5, Math.min(60, Math.round(minutes))) }),
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      decrementHeart: () =>
        set((s) => {
          if (s.isPro) return s; // Unlimited Hearts for Neuro Pro
          return { hearts: Math.max(0, s.hearts - 1) };
        }),
      refillHearts: () => set((s) => ({ hearts: s.maxHearts })),
      dailyCheckIn: () => {
        const state = get();
        const today = getLocalDayKey();
        if (state.lastCheckInDate === today || state.lastStreakLessonDate === today) {
          return false;
        }
        const daily = getFreshDaily(state, today);
        set({
          ...daily,
          streak: state.streak + 1,
          xp: state.xp + 10,
          dailyXpEarned: daily.dailyXpEarned + 10,
          lastCheckInDate: today,
          lastStreakLessonDate: today,
        });
        return true;
      },
      claimQuest: (questId, xpReward) =>
        set((s) => {
          const today = getLocalDayKey();
          const daily = getFreshDaily(s, today);
          if (daily.claimedQuestIds.includes(questId)) return s;
          return {
            ...daily,
            claimedQuestIds: [...daily.claimedQuestIds, questId],
            xp: s.xp + xpReward,
            dailyXpEarned: daily.dailyXpEarned + xpReward,
          };
        }),
      completeLesson: (lessonId, nextLessonId, xpAward, options) => {
        const state = get();
        const today = getLocalDayKey();
        const daily = getFreshDaily(state, today);
        const isDrill = Boolean(options?.isDrill);

        const alreadyCompleted = state.completedLessonIds.includes(lessonId);
        const updatedCompleted =
          isDrill || alreadyCompleted
            ? state.completedLessonIds
            : [...state.completedLessonIds, lessonId];

        const shouldAdvanceCurrent =
          !isDrill && state.currentLessonId === lessonId && nextLessonId !== null;
        const nextCurrent = shouldAdvanceCurrent
          ? nextLessonId
          : state.currentLessonId;

        const streakIncremented = state.lastStreakLessonDate !== today;

        set({
          ...daily,
          xp: state.xp + xpAward,
          streak: streakIncremented ? state.streak + 1 : state.streak,
          lastStreakLessonDate: today,
          completedLessonIds: updatedCompleted,
          currentLessonId: nextCurrent,
          hearts: Math.max(state.hearts, 1),
          dailyLessonsCompleted: daily.dailyLessonsCompleted + 1,
          dailyExercisesCompleted: daily.dailyExercisesCompleted + 4,
          dailyXpEarned: daily.dailyXpEarned + xpAward,
        });

        return {
          streakIncremented,
          newlyUnlockedId: shouldAdvanceCurrent ? nextLessonId : null,
        };
      },
      resetDemoFlow: () =>
        set({
          hasCompletedOnboarding: false,
          selectedGoals: [],
          activeTab: 'learn',
        }),
      resetDemoProgress: () =>
        set({
          ...createInitialProgressState(),
          selectedGoals: [],
        }),
    }),
    {
      name: 'neuro-phase3-store-v2',
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const today = getLocalDayKey();
        if (state.dailyStatsDate !== today) {
          useNeuroStore.setState(getFreshDaily(state, today));
        }
      },
    }
  )
);
