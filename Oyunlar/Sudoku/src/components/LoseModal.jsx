import Modal from './Modal.jsx';

export default function LoseModal({ maxMistakes, onRetry, onNewGame }) {
  return (
    <Modal title="Oyun bitti 😕">
      <p className="modal-lead">{maxMistakes} hata yaptın.</p>
      <div className="modal-actions">
        <button type="button" className="secondary" onClick={onRetry}>
          Tekrar dene
        </button>
        <button type="button" className="primary" onClick={onNewGame} autoFocus>
          Yeni Oyun
        </button>
      </div>
    </Modal>
  );
}
