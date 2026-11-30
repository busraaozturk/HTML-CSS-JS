import { formatTime } from '../hooks/useTimer.js';
import { TimerIcon, PlaySolidIcon, PauseIcon } from './Icons.jsx';
import DifficultySelect from './DifficultySelect.jsx';

const CONTROL = {
  ready: { label: 'Başlat', Icon: PlaySolidIcon },
  playing: { label: 'Durdur', Icon: PauseIcon },
  paused: { label: 'Devam et', Icon: PlaySolidIcon },
};

/** Tahtanın üstündeki çubuk: seviye · süre · hata · başlat/durdur */
export default function GameBar({ difficulty, onDifficultyChange, seconds, mistakes, maxMistakes, status, onToggle }) {
  const control = CONTROL[status];

  return (
    <div className="game-bar">
      <DifficultySelect value={difficulty} onChange={onDifficultyChange} />

      <span className="bar-divider" aria-hidden="true" />

      <span className="timer" aria-label="Geçen süre">
        <TimerIcon size={26} />
        {formatTime(seconds)}
      </span>

      <span className="bar-divider" aria-hidden="true" />

      <span
        className={`mistakes${mistakes > 0 ? ' has-mistakes' : ''}`}
        title={`En fazla ${maxMistakes} hata yapabilirsin`}
        aria-label={`Hata: ${mistakes} / ${maxMistakes}`}
      >
        Hata {mistakes}/{maxMistakes}
      </span>

      <button
        type="button"
        className="play-button"
        onClick={onToggle}
        disabled={!control}
        title={control ? `${control.label} (Boşluk)` : undefined}
        aria-label={control ? control.label : 'Oyun bitti'}
      >
        {control ? <control.Icon size={26} /> : <PlaySolidIcon size={26} />}
      </button>
    </div>
  );
}
