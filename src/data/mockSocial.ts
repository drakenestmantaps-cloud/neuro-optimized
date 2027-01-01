export interface LeagueMember {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  xp: number;
  streak: number;
  isUser?: boolean;
  isPro?: boolean;
}

const MOCK_RIVALS: LeagueMember[] = [
  { id: 'r1', name: 'Nadia K.', initials: 'NK', avatarBg: '#FDE68A', xp: 1620, streak: 21, isPro: true },
  { id: 'r2', name: 'Raka Pratama', initials: 'RP', avatarBg: '#C7D2FE', xp: 1545, streak: 16, isPro: true },
  { id: 'r3', name: 'Elena Vance', initials: 'EV', avatarBg: '#FBCFE8', xp: 1490, streak: 14 },
  { id: 'r4', name: 'Kenji Sato', initials: 'KS', avatarBg: '#BAE6FD', xp: 1425, streak: 11 },
  { id: 'r5', name: 'Maya Lin', initials: 'ML', avatarBg: '#BBF7D0', xp: 1360, streak: 9 },
  { id: 'r6', name: 'Dimas Aditya', initials: 'DA', avatarBg: '#DDD6FE', xp: 1280, streak: 8 },
  { id: 'r7', name: 'Sofia Cruz', initials: 'SC', avatarBg: '#FED7AA', xp: 1190, streak: 6 },
];

export function buildIndigoLeague(
  userXp: number,
  userStreak: number,
  userIsPro: boolean,
  youLabel: string
): Array<LeagueMember & { rank: number }> {
  const all: LeagueMember[] = [
    ...MOCK_RIVALS,
    {
      id: 'current-user',
      name: youLabel,
      initials: 'YO',
      avatarBg: '#1E2A78',
      xp: userXp,
      streak: userStreak,
      isUser: true,
      isPro: userIsPro,
    },
  ];

  all.sort((a, b) => b.xp - a.xp);
  return all.map((member, idx) => ({ ...member, rank: idx + 1 }));
}

export function getUserLeagueRank(userXp: number): number {
  const higherCount = MOCK_RIVALS.filter((r) => r.xp > userXp).length;
  return higherCount + 1;
}
