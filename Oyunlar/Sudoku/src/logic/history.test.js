import { describe, it, expect } from 'vitest';
import { commit, undo, redo, lastIndex } from './history.js';
import { emptyBoard } from './sudoku.js';
import { emptyNotes, placeValue, toggleNote, eraseCell, hasNote } from './notes.js';

const start = () => ({ board: emptyBoard(), notes: emptyNotes(), past: [], future: [] });
const write = (s, i, v) => commit(s, placeValue(s.board, s.notes, i, v), i);
const note = (s, i, d) => commit(s, toggleNote(s.board, s.notes, i, d), i);

describe('geri al / ileri al', () => {
  it('hamle tahtayı değiştirir ve geçmişe eklenir', () => {
    const s = write(start(), 1, 5);
    expect(s.board[1]).toBe(5);
    expect(s.past).toHaveLength(1);
    expect(lastIndex(s.past)).toBe(1);
  });

  it('değişiklik yoksa geçmişe eklenmez', () => {
    const s = start();
    expect(commit(s, { board: s.board, notes: s.notes }, 0)).toBe(s);
  });

  it('geri al önceki değeri getirir, ileri al tekrar uygular', () => {
    let s = write(start(), 0, 3);
    s = write(s, 0, 7);
    s = undo(s);
    expect(s.board[0]).toBe(3);
    s = undo(s);
    expect(s.board[0]).toBe(0);
    s = redo(s);
    expect(s.board[0]).toBe(3);
    s = redo(s);
    expect(s.board[0]).toBe(7);
  });

  it('silme de geri alınabilir', () => {
    let s = write(start(), 2, 4);
    s = commit(s, eraseCell(s.board, s.notes, 2), 2);
    expect(s.board[2]).toBe(0);
    s = undo(s);
    expect(s.board[2]).toBe(4);
  });

  it('not ekleme geri alınabilir', () => {
    let s = note(start(), 10, 6);
    expect(hasNote(s.notes[10], 6)).toBe(true);
    s = undo(s);
    expect(hasNote(s.notes[10], 6)).toBe(false);
  });

  it('rakam yazınca komşulardan silinen notlar geri alınca geri gelir', () => {
    let s = note(start(), 1, 5); // aynı satırda not
    s = write(s, 0, 5);
    expect(hasNote(s.notes[1], 5)).toBe(false);
    s = undo(s);
    expect(hasNote(s.notes[1], 5)).toBe(true);
  });

  it('geri aldıktan sonra yeni hamle ileri al geçmişini siler', () => {
    let s = write(start(), 0, 1);
    s = undo(s);
    expect(s.future).toHaveLength(1);
    s = write(s, 1, 2);
    expect(s.future).toHaveLength(0);
    expect(redo(s)).toBe(s);
  });

  it('boş geçmişte geri al / ileri al bir şey yapmaz', () => {
    const s = start();
    expect(undo(s)).toBe(s);
    expect(redo(s)).toBe(s);
  });
});
