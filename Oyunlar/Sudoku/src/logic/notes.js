// Not (kalem) modu — saf fonksiyonlar.
// Her hücrenin notları bir bit maskesi olarak tutulur: 1. bit = rakam 1, ..., 9. bit = rakam 9.
import { CELL_COUNT, PEERS } from './sudoku.js';

export const emptyNotes = () => new Array(CELL_COUNT).fill(0);

const bit = (digit) => 1 << (digit - 1);

export function hasNote(mask, digit) {
  return (mask & bit(digit)) !== 0;
}

/** Hücredeki notların rakam listesi (artan sırada). */
export function noteDigits(mask) {
  const digits = [];
  for (let d = 1; d <= 9; d++) if (hasNote(mask, d)) digits.push(d);
  return digits;
}

/** Hücreye notu ekler; zaten varsa siler. Dolu hücreye not eklenmez. */
export function toggleNote(board, notes, index, digit) {
  if (board[index] !== 0) return { board, notes };
  const next = [...notes];
  next[index] ^= bit(digit);
  return { board, notes: next };
}

/**
 * Hücreye rakam yazar. Aynı satır/sütun/kutudaki hücrelerin notlarından
 * bu rakam otomatik silinir (artık oraya gelemez).
 */
export function placeValue(board, notes, index, value) {
  const nextBoard = [...board];
  nextBoard[index] = value;
  let nextNotes = notes;
  if (value !== 0) {
    nextNotes = [...notes];
    for (const p of PEERS[index]) nextNotes[p] &= ~bit(value);
  }
  return { board: nextBoard, notes: nextNotes };
}

/** Silme: hücrede rakam varsa rakamı, yoksa notlarını siler. */
export function eraseCell(board, notes, index) {
  if (board[index] !== 0) return placeValue(board, notes, index, 0);
  if (notes[index] === 0) return { board, notes };
  const next = [...notes];
  next[index] = 0;
  return { board, notes: next };
}
