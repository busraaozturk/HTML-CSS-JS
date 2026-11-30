import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Board from './components/Board.jsx';
import NumberPad from './components/NumberPad.jsx';
import WinModal from './components/WinModal.jsx';
import HintMessage from './components/HintMessage.jsx';
import LoseModal from './components/LoseModal.jsx';
import AbandonModal from './components/AbandonModal.jsx';
import SidePanel from './components/SidePanel.jsx';
import TopActions from './components/TopActions.jsx';
import GameBar from './components/GameBar.jsx';
import ToolsCard from './components/ToolsCard.jsx';
import { StatsModal, AchievementsModal, HelpModal, SettingsModal } from './components/Panels.jsx';
import Tour, { tourSeen } from './components/Tour.jsx';
import { PlaySolidIcon, LogoMark } from './components/Icons.jsx';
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
import { loadSave, writeSave, clearSave } from './logic/savegame.js';
import { emptyNotes, toggleNote, placeValue, eraseCell } from './logic/notes.js';
import { useTimer } from './hooks/useTimer.js';
import { useTheme } from './hooks/useTheme.js';
import { useStats } from './hooks/useStats.js';
import { useSound } from './hooks/useSound.js';
import { completionsAt } from './logic/completion.js';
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
  // Yarım kalmış oyun varsa kaldığı yerden açılır (sadece ilk çizimde okunur)
  const [saved] = useState(loadSave);
  const [difficulty, setDifficulty] = useState(() => saved?.difficulty ?? loadDifficulty());
  const [game, setGame] = useState(() => saved?.game ?? createGame(difficulty));
  const [selected, setSelected] = useState(null);
  // 'ready' | 'playing' | 'paused' | 'won' | 'lost' — başlanmış kayıt "durduruldu" olarak gelir
  const [status, setStatus] = useState(() => (saved?.started ? 'paused' : 'ready'));
  const [notesMode, setNotesMode] = useState(false); // açıkken rakamlar not olarak yazılır
  const { seconds, reset } = useTimer(status === 'playing', saved?.seconds ?? 0);
  const { theme, chooseTheme } = useTheme();
  const { stats, record, resetStats } = useStats();
  const { sound, setSound, play } = useSound();
  // 'tour' | 'stats' | 'achievements' | 'help' | 'settings' | null — ilk açılışta rehberli tur gösterilir
  const [panel, setPanel] = useState(() => (tourSeen() ? null : 'tour'));
  const [newAchievements, setNewAchievements] = useState([]);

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

  // Seviyeyi ayarlayıp (hatırlayarak) o seviyede yeni bulmaca açar
  const switchTo = useCallback(
    (level) => {
      setDifficulty(level);
      saveDifficulty(level);
      startNewGame(level);
    },
    [startNewGame],
  );

  // Aynı bulmacayı baştan dene (hata, ipucu ve süre sıfırlanır)
  const retry = useCallback(() => {
    setGame((g) => ({ ...g, ...freshProgress(g.puzzle) }));
    setSelected(null);
    setStatus('ready');
    reset();
  }, [reset]);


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

  // Oyun bitti mi? Bittiyse sonucu istatistiklere işle.
  useEffect(() => {
    if (status !== 'playing') return;
    const won = mistakes < MAX_MISTAKES && isComplete(board);
    if (mistakes < MAX_MISTAKES && !won) return;
    setStatus(won ? 'won' : 'lost');
    const unlocked = record({ difficulty, won, seconds, mistakes, hintsUsed });
    setNewAchievements(won ? unlocked : []);
    // seconds bilerek bağımlılık değil: süre her saniye değişir, sonuç sadece tahta/hata değişince kontrol edilir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, status, mistakes]);

  // Ses efektleri: oyun durumundaki değişikliğe bakıp hangi sesin çalacağına karar verir.
  // (Hamle kodunun içine ses koymak yerine sonuçtan çıkarmak, geri al / ipucu gibi her yolu kapsar.)
  const prevGameRef = useRef(game);
  useEffect(() => {
    const prev = prevGameRef.current;
    prevGameRef.current = game;
    if (prev === game || prev.puzzle !== game.puzzle) return; // yeni oyun: sessiz
    if (game.mistakes > prev.mistakes) {
      if (game.mistakes < MAX_MISTAKES) play('error'); // son hatada "kaybetme" sesi çalar
      return;
    }
    if (game.hintsUsed > prev.hintsUsed) return play('hint');

    const undid = game.past.length === prev.past.length - 1 && game.future.length === prev.future.length + 1;
    const redoEntry = prev.future[prev.future.length - 1];
    const redid =
      game.future.length === prev.future.length - 1 && redoEntry?.board === game.board && redoEntry?.notes === game.notes;
    if (undid || redid) return play('undo');
    if (game.past.length !== prev.past.length + 1) return; // tekrar dene, ipucunu kapatma vb.

    // Yeni hamle
    const index = lastIndex(game.past);
    if (game.board[index] === prev.board[index]) {
      // sadece not değişti: not eklendiyse "not", silindiyse "sil"
      return play(game.notes[index] & ~prev.notes[index] ? 'note' : 'erase');
    }
    if (game.board[index] === 0) return play('erase');
    const done = completionsAt(game.board, game.solution, index);
    if (done.solved) return; // kazanma sesi aşağıda
    play(done.digit ? 'digit' : done.units > 0 ? 'unit' : 'place');
  }, [game, play]);

  const prevStatusRef = useRef(status);
  useEffect(() => {
    if (status !== prevStatusRef.current) {
      if (status === 'won') play('win');
      else if (status === 'lost') play('lose');
    }
    prevStatusRef.current = status;
  }, [status, play]);

  // Oyun sürerken her değişiklikte kaydet; bitince kaydı sil
  useEffect(() => {
    if (status === 'won' || status === 'lost') clearSave();
    else writeSave({ difficulty, game, seconds, status });
  }, [difficulty, game, seconds, status]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (panel) return; // pencere açıkken oyun tuşları çalışmaz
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
  }, [status, setCell, toggleRun, takeHint, undoMove, redoMove, toggleNotesMode, counts, panel]);

  // Menüden pencere açınca oyun duraklar (süre boşa akmasın)
  const openPanel = useCallback((name) => {
    setPanel(name);
    setStatus((s) => (s === 'playing' ? 'paused' : s));
  }, []);
  const closePanel = useCallback(() => setPanel(null), []);

  // Tur bitince: son adımda "Başla" dendiyse oyun başlar, "Geç" dendiyse olduğu gibi kalır
  const closeTour = useCallback((start) => {
    setPanel(null);
    if (start) setStatus((s) => (s === 'ready' || s === 'paused' ? 'playing' : s));
  }, []);

  // Hamle yapılmış (rakam/not yazılmış, ipucu alınmış ya da hata yapılmış) yarım oyun var mı?
  const inProgress =
    (status === 'playing' || status === 'paused') &&
    (game.past.length > 0 || game.future.length > 0 || hintsUsed > 0 || mistakes > 0);
  const [pendingLevel, setPendingLevel] = useState(null); // onay bekleyen yeni oyunun seviyesi

  // Yeni oyun / seviye değişimi: yarım oyun varsa önce sor, çünkü bırakılan oyun kayıp sayılır
  const requestNewGame = useCallback(
    (level) => {
      if (!inProgress) {
        switchTo(level);
        return;
      }
      setPendingLevel(level);
      openPanel('abandon');
    },
    [inProgress, switchTo, openPanel],
  );
  const newGame = useCallback(() => requestNewGame(difficulty), [requestNewGame, difficulty]);

  const confirmAbandon = useCallback(() => {
    record({ difficulty, won: false, seconds, mistakes, hintsUsed });
    setPanel(null);
    switchTo(pendingLevel);
  }, [record, difficulty, seconds, mistakes, hintsUsed, switchTo, pendingLevel]);

  const touring = panel === 'tour';
  // Tur sırasında tahta bulanık olmasın ki anlatılan yerler görünsün
  const overlay = (status === 'ready' || status === 'paused') && !touring;
  const playing = status === 'playing';

  return (
    <main className="app">
      <LogoMark className="logo-mark corner-mark top" />
      <LogoMark className="logo-mark corner-mark bottom" />
      <TopActions onOpen={openPanel} />

      <SidePanel onNewGame={newGame} onOpen={openPanel} />

      <section className="center" aria-label="Oyun tahtası">
        <GameBar
          difficulty={difficulty}
          onDifficultyChange={requestNewGame}
          seconds={seconds}
          mistakes={mistakes}
          maxMistakes={MAX_MISTAKES}
          status={status}
          onToggle={toggleRun}
        />
        <div className="board-card">
          <div className="board-wrap">
            <Board
              board={board}
              notes={game.notes}
              puzzle={puzzle}
              hintIndex={hint && playing ? hint.index : null}
              selected={selected}
              conflicts={errors}
              onSelect={setSelected}
            />
            {overlay && (
              <div className="board-overlay">
                <button type="button" className="overlay-button" onClick={toggleRun}>
                  <PlaySolidIcon />
                  {status === 'ready' ? 'Başlat' : 'Devam et'}
                </button>
                {status === 'paused' && <p>Oyun durduruldu</p>}
              </div>
            )}
          </div>
        </div>
        {hint && playing && <HintMessage hint={hint} onClose={closeHint} />}
      </section>

      <aside className="pad-col" aria-label="Rakamlar ve araçlar">
        <NumberPad counts={counts} onInput={setCell} disabled={!playing} notesMode={notesMode} />
        <ToolsCard
          disabled={!playing}
          notesMode={notesMode}
          onToggleNotes={toggleNotesMode}
          onErase={() => setCell(0)}
          canUndo={playing && game.past.length > 0}
          canRedo={playing && game.future.length > 0}
          onUndo={undoMove}
          onRedo={redoMove}
          hintsLeft={hintsLeft}
          onHint={takeHint}
        />
      </aside>

      {status === 'won' && (
        <WinModal
          seconds={seconds}
          hintsUsed={hintsUsed}
          mistakes={mistakes}
          newAchievements={newAchievements}
          onNewGame={newGame}
        />
      )}
      {status === 'lost' && <LoseModal maxMistakes={MAX_MISTAKES} onRetry={retry} onNewGame={newGame} />}

      {panel === 'stats' && <StatsModal stats={stats} onClose={closePanel} />}
      {panel === 'achievements' && <AchievementsModal stats={stats} onClose={closePanel} />}
      {panel === 'help' && <HelpModal onClose={closePanel} onStartTour={() => setPanel('tour')} />}
      {touring && <Tour onClose={closeTour} />}
      {panel === 'abandon' && (
        <AbandonModal streak={stats.streak} onConfirm={confirmAbandon} onCancel={closePanel} />
      )}
      {panel === 'settings' && (
        <SettingsModal
          theme={theme}
          onThemeChange={chooseTheme}
          sound={sound}
          onSoundChange={setSound}
          onPreviewSound={() => play('place')}
          onResetStats={resetStats}
          onClose={closePanel}
        />
      )}
    </main>
  );
}
