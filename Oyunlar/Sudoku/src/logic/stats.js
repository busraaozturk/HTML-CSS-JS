// Oyun istatistikleri — saf fonksiyonlar. Tarayıcıda saklama işini useStats hook'u yapar.

export const LEVELS = ['easy', 'medium', 'hard'];
export const FAST_SECONDS = 5 * 60; // "hızlı" sayılan çözüm süresi

export function emptyStats() {
  return {
    levels: Object.fromEntries(LEVELS.map((l) => [l, { played: 0, won: 0, best: null }])),
    streak: 0, // üst üste kazanılan oyun
    bestStreak: 0,
    noMistakeWins: 0,
    noHintWins: 0,
    fastWins: 0,
  };
}

/** Kaydedilmiş (eski/bozuk olabilecek) veriyi güvenli biçimde tamamlar. */
export function normalizeStats(raw) {
  const base = emptyStats();
  if (!raw || typeof raw !== 'object') return base;
  const levels = { ...base.levels };
  for (const l of LEVELS) levels[l] = { ...base.levels[l], ...(raw.levels?.[l] ?? {}) };
  return { ...base, ...raw, levels };
}

/**
 * Biten bir oyunu istatistiklere işler.
 * @param {{difficulty: string, won: boolean, seconds: number, mistakes: number, hintsUsed: number}} result
 */
export function applyResult(stats, { difficulty, won, seconds, mistakes, hintsUsed }) {
  const level = stats.levels[difficulty];
  const nextLevel = {
    played: level.played + 1,
    won: level.won + (won ? 1 : 0),
    best: won && (level.best === null || seconds < level.best) ? seconds : level.best,
  };
  const streak = won ? stats.streak + 1 : 0;
  return {
    ...stats,
    levels: { ...stats.levels, [difficulty]: nextLevel },
    streak,
    bestStreak: Math.max(stats.bestStreak, streak),
    noMistakeWins: stats.noMistakeWins + (won && mistakes === 0 ? 1 : 0),
    noHintWins: stats.noHintWins + (won && hintsUsed === 0 ? 1 : 0),
    fastWins: stats.fastWins + (won && seconds < FAST_SECONDS ? 1 : 0),
  };
}

export function totals(stats) {
  let played = 0;
  let won = 0;
  for (const l of LEVELS) {
    played += stats.levels[l].played;
    won += stats.levels[l].won;
  }
  return { played, won, winRate: played === 0 ? 0 : Math.round((won / played) * 100) };
}
