// Başarımlar istatistiklerden türetilir; ayrıca saklanmaz.
import { totals, FAST_SECONDS } from './stats.js';

export const ACHIEVEMENTS = [
  { id: 'first-win', title: 'İlk Zafer', desc: 'İlk bulmacanı çöz.', test: (s) => totals(s).won >= 1 },
  { id: 'flawless', title: 'Kusursuz', desc: 'Hiç hata yapmadan bir bulmaca çöz.', test: (s) => s.noMistakeWins >= 1 },
  { id: 'self-made', title: 'Kendi Başına', desc: 'İpucu kullanmadan bir bulmaca çöz.', test: (s) => s.noHintWins >= 1 },
  {
    id: 'speedy',
    title: 'Hızlı Düşünür',
    desc: `Bir bulmacayı ${FAST_SECONDS / 60} dakikadan kısa sürede çöz.`,
    test: (s) => s.fastWins >= 1,
  },
  { id: 'medium', title: 'Orta Yol', desc: 'Orta seviyede bir bulmaca çöz.', test: (s) => s.levels.medium.won >= 1 },
  { id: 'hard', title: 'Zor Ustası', desc: 'Zor seviyede bir bulmaca çöz.', test: (s) => s.levels.hard.won >= 1 },
  { id: 'streak-3', title: 'Seri', desc: 'Üst üste 3 bulmaca çöz.', test: (s) => s.bestStreak >= 3 },
  { id: 'ten', title: 'Sudoku Tutkunu', desc: 'Toplam 10 bulmaca çöz.', test: (s) => totals(s).won >= 10 },
];

export function unlockedIds(stats) {
  return new Set(ACHIEVEMENTS.filter((a) => a.test(stats)).map((a) => a.id));
}

/** Bu oyunla yeni açılan başarımlar. */
export function newlyUnlocked(before, after) {
  const had = unlockedIds(before);
  return ACHIEVEMENTS.filter((a) => !had.has(a.id) && a.test(after));
}
