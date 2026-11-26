import Cell from './Cell.jsx';
import { rowOf, colOf, boxOf } from '../logic/sudoku.js';

export default function Board({ board, notes, puzzle, hintIndex, selected, conflicts, onSelect }) {
  const selectedValue = selected !== null ? board[selected] : 0;

  const isRelated = (i) =>
    selected !== null &&
    i !== selected &&
    (rowOf(i) === rowOf(selected) || colOf(i) === colOf(selected) || boxOf(i) === boxOf(selected));

  return (
    <div className="board" role="grid">
      {board.map((value, i) => (
        <Cell
          key={i}
          index={i}
          value={value}
          notes={notes[i]}
          highlightDigit={selectedValue}
          isGiven={puzzle[i] !== 0}
          isHintTarget={i === hintIndex}
          isSelected={i === selected}
          isRelated={isRelated(i)}
          isSameValue={selectedValue !== 0 && value === selectedValue && i !== selected}
          isConflict={conflicts.has(i)}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
