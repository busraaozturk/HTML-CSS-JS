import { PencilIcon, EraserIcon, UndoIcon, RedoIcon, BulbIcon } from './Icons.jsx';

/** Sayı tuşlarının altındaki araç kartı: Not Al · Sil, altında Geri al · İleri al · İpucu */
export default function ToolsCard({
  disabled,
  notesMode,
  onToggleNotes,
  onErase,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  hintsLeft,
  onHint,
}) {
  return (
    <div className="tools-card">
      <div className="tools-main">
        <button
          type="button"
          className={`tool${notesMode ? ' active' : ''}`}
          onClick={onToggleNotes}
          aria-pressed={notesMode}
          title={`Not modu ${notesMode ? 'açık' : 'kapalı'} (N)`}
        >
          <PencilIcon size={20} />
          <span>Not Al</span>
        </button>
        <span className="tools-divider" aria-hidden="true" />
        <button type="button" className="tool" onClick={onErase} disabled={disabled} title="Sil (Backspace)">
          <EraserIcon size={20} />
          <span>Sil</span>
        </button>
      </div>

      <div className="tools-extra">
        <button type="button" className="tool small" onClick={onUndo} disabled={!canUndo} title="Geri al (Ctrl+Z)">
          <UndoIcon size={20} />
          <span>Geri Al</span>
        </button>
        <button type="button" className="tool small" onClick={onRedo} disabled={!canRedo} title="İleri al (Ctrl+Y)">
          <RedoIcon size={20} />
          <span>İleri Al</span>
        </button>
        <button
          type="button"
          className="tool small hint-tool"
          onClick={onHint}
          disabled={disabled || hintsLeft <= 0}
          title={hintsLeft > 0 ? `İpucu al (H) — ${hintsLeft} hak kaldı` : 'İpucu hakkın bitti'}
          aria-label={`İpucu al, ${hintsLeft} hak kaldı`}
        >
          <BulbIcon size={20} />
          <span>İpucu</span>
          <span className="hint-badge">{hintsLeft}</span>
        </button>
      </div>
    </div>
  );
}
