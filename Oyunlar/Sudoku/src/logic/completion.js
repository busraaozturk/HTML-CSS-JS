// Bir hamleyle neyin tamamlandığını bulur (ses efektleri için) — saf fonksiyonlar.
import { CELL_COUNT, rowOf, colOf, boxOf } from './sudoku.js';

const cellsWhere = (test) => Array.from({ length: CELL_COUNT }, (_, i) => i).filter(test);

/**
 * `index` hücresine yazılan rakamla neler tamamlandı?
 * Sadece çözümle birebir uyan (doğru) tamamlanmalar sayılır.
 * @returns {{ units: number, digit: boolean, solved: boolean }}
 *   units: biten satır + sütun + kutu sayısı (0–3)
 *   digit: yazılan rakamın 9'u da doğru yerinde mi
 *   solved: tahtanın tamamı çözüldü mü
 */
export function completionsAt(board, solution, index) {
  const value = board[index];
  const none = { units: 0, digit: false, solved: false };
  if (value === 0 || value !== solution[index]) return none;

  const correct = (i) => board[i] === solution[i];
  const units = [
    cellsWhere((i) => rowOf(i) === rowOf(index)),
    cellsWhere((i) => colOf(i) === colOf(index)),
    cellsWhere((i) => boxOf(i) === boxOf(index)),
  ].filter((unit) => unit.every(correct)).length;

  return {
    units,
    digit: cellsWhere((i) => solution[i] === value).every(correct),
    solved: board.every((v, i) => v === solution[i]),
  };
}
