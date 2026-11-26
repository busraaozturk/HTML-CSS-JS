import { describe, it, expect } from 'vitest';
import {
  emptyBoard,
  isValidPlacement,
  solve,
  countSolutions,
  generateSolvedBoard,
  generatePuzzle,
  findConflicts,
  isComplete,
  DIFFICULTIES,
  findHintCell,
  isMistake,
} from './sudoku.js';

describe('isValidPlacement', () => {
  it('aynı satır, sütun ve kutuda tekrarı reddeder', () => {
    const b = emptyBoard();
    b[0] = 5; // satır 0, sütun 0, kutu 0
    expect(isValidPlacement(b, 8, 5)).toBe(false); // aynı satır
    expect(isValidPlacement(b, 72, 5)).toBe(false); // aynı sütun
    expect(isValidPlacement(b, 20, 5)).toBe(false); // aynı kutu
    expect(isValidPlacement(b, 40, 5)).toBe(true);
  });
});

describe('generateSolvedBoard', () => {
  it('kurallara uygun dolu bir tahta üretir', () => {
    const b = generateSolvedBoard();
    expect(b).toHaveLength(81);
    expect(isComplete(b)).toBe(true);
  });
});

describe('generatePuzzle', () => {
  it('istenen ipucu sayısında, tek çözümlü bulmaca üretir', () => {
    const { puzzle, solution } = generatePuzzle(40);
    expect(puzzle.filter((v) => v !== 0)).toHaveLength(40);
    expect(countSolutions(puzzle, 2)).toBe(1);
    expect(solve(puzzle)).toEqual(solution);
    puzzle.forEach((v, i) => {
      if (v !== 0) expect(v).toBe(solution[i]);
    });
  });
});

describe('zorluk seviyeleri', () => {
  it.each(Object.entries(DIFFICULTIES))('%s: tek çözümlü ve hedefe yakın ipucu sayısında', (_, { clues }) => {
    const { puzzle } = generatePuzzle(clues);
    const given = puzzle.filter((v) => v !== 0).length;
    // Tek çözümü korumak için bazen hedefin biraz üstünde kalabilir
    expect(given).toBeGreaterThanOrEqual(clues);
    expect(given).toBeLessThanOrEqual(clues + 4);
    expect(countSolutions(puzzle, 2)).toBe(1);
  });

  it('seviyeler zorlaştıkça ipucu sayısı azalır', () => {
    const { easy, medium, hard } = DIFFICULTIES;
    expect(easy.clues).toBeGreaterThan(medium.clues);
    expect(medium.clues).toBeGreaterThan(hard.clues);
  });
});

describe('findConflicts', () => {
  it('tekrar eden rakamları bulur', () => {
    const b = emptyBoard();
    b[0] = 3;
    b[4] = 3; // aynı satır
    b[40] = 7;
    expect([...findConflicts(b)].sort((a, c) => a - c)).toEqual([0, 4]);
  });

  it('boş tahtada çakışma yoktur', () => {
    expect(findConflicts(emptyBoard()).size).toBe(0);
  });
});

describe('findHintCell', () => {
  const { puzzle, solution } = generatePuzzle(40);
  const isLocked = (i) => puzzle[i] !== 0;
  const firstEmpty = puzzle.indexOf(0);
  const firstGiven = puzzle.findIndex((v) => v !== 0);

  it('seçili hücre boşsa onu seçer', () => {
    expect(findHintCell(puzzle, solution, firstEmpty, isLocked)).toBe(firstEmpty);
  });

  it('seçili hücre yanlış doldurulmuşsa onu seçer', () => {
    const board = [...puzzle];
    board[firstEmpty] = (solution[firstEmpty] % 9) + 1; // kesin yanlış rakam
    expect(findHintCell(board, solution, firstEmpty, isLocked)).toBe(firstEmpty);
  });

  it('seçili hücre kilitliyse boş/yanlış başka bir hücre seçer', () => {
    const i = findHintCell(puzzle, solution, firstGiven, isLocked);
    expect(puzzle[i]).toBe(0);
  });

  it('seçili hücre zaten doğruysa başka bir hücre seçer', () => {
    const board = [...puzzle];
    board[firstEmpty] = solution[firstEmpty];
    const i = findHintCell(board, solution, firstEmpty, isLocked);
    expect(i).not.toBe(firstEmpty);
    expect(board[i]).not.toBe(solution[i]);
  });

  it('seçim yoksa en az adaylı (en kolay) boş hücreyi seçer', () => {
    const i = findHintCell(puzzle, solution, null, isLocked);
    const candidateCount = (idx) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => isValidPlacement(puzzle, idx, d)).length;
    const min = Math.min(...puzzle.map((v, idx) => (v === 0 ? candidateCount(idx) : Infinity)));
    expect(candidateCount(i)).toBe(min);
  });

  it('yanlış doldurulmuş hücreyi boş hücrelere tercih eder', () => {
    const board = [...puzzle];
    const last = board.lastIndexOf(0);
    board[last] = (solution[last] % 9) + 1;
    expect(findHintCell(board, solution, null, isLocked)).toBe(last);
  });

  it('tahta doğru doluysa -1 döner', () => {
    expect(findHintCell(solution, solution, null, isLocked)).toBe(-1);
  });
});

describe('isMistake', () => {
  const { puzzle, solution } = generatePuzzle(40);
  const i = puzzle.indexOf(0);
  const wrong = (solution[i] % 9) + 1;

  it('çözümle uyuşmayan rakam hatadır', () => {
    expect(isMistake(puzzle, solution, i, wrong)).toBe(true);
  });

  it('doğru rakam hata değildir', () => {
    expect(isMistake(puzzle, solution, i, solution[i])).toBe(false);
  });

  it('silmek hata değildir', () => {
    const board = [...puzzle];
    board[i] = wrong;
    expect(isMistake(board, solution, i, 0)).toBe(false);
  });

  it('aynı yanlış rakamı tekrar yazmak ikinci kez sayılmaz', () => {
    const board = [...puzzle];
    board[i] = wrong;
    expect(isMistake(board, solution, i, wrong)).toBe(false);
  });
});

describe('isComplete', () => {
  it('boş hücre varsa false döner', () => {
    const b = generateSolvedBoard();
    b[10] = 0;
    expect(isComplete(b)).toBe(false);
  });
});
