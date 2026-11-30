// Oyunu kaydet / devam et — saf fonksiyonlar + localStorage yardımcıları.
// Kayıt bozuk, eski ya da elle değiştirilmişse hiç yüklenmez (yeni oyun açılır).
import { CELL_COUNT, DIFFICULTIES } from './sudoku.js';

export const SAVE_KEY = 'sudoku.save';
const VERSION = 1;
const MAX_HISTORY = 300; // çok uzun oyunlarda kayıt şişmesin
const MAX_HINTS = 3;
const MAX_MISTAKES = 3;

const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const isGrid = (a, max) => Array.isArray(a) && a.length === CELL_COUNT && a.every((v) => isInt(v, 0, max));

/** Kaydedilecek veriyi hazırlar. */
export function serializeGame({ difficulty, game, seconds, status }) {
  const snap = (entries) => entries.slice(-MAX_HISTORY).map(({ board, notes, index }) => ({ board, notes, index }));
  return {
    version: VERSION,
    difficulty,
    seconds,
    started: status !== 'ready',
    game: {
      puzzle: game.puzzle,
      solution: game.solution,
      board: game.board,
      notes: game.notes,
      hintsUsed: game.hintsUsed,
      mistakes: game.mistakes,
      hint: game.hint,
      past: snap(game.past),
      future: snap(game.future),
    },
  };
}

function validSnapshot(s, puzzle) {
  return (
    s &&
    isGrid(s.board, 9) &&
    isGrid(s.notes, 511) &&
    (s.index === null || isInt(s.index, 0, CELL_COUNT - 1)) &&
    s.board.every((v, i) => puzzle[i] === 0 || v === puzzle[i])
  );
}

function validHint(h) {
  return (
    h &&
    isInt(h.index, 0, CELL_COUNT - 1) &&
    isInt(h.value, 1, 9) &&
    (h.wrongValue === null || isInt(h.wrongValue, 1, 9)) &&
    typeof h.onlyOption === 'boolean'
  );
}

/**
 * Kaydı doğrular. Geçerliyse { difficulty, seconds, started, game } döner, değilse null.
 * Geri al / ileri al geçmişi ya da ipucu bozuksa oyun yine yüklenir, sadece onlar atılır.
 */
export function parseSave(data) {
  if (!data || data.version !== VERSION) return null;
  const { difficulty, seconds, started, game: g } = data;
  if (!(difficulty in DIFFICULTIES) || !isInt(seconds, 0, 359999) || typeof started !== 'boolean' || !g) return null;
  if (!isGrid(g.puzzle, 9) || !isGrid(g.solution, 9) || !isGrid(g.board, 9) || !isGrid(g.notes, 511)) return null;
  if (g.solution.includes(0)) return null;
  // Başta verilen rakamlar çözümle ve tahtayla uyuşmalı
  for (let i = 0; i < CELL_COUNT; i++) {
    if (g.puzzle[i] !== 0 && (g.puzzle[i] !== g.solution[i] || g.board[i] !== g.puzzle[i])) return null;
  }
  // Bitmiş oyun (3 hata) kaydedilmez; böyle bir kayıt varsa geçersizdir
  if (!isInt(g.hintsUsed, 0, MAX_HINTS) || !isInt(g.mistakes, 0, MAX_MISTAKES - 1)) return null;

  const history = (list) =>
    Array.isArray(list) && list.every((s) => validSnapshot(s, g.puzzle)) ? list : null;
  const past = history(g.past);
  const future = history(g.future);
  const historyOk = past !== null && future !== null;

  return {
    difficulty,
    seconds,
    started,
    game: {
      puzzle: g.puzzle,
      solution: g.solution,
      board: g.board,
      notes: g.notes,
      hintsUsed: g.hintsUsed,
      mistakes: g.mistakes,
      hint: validHint(g.hint) ? g.hint : null,
      past: historyOk ? past : [],
      future: historyOk ? future : [],
    },
  };
}

/* ---------------- localStorage ---------------- */

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? parseSave(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function writeSave(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(serializeGame(state)));
  } catch {
    /* depolama kapalı ya da dolu: oyun kaydedilmeden devam eder */
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* sessizce geç */
  }
}
