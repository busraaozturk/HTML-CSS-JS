import { describe, it, expect } from 'vitest';
import { emptyBoard } from './sudoku.js';
import { emptyNotes, toggleNote, placeValue, eraseCell, hasNote, noteDigits } from './notes.js';

describe('notlar', () => {
  it('not ekler ve aynı rakamla tekrar basınca siler', () => {
    const board = emptyBoard();
    let { notes } = toggleNote(board, emptyNotes(), 0, 3);
    ({ notes } = toggleNote(board, notes, 0, 7));
    expect(noteDigits(notes[0])).toEqual([3, 7]);
    ({ notes } = toggleNote(board, notes, 0, 3));
    expect(noteDigits(notes[0])).toEqual([7]);
  });

  it('dolu hücreye not eklenmez', () => {
    const board = emptyBoard();
    board[0] = 4;
    const notes = emptyNotes();
    expect(toggleNote(board, notes, 0, 2).notes).toBe(notes);
  });

  it('rakam yazınca aynı satır/sütun/kutudaki notlardan o rakam silinir', () => {
    const board = emptyBoard();
    let notes = emptyNotes();
    for (const i of [8, 72, 20, 40]) ({ notes } = toggleNote(board, notes, i, 5)); // satır, sütun, kutu, ilgisiz
    ({ notes } = placeValue(board, notes, 0, 5));
    expect(hasNote(notes[8], 5)).toBe(false);
    expect(hasNote(notes[72], 5)).toBe(false);
    expect(hasNote(notes[20], 5)).toBe(false);
    expect(hasNote(notes[40], 5)).toBe(true);
  });

  it('sil: rakam varsa rakamı siler, notlar korunur', () => {
    let board = emptyBoard();
    let notes = emptyNotes();
    ({ notes } = toggleNote(board, notes, 0, 2));
    ({ board, notes } = placeValue(board, notes, 0, 9));
    ({ board, notes } = eraseCell(board, notes, 0));
    expect(board[0]).toBe(0);
    expect(noteDigits(notes[0])).toEqual([2]);
  });

  it('sil: rakam yoksa notları temizler', () => {
    const board = emptyBoard();
    let { notes } = toggleNote(board, emptyNotes(), 0, 2);
    ({ notes } = eraseCell(board, notes, 0));
    expect(notes[0]).toBe(0);
  });
});
