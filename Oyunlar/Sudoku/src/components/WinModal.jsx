import { formatTime } from '../hooks/useTimer.js';

export default function WinModal({ seconds, hintsUsed, mistakes, onNewGame }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="win-title">
      <div className="modal">
        <h2 id="win-title">Tebrikler! 🎉</h2>
        <p>
          Bulmacayı <strong>{formatTime(seconds)}</strong> sürede çözdün.
        </p>
        <p className="modal-sub">
          {hintsUsed === 0 && mistakes === 0
            ? 'Hiç ipucu kullanmadan ve hatasız! 🏆'
            : `${hintsUsed} ipucu · ${mistakes} hata`}
        </p>
        <button type="button" className="primary" onClick={onNewGame} autoFocus>
          Yeni Oyun
        </button>
      </div>
    </div>
  );
}
