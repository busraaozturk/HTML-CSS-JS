import Modal from './Modal.jsx';

/** Hamle yapılmış oyunu bırakıp yenisine geçmeden önce sorulur: bırakılan oyun kayıp sayılır. */
export default function AbandonModal({ streak, onConfirm, onCancel }) {
  return (
    <Modal title="Oyunu bırakıyor musun?" onClose={onCancel}>
      <p className="modal-lead">Yarım kalan bu oyun kayıp sayılacak.</p>
      <p className="modal-note">
        {streak > 0
          ? `${streak} oyunluk galibiyet serin sıfırlanır.`
          : 'İstatistiklerde oynanan oyun olarak yazılır.'}
      </p>
      <div className="modal-actions">
        <button type="button" className="secondary" onClick={onCancel} autoFocus>
          Oyuna dön
        </button>
        <button type="button" className="danger" onClick={onConfirm}>
          Yeni oyuna geç
        </button>
      </div>
    </Modal>
  );
}
