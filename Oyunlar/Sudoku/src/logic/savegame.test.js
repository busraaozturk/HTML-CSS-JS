import { describe, it, expect } from 'vitest';
import { serializeGame, parseSave } from './savegame.js';
import { generatePuzzle } from './sudoku.js';
import { emptyNotes } from './notes.js';

function sampleState() {
  const { puzzle, solution } = generatePuzzle(40);
  const empty = puzzle.indexOf(0);
  const board = [...puzzle];
  board[empty] = solution[empty];
  const game = {
    puzzle,
    solution,
    board,
    notes: emptyNotes(),
    hintsUsed: 1,
    mistakes: 2,
    hint: { index: empty, value: solution[empty], wrongValue: null, onlyOption: false },
    past: [{ board: [...puzzle], notes: emptyNotes(), index: empty }],
    future: [],
  };
  return { difficulty: 'medium', game, seconds: 125, status: 'playing' };
}

// JSON'a çevirip geri okuyarak gerçek localStorage yolculuğunu taklit eder
const roundTrip = (state) => parseSave(JSON.parse(JSON.stringify(serializeGame(state))));

describe('savegame', () => {
  it('kaydedilen oyun aynen geri yüklenir', () => {
    const state = sampleState();
    const loaded = roundTrip(state);
    expect(loaded.difficulty).toBe('medium');
    expect(loaded.seconds).toBe(125);
    expect(loaded.started).toBe(true);
    expect(loaded.game.board).toEqual(state.game.board);
    expect(loaded.game.mistakes).toBe(2);
    expect(loaded.game.hintsUsed).toBe(1);
    expect(loaded.game.hint).toEqual(state.game.hint);
    expect(loaded.game.past).toHaveLength(1);
  });

  it('başlatılmamış oyun "başlamadı" olarak işaretlenir', () => {
    expect(roundTrip({ ...sampleState(), status: 'ready' }).started).toBe(false);
  });

  it('bozuk ya da tanınmayan veriyi reddeder', () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave({})).toBeNull();
    expect(parseSave({ ...serializeGame(sampleState()), version: 99 })).toBeNull();
    expect(parseSave({ ...serializeGame(sampleState()), difficulty: 'imkansiz' })).toBeNull();
  });

  it('verilen rakamı değiştirilmiş kaydı reddeder', () => {
    const data = serializeGame(sampleState());
    const given = data.game.puzzle.findIndex((v) => v !== 0);
    data.game.board = [...data.game.board];
    data.game.board[given] = (data.game.board[given] % 9) + 1;
    expect(parseSave(data)).toBeNull();
  });

  it('3 hatayla bitmiş oyunu yüklemez', () => {
    const data = serializeGame(sampleState());
    data.game.mistakes = 3;
    expect(parseSave(data)).toBeNull();
  });

  it('geçmiş bozuksa oyunu yükler ama geçmişi atar', () => {
    const data = serializeGame(sampleState());
    data.game.past = [{ board: [1, 2, 3], notes: [], index: 0 }];
    const loaded = parseSave(data);
    expect(loaded).not.toBeNull();
    expect(loaded.game.past).toEqual([]);
    expect(loaded.game.future).toEqual([]);
  });
});
