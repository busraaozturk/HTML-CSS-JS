import { useCallback, useRef, useState } from 'react';
import { applyResult, emptyStats, normalizeStats } from '../logic/stats.js';
import { newlyUnlocked } from '../logic/achievements.js';

const STATS_KEY = 'sudoku.stats';

function load() {
  try {
    return normalizeStats(JSON.parse(localStorage.getItem(STATS_KEY)));
  } catch {
    return emptyStats();
  }
}

function save(stats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    /* depolama kapalıysa sadece bu oturumda tutulur */
  }
}

/** İstatistikleri tarayıcıda saklar. record() bu oyunla açılan yeni başarımları döner. */
export function useStats() {
  const [stats, setStats] = useState(load);
  const ref = useRef(stats);

  const record = useCallback((result) => {
    const before = ref.current;
    const after = applyResult(before, result);
    ref.current = after;
    setStats(after);
    save(after);
    return newlyUnlocked(before, after);
  }, []);

  const resetStats = useCallback(() => {
    const fresh = emptyStats();
    ref.current = fresh;
    setStats(fresh);
    save(fresh);
  }, []);

  return { stats, record, resetStats };
}
