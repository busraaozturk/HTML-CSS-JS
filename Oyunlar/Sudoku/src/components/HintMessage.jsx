import { rowOf, colOf } from '../logic/sudoku.js';
import { BulbIcon } from './Icons.jsx';

/** Tahtanın altında gösterilen ipucu mesajı. Hücreyi doldurmaz; oyuncu rakamı kendisi yazar. */
export default function HintMessage({ hint, onClose }) {
  const where = `${rowOf(hint.index) + 1}. satır, ${colOf(hint.index) + 1}. sütun`;

  let text;
  if (hint.wrongValue !== null) {
    text = (
      <>
        <strong>{where}</strong> hücresindeki <strong>{hint.wrongValue}</strong> yanlış. Buraya{' '}
        <strong>{hint.value}</strong> gelmeli.
      </>
    );
  } else if (hint.onlyOption) {
    text = (
      <>
        <strong>{where}</strong> hücresine bak: satırındaki, sütunundaki ve kutusundaki rakamlar elenince buraya
        yalnızca <strong>{hint.value}</strong> gelebilir.
      </>
    );
  } else {
    text = (
      <>
        <strong>{where}</strong> hücresine <strong>{hint.value}</strong> gelmeli.
      </>
    );
  }

  return (
    <div className="hint-message" role="status">
      <span className="hint-message-icon">
        <BulbIcon />
      </span>
      <p>{text}</p>
      <button type="button" className="hint-message-close" onClick={onClose} aria-label="İpucunu kapat">
        ×
      </button>
    </div>
  );
}
