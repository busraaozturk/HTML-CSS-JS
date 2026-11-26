import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import Board from './components/Board.jsx';
import NumberPad from './components/NumberPad.jsx';
import WinModal from './components/WinModal.jsx';
import HintMessage from './components/HintMessage.jsx';
import LoseModal from './components/LoseModal.jsx';
import { PlayIcon } from './components/Icons.jsx';
import {
  generatePuzzle,
  findConflicts,
  findHintCell,
  isValidPlacement,
  isMistake,
  isComplete,
  SIZE,
  CELL_COUNT,
  DIFFICULTIES,
} from './logic/sudoku.js';
import { commit, undo, redo, lastIndex } from './logic/history.js';
import { emptyNotes, toggleNote, placeValue, eraseCell } from './logic/notes.js';
import { useTimer } from './hooks/useTimer.js';
import { useTheme } from './hooks/useTheme.js';
import './App.css';

const DIFFICULTY_KEY = 'sudoku.difficulty';

// Son seçilen seviye tarayıcıda hatırlanır (yoksa Kolay)
function loadDifficulty() {
  try {
    const saved = localStorage.getItem(DIFFICULTY_KEY);
    return saved in DIFFICULTIES ? saved : 'easy';
  } catch {
    return 'easy';
  }
}

function saveDifficulty(value) {
  try {
    localStorage.setItem(DIFFICULTY_KEY, value);
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
}

function createGame(difficulty) {
  const { puzzle, solution } = generatePuzzle(DIFFICULTIES[difficulty].clues);
  // hint: o an gösterilen ipucu (hücreyi doldurmaz, sadece yol gösterir)
  // mistakes: yapılan hata sayısı (çözümle uyuşmayan her yeni rakam)
  // notes: her hücrenin kalem notları (bit maskesi)
  // past/future: geri al / ileri al için hamle geçmişi
  return { puzzle, solution, ...freshProgress(puzzle) };
}

// Oyuncunun ilerlemesini sıfırlar (yeni oyun / tekrar dene)
function freshProgress(puzzle) {
  return {
    board: [...puzzle],
    notes: emptyNotes(),
    hintsUsed: 0,
    hint: null,
    mistakes: 0,
    past: [],
    future: [],
  };
}

// İpucunun gösterdiği hücre doğru dolmuşsa ipucunu kapatır
function clearSolvedHint(g) {
  if (g.hint && g.board[g.hint.index] === g.solution[g.hint.index]) return { ...g, hint: null };
  return g;
}

const MAX_HINTS = 3; // her oyunda ipucu hakkı
const MAX_MISTAKES = 3; // bu kadar hatada oyun biter

export default function App() {
  const [difficulty, setDifficulty] = useState(loadDifficulty);
  const [game, setGame] = useState(() => createGame(difficulty));
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('ready'); // 'ready' | 'playing' | 'paused' | 'won' | 'lost'
  const [notesMode, setNotesMode] = useState(false); // açıkken rakamlar not olarak yazılır
  const { seconds, reset } = useTimer(status === 'playing');
  const { theme, toggleTheme } = useTheme();

  const { puzzle, board, solution, hintsUsed, hint, mistakes } = game;
  const hintsLeft = MAX_HINTS - hintsUsed;
  const isLocked = useCallback((i) => puzzle[i] !== 0, [puzzle]);
  // Kırmızı gösterilecek hücreler: kural çakışmaları + çözümle uyuşmayan (hata sayılmış) rakamlar
  const errors = useMemo(() => {
    const set = findConflicts(board);
    board.forEach((v, i) => {
      if (v !== 0 && v !== solution[i]) set.add(i);
    });
    return set;
  }, [board, solution]);
  // Her rakamın tahtada kaç kez yer aldığı (index 1–9)
  const counts = useMemo(() => {
    const c = new Array(10).fill(0);
    board.forEach((v) => c[v]++);
    return c;
  }, [board]);

  const startNewGame = useCallback(
    (level) => {
      setGame(createGame(level));
      setSelected(null);
      setStatus('ready');
      reset();
    },
    [reset],
  );

  const newGame = useCallback(() => startNewGame(difficulty), [startNewGame, difficulty]);

  // Aynı bulmacayı baştan dene (hata, ipucu ve süre sıfırlanır)
  const retry = useCallback(() => {
    setGame((g) => ({ ...g, ...freshProgress(g.puzzle) }));
    setSelected(null);
    setStatus('ready');
    reset();
  }, [reset]);

  // Seviye değişince o seviyede yeni bulmaca açılır
  const changeDifficulty = useCallback(
    (level) => {
      setDifficulty(level);
      saveDifficulty(level);
      startNewGame(level);
    },
    [startNewGame],
  );

  // Başlat → oyna, oynarken → durdur, durdurulmuşken → devam et
  const toggleRun = useCallback(() => {
    setStatus((s) => (s === 'playing' ? 'paused' : s === 'won' || s === 'lost' ? s : 'playing'));
  }, []);

  const setCell = useCallback(
    (value) => {
      if (status !== 'playing' || selected === null || isLocked(selected)) return;
      setGame((g) => {
        // Sil: rakam varsa rakamı, yoksa notları siler
        if (value === 0) return commit(g, eraseCell(g.board, g.notes, selected), selected);
        // Not modu: rakamı hücreye not olarak ekle / kaldır (hata sayılmaz)
        if (notesMode) return commit(g, toggleNote(g.board, g.notes, selected, value), selected);
        if (g.board[selected] === value) return g;
        const mistake = isMistake(g.board, g.solution, selected, value);
        const moved = commit(g, placeValue(g.board, g.notes, selected, value), selected);
        return { ...clearSolvedHint(moved), mistakes: g.mistakes + (mistake ? 1 : 0) };
      });
    },
    [status, selected, isLocked, notesMode],
  );

  const toggleNotesMode = useCallback(() => setNotesMode((m) => !m), []);

  // Geri al / ileri al. Hata sayacı değişmez: geri alınan hata yine hata sayılır.
  const stepHistory = useCallback(
    (direction) => {
      if (status !== 'playing') return;
      const stack = direction === 'undo' ? game.past : game.future;
      if (stack.length === 0) return;
      setGame((g) => clearSolvedHint(direction === 'undo' ? undo(g) : redo(g)));
      setSelected(lastIndex(stack)); // değişen hücreyi göster
    },
    [status, game.past, game.future],
  );
  const undoMove = useCallback(() => stepHistory('undo'), [stepHistory]);
  const redoMove = useCallback(() => stepHistory('redo'), [stepHistory]);

  // İpucu: hücreyi DOLDURMAZ. Hangi hücreye neyin geleceğini (ve nedenini) gösterir,
  // oyuncu rakamı kendisi yazar. Her tıklama bir hak harcar.
  const takeHint = useCallback(() => {
    if (status !== 'playing' || hintsLeft <= 0) return;
    // Her tıklama yeni bir ipucu versin: o an gösterilen hücreyi tekrar seçme
    const shown = hint ? hint.index : -1;
    const index = findHintCell(
      board,
      solution,
      selected === shown ? null : selected,
      (i) => isLocked(i) || i === shown,
    );
    if (index === -1) return;
    const current = board[index];
    const candidates = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => isValidPlacement(board, index, d));
    setGame((g) => ({
      ...g,
      hintsUsed: g.hintsUsed + 1,
      hint: {
        index,
        value: g.solution[index],
        wrongValue: current !== 0 ? current : null,
        onlyOption: current === 0 && candidates.length === 1,
      },
    }));
    setSelected(index);
  }, [status, hintsLeft, board, solution, selected, isLocked, hint]);

  const closeHint = useCallback(() => setGame((g) => ({ ...g, hint: null })), []);

  useEffect(() => {
    if (status !== 'playing') return;
    if (mistakes >= MAX_MISTAKES) setStatus('lost');
    else if (isComplete(board)) setStatus('won');
  }, [board, status, mistakes]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === ' ' && status !== 'won' && status !== 'lost') {
        e.preventDefault();
        toggleRun();
        return;
      }
      if (status !== 'playing') return;
      // Ctrl+Z: geri al · Ctrl+Y veya Ctrl+Shift+Z: ileri al
      if (e.ctrlKey || e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) {
          e.preventDefault();
          undoMove();
        } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
          e.preventDefault();
          redoMove();
        }
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        // Tamamlanmış (9 kez kullanılmış) rakam klavyeden de girilemez
        if (counts[Number(e.key)] < SIZE) setCell(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        setCell(0);
      } else if (e.key === 'h' || e.key === 'H') {
        takeHint();
      } else if (e.key === 'n' || e.key === 'N') {
        toggleNotesMode();
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        setSelected((s) => {
          if (s === null) return 0;
          const moves = { ArrowUp: -SIZE, ArrowDown: SIZE, ArrowLeft: -1, ArrowRight: 1 };
          const next = s + moves[e.key];
          if (e.key === 'ArrowLeft' && s % SIZE === 0) return s;
          if (e.key === 'ArrowRight' && s % SIZE === SIZE - 1) return s;
          return next >= 0 && next < CELL_COUNT ? next : s;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, setCell, toggleRun, takeHint, undoMove, redoMove, toggleNotesMode, counts]);

  const overlay = status === 'ready' || status === 'paused';

  return (
    <main className="app">
      <Header
        seconds={seconds}
        status={status}
        difficulty={difficulty}
        onDifficultyChange={changeDifficulty}
        onToggle={toggleRun}
        onNewGame={newGame}
        hintsLeft={hintsLeft}
        onHint={takeHint}
        mistakes={mistakes}
        maxMistakes={MAX_MISTAKES}
        canUndo={status === 'playing' && game.past.length > 0}
        canRedo={status === 'playing' && game.future.length > 0}
        onUndo={undoMove}
        onRedo={redoMove}
        theme={theme}
        onToggleTheme={toggleTheme}
        notesMode={notesMode}
        onToggleNotes={toggleNotesMode}
      />
      <div className="game-area">
        <div className="board-wrap">
          <Board
            board={board}
            notes={game.notes}
            puzzle={puzzle}
            hintIndex={hint && status === 'playing' ? hint.index : null}
            selected={selected}
            conflicts={errors}
            onSelect={setSelected}
          />
          {overlay && (
            <div className="board-overlay">
              <button type="button" className="overlay-button" onClick={toggleRun}>
                <PlayIcon />
                {status === 'ready' ? 'Başlat' : 'Devam et'}
              </button>
              {status === 'paused' && <p>Oyun durduruldu</p>}
            </div>
          )}
        </div>
        <NumberPad counts={counts} onInput={setCell} disabled={status !== 'playing'} notesMode={notesMode} />
      </div>
      {hint && status === 'playing' && <HintMessage hint={hint} onClose={closeHint} />}
      <p className="hint">
        Hücre seç, klavyeden 1–9 yaz. Sil: Backspace · Hareket: ok tuşları · Durdur/Devam: Boşluk · İpucu: H · Not modu: N · Geri/İleri al: Ctrl+Z / Ctrl+Y
      </p>
      {status === 'won' && (
        <WinModal seconds={seconds} hintsUsed={hintsUsed} mistakes={mistakes} onNewGame={newGame} />
      )}
      {status === 'lost' && <LoseModal maxMistakes={MAX_MISTAKES} onRetry={retry} onNewGame={newGame} />}
    </main>
  );
}
