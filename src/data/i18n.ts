import { useNeuroStore, type AppLanguage } from '../store/useNeuroStore';

export interface Translations {
  // Navigation & Top Bar
  navLearn: string;
  navPractice: string;
  navQuests: string;
  navProfile: string;
  soundOn: string;
  soundOff: string;
  startPill: string;
  lessonOf: (cur: number, total: number) => string;
  completeActiveToUnlock: string;
  practiceAgain: string;
  startLesson: string;

  // Lesson Runner
  checkAnswer: string;
  completeExercise: string;
  continueBtn: string;
  finishLesson: string;
  tryAgainBtn: string;
  spotOn: string;
  brilliantFinish: string;
  notQuiteYet: string;
  minusOneHeart: string;
  outOfHearts: string;
  outOfHeartsDesc: string;
  refillHeartsBtn: string;
  lessonCompleteTitle: string;
  lessonCompleteSub: string;
  earnedLabel: string;
  dayStreakLabel: string;
  accuracyLabel: string;
  unlockedNextLabel: string;
  continueToPath: string;
  unlimitedHeartsLabel: string;

  // Practice Tab
  practiceTitle: string;
  practiceSubtitle: string;
  dailyDrillBadge: string;
  dailyDrillTitle: string;
  dailyDrillDesc: string;
  startDrillBtn: string;
  formulaVaultTitle: string;
  formulaVaultSub: string;
  copyPromptBtn: string;
  copiedToast: string;
  weakSpotsTitle: string;
  weakSpotsDesc: string;
  weakSpotsCtaFree: string;
  weakSpotsCtaPro: string;

  // Quests & Leaderboard Tab
  questsTabLabel: string;
  leagueTabLabel: string;
  dailyQuestsHeading: string;
  dailyQuestsSub: string;
  claimRewardBtn: (xp: number) => string;
  claimedBadge: string;
  inProgressBadge: string;
  leagueName: string;
  leagueSub: string;
  leagueTimeLeft: string;
  promotionZone: string;
  youLabel: string;

  // Profile & Settings Tab
  profileTitle: string;
  learnerRole: string;
  editProfileBtn: string;
  editProfileTitle: string;
  uploadPhotoBtn: string;
  removePhotoBtn: string;
  orPickMascot: string;
  avatarBgLabel: string;
  displayNameLabel: string;
  displayNamePlaceholder: string;
  usernameLabel: string;
  bioLabel: string;
  bioPlaceholder: string;
  saveProfileBtn: string;
  profileSavedToast: string;
  levelPrefix: string;
  totalXpLabel: string;
  leagueRankLabel: string;
  lessonsDoneLabel: string;
  proBannerTitle: string;
  proBannerDesc: string;
  proBannerCta: string;
  proActiveTitle: string;
  proActiveDesc: string;
  streakCalendarTitle: string;
  streakCalendarSub: (days: number) => string;
  streakCheckInBtn: string;
  streakCheckedInBtn: string;
  streakCheckInToast: string;
  skillMasteryTitle: string;
  achievementsTitle: string;
  settingsTitle: string;
  languageLabel: string;
  languageDesc: string;
  dialSfxLabel: string;
  dialSfxDesc: string;
  hapticsLabel: string;
  hapticsDesc: string;
  replayIntroBtn: string;
  resetDemoBtn: string;
  resetDemoToast: string;

  // Neuro Pro Modal
  proBadge: string;
  proHeadline: string;
  proSubheadline: string;
  annualPlan: string;
  monthlyPlan: string;
  save50Badge: string;
  bestValueBadge: string;
  perMonth: string;
  billedAnnually: string;
  billedMonthly: string;
  freeCol: string;
  proCol: string;
  startTrialCta: string;
  activatingTrial: string;
  trialFinePrint: string;
  proActivatedToast: string;
  proAlreadyTitle: string;
  proAlreadyDesc: string;
  awesomeBtn: string;
}

const EN: Translations = {
  navLearn: 'Learn',
  navPractice: 'Practice',
  navQuests: 'Quests',
  navProfile: 'Profile',
  soundOn: 'Sound On',
  soundOff: 'Sound Off',
  startPill: 'START',
  lessonOf: (cur, total) => `Lesson ${cur} of ${total}`,
  completeActiveToUnlock: 'Complete your active lesson first to unlock',
  practiceAgain: 'Practice Lesson Again (+25 XP)',
  startLesson: 'Start Lesson',

  checkAnswer: 'Check Answer',
  completeExercise: 'Complete Exercise',
  continueBtn: 'Continue',
  finishLesson: 'Finish Lesson',
  tryAgainBtn: 'Got it · Try Again',
  spotOn: 'Spot On!',
  brilliantFinish: 'Brilliant Finish!',
  notQuiteYet: 'Not quite yet!',
  minusOneHeart: '-1 Heart',
  outOfHearts: 'OUT OF HEARTS!',
  outOfHeartsDesc: 'No worries — grab a free refill or unlock Unlimited Hearts with Pro.',
  refillHeartsBtn: 'Refill 5 Hearts',
  lessonCompleteTitle: 'LESSON COMPLETE!',
  lessonCompleteSub: 'Your AI prompting skills just leveled up.',
  earnedLabel: 'Earned',
  dayStreakLabel: 'Day Streak',
  accuracyLabel: 'Accuracy',
  unlockedNextLabel: 'Unlocked next:',
  continueToPath: 'Continue to Learning Path',
  unlimitedHeartsLabel: 'Unlimited',

  practiceTitle: 'PRACTICE & VAULT',
  practiceSubtitle: 'Sharpen daily prompt drills and copy proven AI formulas.',
  dailyDrillBadge: 'DAILY CHALLENGE · +50 XP',
  dailyDrillTitle: 'Daily Prompt Drill',
  dailyDrillDesc: '4 rapid-fire exercises covering Role Prompting & anti-hallucination.',
  startDrillBtn: 'Start Daily Drill',
  formulaVaultTitle: 'Prompt Formula Vault',
  formulaVaultSub: 'Tap any framework to expand & copy',
  copyPromptBtn: 'Copy Prompt',
  copiedToast: 'Prompt copied to clipboard!',
  weakSpotsTitle: 'Review Weak Spots',
  weakSpotsDesc: 'Targeted drills generated from mistakes & edge-case prompts.',
  weakSpotsCtaFree: 'Unlock with Neuro Pro',
  weakSpotsCtaPro: 'Start Weak-Spot Drill',

  questsTabLabel: 'Daily Quests',
  leagueTabLabel: 'Indigo League',
  dailyQuestsHeading: 'DAILY QUESTS',
  dailyQuestsSub: 'Complete goals today to claim bonus Amber XP chests.',
  claimRewardBtn: (xp) => `Claim +${xp} XP`,
  claimedBadge: 'Claimed',
  inProgressBadge: 'In Progress',
  leagueName: 'INDIGO LEAGUE',
  leagueSub: 'Top 3 advance to Obsidian League',
  leagueTimeLeft: '4d 12h left',
  promotionZone: 'Promotion Zone',
  youLabel: 'You',

  profileTitle: 'PROFILE',
  learnerRole: 'Prompt Architect',
  editProfileBtn: 'Edit Profile',
  editProfileTitle: 'EDIT PROFILE',
  uploadPhotoBtn: 'Upload Photo',
  removePhotoBtn: 'Use Mascot',
  orPickMascot: 'Or choose a Neuro mascot',
  avatarBgLabel: 'Avatar Backdrop',
  displayNameLabel: 'Display Name',
  displayNamePlaceholder: 'Your name',
  usernameLabel: 'Username',
  bioLabel: 'Bio',
  bioPlaceholder: 'Building AI skills every day...',
  saveProfileBtn: 'Save Changes',
  profileSavedToast: 'Profile updated!',
  levelPrefix: 'LVL',
  totalXpLabel: 'Total XP',
  leagueRankLabel: 'League Rank',
  lessonsDoneLabel: 'Lessons',
  proBannerTitle: 'Upgrade to Neuro Pro',
  proBannerDesc: 'Unlimited Hearts ∞, AI Sandbox Pro & 2× Streak Freeze/mo.',
  proBannerCta: 'Try 7 Days Free',
  proActiveTitle: 'Neuro Pro Active',
  proActiveDesc: 'Unlimited Hearts ∞, Pro Vault & Streak Protection unlocked.',
  streakCalendarTitle: '12-Day Streak Calendar',
  streakCalendarSub: (days) => `${days} days burning strong`,
  streakCheckInBtn: 'Check In · Light Up Streak',
  streakCheckedInBtn: 'Streak Lit Today!',
  streakCheckInToast: 'Streak lit! +1 Day Streak & +10 XP',
  skillMasteryTitle: 'AI Skill Mastery',
  achievementsTitle: 'Achievement Badges',
  settingsTitle: 'Settings',
  languageLabel: 'Language',
  languageDesc: 'Switch interface between English & Bahasa Indonesia',
  dialSfxLabel: 'Dial Mechanical SFX',
  dialSfxDesc: 'Watch-tick clicks & chime audio feedback',
  hapticsLabel: 'Tactile Haptics',
  hapticsDesc: 'Subtle vibration on ticks and answers',
  replayIntroBtn: 'Replay Splash & Onboarding',
  resetDemoBtn: 'Reset Demo Progress',
  resetDemoToast: 'Demo progress reset to clean initial state!',

  proBadge: 'NEURO PRO',
  proHeadline: 'MASTER AI FASTER.',
  proSubheadline: 'Learn without interruptions and unlock pro prompt workflows.',
  annualPlan: 'Annual',
  monthlyPlan: 'Monthly',
  save50Badge: 'SAVE 50%',
  bestValueBadge: 'BEST VALUE',
  perMonth: '/mo',
  billedAnnually: '$59.88 billed yearly · Cancel anytime',
  billedMonthly: '$9.99 billed monthly · Cancel anytime',
  freeCol: 'Free',
  proCol: 'Pro',
  startTrialCta: 'Start 7-Day Free Trial',
  activatingTrial: 'Activating Neuro Pro...',
  trialFinePrint: 'Mock checkout · $0 charged today for Phase 3 demo',
  proActivatedToast: 'Welcome to Neuro Pro! Unlimited Hearts ∞ unlocked.',
  proAlreadyTitle: 'YOU ARE NEURO PRO!',
  proAlreadyDesc: 'All premium AI drills, Unlimited Hearts ∞, and certificates are active.',
  awesomeBtn: 'Awesome!',
};

const ID: Translations = {
  navLearn: 'Belajar',
  navPractice: 'Latihan',
  navQuests: 'Misi',
  navProfile: 'Profil',
  soundOn: 'Suara Aktif',
  soundOff: 'Suara Mati',
  startPill: 'MULAI',
  lessonOf: (cur, total) => `Pelajaran ${cur} dari ${total}`,
  completeActiveToUnlock: 'Selesaikan pelajaran aktif dulu untuk membuka',
  practiceAgain: 'Latihan Ulang (+25 XP)',
  startLesson: 'Mulai Pelajaran',

  checkAnswer: 'Periksa Jawaban',
  completeExercise: 'Selesaikan Latihan',
  continueBtn: 'Lanjut',
  finishLesson: 'Selesai',
  tryAgainBtn: 'Paham · Coba Lagi',
  spotOn: 'Tepat Sekali!',
  brilliantFinish: 'Penutup Brilian!',
  notQuiteYet: 'Sedikit lagi!',
  minusOneHeart: '-1 Nyawa',
  outOfHearts: 'NYAWA HABIS!',
  outOfHeartsDesc: 'Tenang — isi ulang gratis atau buka Nyawa Tanpa Batas dengan Pro.',
  refillHeartsBtn: 'Isi Ulang 5 Nyawa',
  lessonCompleteTitle: 'PELAJARAN SELESAI!',
  lessonCompleteSub: 'Kemampuan AI prompting kamu baru saja naik level.',
  earnedLabel: 'Didapat',
  dayStreakLabel: 'Hari Streak',
  accuracyLabel: 'Akurasi',
  unlockedNextLabel: 'Terbuka berikutnya:',
  continueToPath: 'Kembali ke Jalur Belajar',
  unlimitedHeartsLabel: 'Tanpa Batas',

  practiceTitle: 'LATIHAN & FORMULA',
  practiceSubtitle: 'Asah latihan prompt harian dan salin formula AI siap pakai.',
  dailyDrillBadge: 'TANTANGAN HARIAN · +50 XP',
  dailyDrillTitle: 'Latihan Prompt Harian',
  dailyDrillDesc: '4 latihan kilat Role Prompting & pencegahan halusinasi AI.',
  startDrillBtn: 'Mulai Latihan Harian',
  formulaVaultTitle: 'Brankas Formula Prompt',
  formulaVaultSub: 'Ketuk framework untuk buka & salin',
  copyPromptBtn: 'Salin Prompt',
  copiedToast: 'Prompt berhasil disalin!',
  weakSpotsTitle: 'Latihan Titik Lemah',
  weakSpotsDesc: 'Latihan khusus berdasarkan kesalahan & kasus prompt tersulit.',
  weakSpotsCtaFree: 'Buka dengan Neuro Pro',
  weakSpotsCtaPro: 'Mulai Latihan Fokus',

  questsTabLabel: 'Misi Harian',
  leagueTabLabel: 'Liga Indigo',
  dailyQuestsHeading: 'MISI HARIAN',
  dailyQuestsSub: 'Selesaikan target hari ini untuk klaim bonus peti XP.',
  claimRewardBtn: (xp) => `Klaim +${xp} XP`,
  claimedBadge: 'Diklaim',
  inProgressBadge: 'Berjalan',
  leagueName: 'LIGA INDIGO',
  leagueSub: 'Top 3 naik ke Liga Obsidian',
  leagueTimeLeft: '4h 12j lagi',
  promotionZone: 'Zona Promosi',
  youLabel: 'Kamu',

  profileTitle: 'PROFIL',
  learnerRole: 'Arsitek Prompt',
  editProfileBtn: 'Edit Profil',
  editProfileTitle: 'EDIT PROFIL',
  uploadPhotoBtn: 'Upload Foto',
  removePhotoBtn: 'Pakai Maskot',
  orPickMascot: 'Atau pilih maskot Neuro',
  avatarBgLabel: 'Warna Latar Avatar',
  displayNameLabel: 'Nama Tampilan',
  displayNamePlaceholder: 'Nama kamu',
  usernameLabel: 'Username',
  bioLabel: 'Bio',
  bioPlaceholder: 'Belajar skill AI setiap hari...',
  saveProfileBtn: 'Simpan Perubahan',
  profileSavedToast: 'Profil berhasil diperbarui!',
  levelPrefix: 'LVL',
  totalXpLabel: 'Total XP',
  leagueRankLabel: 'Peringkat',
  lessonsDoneLabel: 'Pelajaran',
  proBannerTitle: 'Upgrade ke Neuro Pro',
  proBannerDesc: 'Nyawa Tanpa Batas ∞, AI Sandbox Pro & 2× Streak Freeze/bln.',
  proBannerCta: 'Coba 7 Hari Gratis',
  proActiveTitle: 'Neuro Pro Aktif',
  proActiveDesc: 'Nyawa Tanpa Batas ∞, Latihan Pro & Perlindungan Streak aktif.',
  streakCalendarTitle: 'Kalender Streak 12 Hari',
  streakCalendarSub: (days) => `${days} hari konsisten menyala`,
  streakCheckInBtn: 'Hadir Hari Ini · Nyalain Streak',
  streakCheckedInBtn: 'Streak Hari Ini Menyala!',
  streakCheckInToast: 'Streak menyala! +1 Hari Streak & +10 XP',
  skillMasteryTitle: 'Penguasaan Skill AI',
  achievementsTitle: 'Lencana Pencapaian',
  settingsTitle: 'Pengaturan',
  languageLabel: 'Bahasa',
  languageDesc: 'Ganti antarmuka antara English & Bahasa Indonesia',
  dialSfxLabel: 'Suara Mekanis Dial',
  dialSfxDesc: 'Bunyi tek-tek jam & efek suara kuis',
  hapticsLabel: 'Getaran Haptik',
  hapticsDesc: 'Getaran halus saat memutar dial & menjawab',
  replayIntroBtn: 'Putar Ulang Splash & Onboarding',
  resetDemoBtn: 'Reset Progres Demo',
  resetDemoToast: 'Progres demo dikembalikan ke kondisi awal!',

  proBadge: 'NEURO PRO',
  proHeadline: 'KUASAI AI LEBIH CEPAT.',
  proSubheadline: 'Belajar tanpa batas nyawa dan buka workflow prompt pro.',
  annualPlan: 'Tahunan',
  monthlyPlan: 'Bulanan',
  save50Badge: 'HEMAT 50%',
  bestValueBadge: 'PALING HEMAT',
  perMonth: '/bln',
  billedAnnually: '$59.88 ditagih tahunan · Batal kapan saja',
  billedMonthly: '$9.99 ditagih bulanan · Batal kapan saja',
  freeCol: 'Gratis',
  proCol: 'Pro',
  startTrialCta: 'Mulai Uji Coba 7 Hari Gratis',
  activatingTrial: 'Mengaktifkan Neuro Pro...',
  trialFinePrint: 'Checkout simulasi · $0 ditagih hari ini untuk demo Phase 3',
  proActivatedToast: 'Selamat datang di Neuro Pro! Nyawa Tanpa Batas ∞ aktif.',
  proAlreadyTitle: 'KAMU SUDAH NEURO PRO!',
  proAlreadyDesc: 'Semua latihan premium, Nyawa Tanpa Batas ∞, dan sertifikat aktif.',
  awesomeBtn: 'Mantap!',
};

const DICTIONARIES: Record<AppLanguage, Translations> = {
  en: EN,
  id: ID,
};

export function useT(): Translations {
  const lang = useNeuroStore((s) => s.language);
  return DICTIONARIES[lang] ?? EN;
}
