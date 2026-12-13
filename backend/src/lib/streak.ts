const DEFAULT_TZ = 'Asia/Jakarta';

export function getTodayIsoDate(timeZone = process.env.APP_TZ || DEFAULT_TZ): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // YYYY-MM-DD
}

function parseIsoDayUtc(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, (m ?? 1) - 1, d ?? 1);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const msPerDay = 86_400_000;
  return Math.round((parseIsoDayUtc(toIso) - parseIsoDayUtc(fromIso)) / msPerDay);
}

/**
 * Menghitung streak yang ditampilkan saat GET stats:
 * Jika user melewatkan > 1 hari sejak `lastActiveDate`, streak aktif menjadi 0.
 */
export function computeEffectiveStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  todayIso = getTodayIsoDate(),
): number {
  if (!lastActiveDate || currentStreak <= 0) return 0;
  const diff = diffDaysIso(lastActiveDate, todayIso);
  if (diff <= 1) return currentStreak;
  return 0;
}

/**
 * Menghitung pembaruan streak saat menyelesaikan lesson hari ini.
 */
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
    // Sudah belajar hari ini: pertahankan streak (minimal 1)
    const safe = Math.max(1, currentStreak);
    return {
      nextStreak: safe,
      incremented: currentStreak === 0,
      nextLastActiveDate: todayIso,
    };
  }

  if (diff === 1) {
    // Kemarin aktif -> streak naik +1!
    return {
      nextStreak: Math.max(0, currentStreak) + 1,
      incremented: true,
      nextLastActiveDate: todayIso,
    };
  }

  // Terputus (> 1 hari) -> mulai ulang dari 1
  return {
    nextStreak: 1,
    incremented: true,
    nextLastActiveDate: todayIso,
  };
}
