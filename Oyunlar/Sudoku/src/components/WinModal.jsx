import { formatTime } from '../hooks/useTimer.js';
import Modal from './Modal.jsx';
import { TrophyIcon } from './Icons.jsx';

export default function WinModal({ seconds, hintsUsed, mistakes, newAchievements = [], onNewGame }) {
  return (
    <Modal title="Tebrikler! 🎉">
      <p className="modal-lead">
        Bulmacayı <strong>{formatTime(seconds)}</strong> sürede çözdün.
      </p>
      <p className="modal-note">
        {hintsUsed === 0 && mistakes === 0 ? 'Hiç ipucu kullanmadan ve hatasız! 🏆' : `${hintsUsed} ipucu · ${mistakes} hata`}
      </p>
      {newAchievements.length > 0 && (
        <ul className="new-achievements">
          {newAchievements.map((a) => (
            <li key={a.id}>
              <TrophyIcon size={18} /> Yeni başarım: <strong>{a.title}</strong>
            </li>
          ))}
        </ul>
      )}
      <div className="modal-actions">
        <button type="button" className="primary" onClick={onNewGame} autoFocus>
          Yeni Oyun
        </button>
      </div>
    </Modal>
  );
}
