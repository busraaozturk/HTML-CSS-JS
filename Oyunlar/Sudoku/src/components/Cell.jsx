import { rowOf, colOf } from '../logic/sudoku.js';
import { hasNote, noteDigits } from '../logic/notes.js';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function Cell({
  index,
  value,
  notes,
  highlightDigit,
  isGiven,
  isHintTarget,
  isSelected,
  isRelated,
  isSameValue,
  isConflict,
  onSelect,
}) {
  const row = rowOf(index);
  const col = colOf(index);

  const classes = ['cell'];
  if (isGiven) classes.push('given');
  if (isHintTarget) classes.push('hint-target');
  if (isRelated) classes.push('related');
  if (isSameValue) classes.push('same-value');
  if (isSelected) classes.push('selected');
  if (isConflict) classes.push('conflict');
  if (col % 3 === 2 && col !== 8) classes.push('box-right');
  if (row % 3 === 2 && row !== 8) classes.push('box-bottom');

  const showNotes = value === 0 && notes !== 0;
  const label = value
    ? `, ${value}`
    : showNotes
      ? `, notlar: ${noteDigits(notes).join(' ')}`
      : ', boş';

  return (
    <button
      type="button"
      className={classes.join(' ')}
      onClick={() => onSelect(index)}
      aria-label={`Satır ${row + 1}, sütun ${col + 1}${label}`}
    >
      {value !== 0 && value}
      {showNotes && (
        // Notlar 3×3 küçük ızgarada, her rakam kendi yerinde (1 sol üst … 9 sağ alt)
        <span className="notes" aria-hidden="true">
          {DIGITS.map((d) => (
            <span key={d} className={d === highlightDigit && hasNote(notes, d) ? 'note match' : 'note'}>
              {hasNote(notes, d) ? d : ''}
            </span>
          ))}
        </span>
      )}
    </button>
  );
}
