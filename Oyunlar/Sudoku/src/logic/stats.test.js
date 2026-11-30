import { describe, it, expect } from 'vitest';
import { emptyStats, applyResult, totals, normalizeStats } from './stats.js';
import { newlyUnlocked, unlockedIds } from './achievements.js';

const win = (o = {}) => ({ difficulty: 'easy', won: true, seconds: 600, mistakes: 1, hintsUsed: 1, ...o });
const loss = (o = {}) => ({ ...win(o), won: false });

describe('istatistikler', () => {
  it('oynanan, kazanılan ve en iyi süreyi tutar', () => {
    let s = applyResult(emptyStats(), win({ seconds: 500 }));
    s = applyResult(s, win({ seconds: 400 }));
    s = applyResult(s, loss({ seconds: 100 }));
    expect(s.levels.easy).toEqual({ played: 3, won: 2, best: 400 });
    expect(totals(s)).toEqual({ played: 3, won: 2, winRate: 67 });
  });

  it('kaybedince seri sıfırlanır, en iyi seri korunur', () => {
    let s = emptyStats();
    for (let i = 0; i < 3; i++) s = applyResult(s, win());
    s = applyResult(s, loss());
    expect(s.streak).toBe(0);
    expect(s.bestStreak).toBe(3);
  });

  it('bozuk/eksik kayıt boş istatistikle tamamlanır', () => {
    expect(normalizeStats(null)).toEqual(emptyStats());
    expect(normalizeStats({ levels: { easy: { played: 2 } } }).levels.easy).toEqual({ played: 2, won: 0, best: null });
  });
});

describe('başarımlar', () => {
  it('ilk galibiyet "İlk Zafer"i açar', () => {
    const before = emptyStats();
    const after = applyResult(before, win());
    expect(newlyUnlocked(before, after).map((a) => a.id)).toContain('first-win');
  });

  it('hatasız, ipucusuz ve hızlı galibiyet ilgili başarımları açar', () => {
    const s = applyResult(emptyStats(), win({ mistakes: 0, hintsUsed: 0, seconds: 120, difficulty: 'hard' }));
    const ids = unlockedIds(s);
    for (const id of ['flawless', 'self-made', 'speedy', 'hard']) expect(ids.has(id)).toBe(true);
  });

  it('kaybetmek başarım açmaz', () => {
    const before = emptyStats();
    expect(newlyUnlocked(before, applyResult(before, loss()))).toEqual([]);
  });
});
