import { describe, it, expect } from 'vitest';
import { completionsAt } from './completion.js';
import { generateSolvedBoard } from './sudoku.js';

describe('completionsAt', () => {
  const solution = generateSolvedBoard();

  it('boş ya da yanlış hücre hiçbir şey tamamlamaz', () => {
    const board = [...solution];
    board[0] = 0;
    expect(completionsAt(board, solution, 0)).toEqual({ units: 0, digit: false, solved: false });
    board[0] = (solution[0] % 9) + 1;
    expect(completionsAt(board, solution, 0).units).toBe(0);
  });

  it('tek eksiği tamamlanan satırı sayar', () => {
    // 0. satır tam; 0. sütun ve ilk kutuda başka boşluk var
    const board = [...solution];
    board[9] = 0; // 1. satır, 0. sütun, 0. kutu
    expect(completionsAt(board, solution, 0).units).toBe(1); // sadece satır
  });

  it('son boşluk satır, sütun ve kutuyu birlikte tamamlar; tahta çözülür', () => {
    const result = completionsAt([...solution], solution, 40);
    expect(result).toEqual({ units: 3, digit: true, solved: true });
  });

  it('rakamın 9 tanesi de yerleşince digit true olur', () => {
    const board = [...solution];
    const other = board.findIndex((v) => v !== solution[0]);
    board[other] = 0; // başka bir rakamın hücresini boşalt
    const result = completionsAt(board, solution, 0);
    expect(result.digit).toBe(true);
    expect(result.solved).toBe(false);
  });
});
