import { formatTime } from '../hooks/useTimer.js';
import { PlayIcon, PauseIcon, BulbIcon, UndoIcon, RedoIcon, SunIcon, MoonIcon, PencilIcon } from './Icons.jsx';
import { DIFFICULTIES } from '../logic/sudoku.js';

const CONTROL = {
  ready: { label: 'Başlat', Icon: PlayIcon },
  playing: { label: 'Durdur', Icon: PauseIcon },
  paused: { label: 'Devam et', Icon: PlayIcon },
};

export default function Header({
  seconds,
  status,
  difficulty,
  onDifficultyChange,
  onToggle,
  onNewGame,
  hintsLeft,
  onHint,
  mistakes,
  maxMistakes,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  theme,
  onToggleTheme,
  notesMode,
  onToggleNotes,
}) {
  const control = CONTROL[status];

  return (
    <header className="header">
      <div className="header-top">
        <h1>Sudoku</h1>
        <div className="header-actions">
          <button
            type="button"
            className="icon-button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
            aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button type="button" className="primary" onClick={onNewGame}>
            Yeni Oyun
          </button>
        </div>
      </div>
      <div className="toolbar">
        <select
          className="difficulty"
          value={difficulty}
          onChange={(e) => {
            onDifficultyChange(e.target.value);
            e.target.blur(); // Boşluk/ok tuşları tekrar oyuna gitsin
          }}
          aria-label="Seviye"
        >
          {Object.entries(DIFFICULTIES).map(([key, { label }]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <div className="stats">
          <span className="timer" aria-label="Geçen süre">⏱ {formatTime(seconds)}</span>
          <span
            className={`mistakes${mistakes > 0 ? ' has-mistakes' : ''}`}
            title={`En fazla ${maxMistakes} hata yapabilirsin`}
            aria-label={`Hata: ${mistakes} / ${maxMistakes}`}
          >
            Hata {mistakes}/{maxMistakes}
          </span>
        </div>
        <div className="controls">
          <button
            type="button"
            className={`icon-button notes-toggle${notesMode ? ' active' : ''}`}
            onClick={onToggleNotes}
            aria-pressed={notesMode}
            title={notesMode ? 'Not modu açık (N)' : 'Not modu kapalı (N)'}
            aria-label="Not modu"
          >
            <PencilIcon />
            <span className="notes-state">{notesMode ? 'Açık' : 'Kapalı'}</span>
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Geri al (Ctrl+Z)"
            aria-label="Geri al"
          >
            <UndoIcon />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onRedo}
            disabled={!canRedo}
            title="İleri al (Ctrl+Y)"
            aria-label="İleri al"
          >
            <RedoIcon />
          </button>
          <span className="controls-divider" aria-hidden="true" />
          {control && (
            <button
              type="button"
              className="icon-button"
              onClick={onToggle}
              title={`${control.label} (Boşluk)`}
              aria-label={control.label}
            >
              <control.Icon />
            </button>
          )}
          <button
            type="button"
            className="icon-button hint-button"
            onClick={onHint}
            disabled={status !== 'playing' || hintsLeft <= 0}
            title={hintsLeft > 0 ? `İpucu al (H) — ${hintsLeft} hak kaldı` : 'İpucu hakkın bitti'}
            aria-label={`İpucu al, ${hintsLeft} hak kaldı`}
          >
            <BulbIcon />
            <span className="hint-badge">{hintsLeft}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
