import { useEffect, useId, useRef, useState } from 'react';
import { DIFFICULTIES } from '../logic/sudoku.js';
import { ChevronDownIcon, CheckIcon } from './Icons.jsx';

const OPTIONS = Object.entries(DIFFICULTIES).map(([value, { label }]) => ({ value, label }));

/**
 * Seviye seçici. Tarayıcının kendi açılır listesi tema renklerine uymadığı için
 * özel liste: fare, ok tuşları, Enter/Boşluk, Esc ve Home/End ile çalışır.
 */
export default function DifficultySelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0); // klavyeyle üzerinde durulan seçenek
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listId = useId();
  const current = OPTIONS.find((o) => o.value === value) ?? OPTIONS[0];

  const openList = () => {
    setActive(OPTIONS.indexOf(current));
    setOpen(true);
  };

  const choose = (option) => {
    setOpen(false);
    buttonRef.current?.blur(); // Boşluk / ok tuşları tekrar oyuna gitsin
    if (option.value !== value) onChange(option.value);
  };

  // Dışarı tıklanınca kapan
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const onKeyDown = (e) => {
    const keys = ['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Escape', 'Home', 'End', 'Tab'];
    if (!keys.includes(e.key)) return;
    if (!open) {
      if (e.key === 'Tab' || e.key === 'Escape') return;
      // Liste kapalıyken bu tuşlar oyuna (durdur / hücre taşı) gitmesin, listeyi açsın
      e.preventDefault();
      e.stopPropagation();
      openList();
      return;
    }
    if (e.key === 'Tab') {
      setOpen(false);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'ArrowDown') setActive((i) => Math.min(OPTIONS.length - 1, i + 1));
    else if (e.key === 'ArrowUp') setActive((i) => Math.max(0, i - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(OPTIONS.length - 1);
    else if (e.key === 'Escape') setOpen(false);
    else choose(OPTIONS[active]); // Enter / Boşluk
  };

  return (
    <div className={`select${open ? ' open' : ''}`} ref={rootRef} onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        className="select-button"
        onClick={() => (open ? setOpen(false) : openList())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Seviye: ${current.label}`}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
      >
        <span>{current.label}</span>
        <ChevronDownIcon size={20} />
      </button>

      {open && (
        <ul className="select-list" id={listId} role="listbox" aria-label="Seviye">
          {OPTIONS.map((option, i) => (
            <li
              key={option.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={option.value === value}
              className={`${option.value === value ? 'selected' : ''}${i === active ? ' active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()} // odak butonda kalsın
              onClick={() => choose(option)}
            >
              <span>{option.label}</span>
              <span className="select-meta">{DIFFICULTIES[option.value].clues} ipucu</span>
              <span className="select-check">{option.value === value && <CheckIcon size={18} />}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
