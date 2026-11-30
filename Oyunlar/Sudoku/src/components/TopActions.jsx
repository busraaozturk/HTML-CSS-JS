import { GearIcon } from './Icons.jsx';

/** Sağ üst köşedeki ayarlar butonu (İstatistikler ve Başarımlar sol menüde) */
export default function TopActions({ onOpen }) {
  return (
    <div className="top-actions">
      <button type="button" className="round-button" onClick={() => onOpen('settings')} title="Ayarlar" aria-label="Ayarlar">
        <GearIcon size={24} />
      </button>
    </div>
  );
}
