import { LogoMark, PlayIcon, ChartIcon, TrophyIcon, HelpIcon } from './Icons.jsx';

const MENU = [
  { panel: 'stats', label: 'İstatistikler', Icon: ChartIcon },
  { panel: 'achievements', label: 'Başarımlar', Icon: TrophyIcon },
  { panel: 'help', label: 'Nasıl Oynanır?', Icon: HelpIcon },
];

/** Sol sütun: logo + başlık + menü */
export default function SidePanel({ onNewGame, onOpen }) {
  return (
    <aside className="side">
      <div className="brand">
        <h1>
          <LogoMark />
          Sudoku
        </h1>
        <p className="tagline">Mantığını çalıştır, boşlukları tamamla.</p>
        <span className="tagline-bar" aria-hidden="true" />
      </div>

      <nav className="side-menu" aria-label="Oyun menüsü">
        <button type="button" className="menu-button cta" onClick={onNewGame}>
          <PlayIcon size={26} />
          <span className="menu-label">Yeni Oyun</span>
        </button>
        {MENU.map(({ panel, label, Icon }) => (
          // Dar ekranda yazı gizlenip sadece simge kalır; aria-label/title adı korur
          <button
            key={panel}
            type="button"
            className="menu-button"
            onClick={() => onOpen(panel)}
            aria-label={label}
            title={label}
          >
            <Icon size={26} />
            <span className="menu-label">{label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
