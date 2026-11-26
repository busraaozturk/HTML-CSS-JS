export default function LoseModal({ maxMistakes, onRetry, onNewGame }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="lose-title">
      <div className="modal">
        <h2 id="lose-title">Oyun bitti 😕</h2>
        <p>{maxMistakes} hata yaptın.</p>
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onRetry}>
            Tekrar dene
          </button>
          <button type="button" className="primary" onClick={onNewGame} autoFocus>
            Yeni Oyun
          </button>
        </div>
      </div>
    </div>
  );
}
