const DEFAULT_TZ = 'Asia/Jakarta';

export function getTodayIsoDate(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: DEFAULT_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function parseIsoDayUtc(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, (m ?? 1) - 1, d ?? 1);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  return Math.round((parseIsoDayUtc(toIso) - parseIsoDayUtc(fromIso)) / 86_400_000);
}

export function computeEffectiveStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  todayIso = getTodayIsoDate(),
): number {
  if (!lastActiveDate || currentStreak <= 0) return 0;
  return diffDaysIso(lastActiveDate, todayIso) <= 1 ? currentStreak : 0;
}

export function computeUpdatedStreakOnComplete(
  currentStreak: number,
  lastActiveDate: string | null,
  todayIso = getTodayIsoDate(),
): { nextStreak: number; incremented: boolean; nextLastActiveDate: string } {
  if (!lastActiveDate) {
    return { nextStreak: 1, incremented: true, nextLastActiveDate: todayIso };
  }
  const diff = diffDaysIso(lastActiveDate, todayIso);
  if (diff <= 0) {
    return {
      nextStreak: Math.max(1, currentStreak),
      incremented: currentStreak === 0,
      nextLastActiveDate: todayIso,
    };
  }
  if (diff === 1) {
    return {
      nextStreak: Math.max(0, currentStreak) + 1,
      incremented: true,
      nextLastActiveDate: todayIso,
    };
  }
  return { nextStreak: 1, incremented: true, nextLastActiveDate: todayIso };
}
