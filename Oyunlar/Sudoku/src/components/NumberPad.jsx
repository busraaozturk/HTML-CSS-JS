import { SIZE } from '../logic/sudoku.js';

/**
 * Sağdaki dikey sayı listesi.
 * Bir rakam tahtada 9 kez yer alınca tamamlanmış sayılır: pasif olur ve üzeri çizilir.
 */
export default function NumberPad({ counts, onInput, disabled, notesMode }) {
  return (
    <div className={`number-pad${notesMode ? ' notes-mode' : ''}`}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
        const done = counts[n] >= SIZE;
        return (
          <button
            key={n}
            type="button"
            className={done ? 'done' : ''}
            onClick={() => onInput(n)}
            disabled={disabled || done}
            aria-label={done ? `${n} tamamlandı` : notesMode ? `${n} notu ekle/kaldır` : `${n} yaz`}
          >
            {n}
          </button>
        );
      })}
      <button type="button" className="erase" onClick={() => onInput(0)} disabled={disabled}>
        Sil
      </button>
    </div>
  );
}
