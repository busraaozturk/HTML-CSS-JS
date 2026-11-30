// Menüden açılan pencereler: İstatistikler, Başarımlar, Nasıl Oynanır?, Ayarlar
import { useState } from 'react';
import Modal from './Modal.jsx';
import { ChartIcon, TrophyIcon, HelpIcon, GearIcon, SunIcon, MoonIcon, LockIcon } from './Icons.jsx';
import { formatTime } from '../hooks/useTimer.js';
import { DIFFICULTIES } from '../logic/sudoku.js';
import { LEVELS, totals } from '../logic/stats.js';
import { ACHIEVEMENTS, unlockedIds } from '../logic/achievements.js';

export function StatsModal({ stats, onClose }) {
  const t = totals(stats);
  return (
    <Modal title="İstatistikler" icon={<ChartIcon size={24} />} onClose={onClose} wide>
      <div className="stat-tiles">
        <div className="stat-tile">
          <strong>{t.played}</strong>
          <span>Oynanan</span>
        </div>
        <div className="stat-tile">
          <strong>{t.won}</strong>
          <span>Kazanılan</span>
        </div>
        <div className="stat-tile">
          <strong>%{t.winRate}</strong>
          <span>Başarı</span>
        </div>
        <div className="stat-tile">
          <strong>{stats.bestStreak}</strong>
          <span>En iyi seri</span>
        </div>
      </div>
      <table className="stat-table">
        <thead>
          <tr>
            <th>Seviye</th>
            <th>Oynanan</th>
            <th>Kazanılan</th>
            <th>En iyi süre</th>
          </tr>
        </thead>
        <tbody>
          {LEVELS.map((l) => {
            const s = stats.levels[l];
            return (
              <tr key={l}>
                <td>{DIFFICULTIES[l].label}</td>
                <td>{s.played}</td>
                <td>{s.won}</td>
                <td>{s.best === null ? '—' : formatTime(s.best)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="modal-note">Biten (kazanılan ya da 3 hatayla kaybedilen) oyunlar sayılır.</p>
    </Modal>
  );
}

export function AchievementsModal({ stats, onClose }) {
  const unlocked = unlockedIds(stats);
  return (
    <Modal title="Başarımlar" icon={<TrophyIcon size={24} />} onClose={onClose} wide>
      <p className="modal-note">
        {unlocked.size} / {ACHIEVEMENTS.length} başarım açıldı
      </p>
      <ul className="achievement-list">
        {ACHIEVEMENTS.map((a) => {
          const open = unlocked.has(a.id);
          return (
            <li key={a.id} className={open ? 'unlocked' : 'locked'}>
              <span className="achievement-icon">{open ? <TrophyIcon size={22} /> : <LockIcon size={20} />}</span>
              <span>
                <strong>{a.title}</strong>
                <small>{a.desc}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

export function HelpModal({ onClose, onStartTour }) {
  return (
    <Modal title="Nasıl Oynanır?" icon={<HelpIcon size={24} />} onClose={onClose} wide>
      <div className="help">
        <div className="help-tour">
          <span>Ekran üzerinde adım adım görmek ister misin?</span>
          <button type="button" className="primary" onClick={onStartTour}>
            Turu başlat
          </button>
        </div>
        <h3>Kurallar</h3>
        <ol>
          <li>Tahta 9×9'dur ve dokuz adet 3×3 kutudan oluşur.</li>
          <li>Her satır, her sütun ve her 3×3 kutuda 1–9 rakamları birer kez bulunur.</li>
          <li>Başta verilen kalın rakamlar değiştirilemez.</li>
          <li>Tüm boşlukları kurallara uygun doldurunca kazanırsın. 3 hata yaparsan oyun biter.</li>
          <li>Hamle yaptığın bir oyunu bırakıp yeni oyuna geçersen o oyun kayıp sayılır.</li>
        </ol>
        <h3>Araçlar</h3>
        <ul>
          <li><strong>Not Al:</strong> Hücreye gelebilecek rakamları küçük not olarak yaz.</li>
          <li><strong>İpucu:</strong> Hangi hücreye ne geleceğini gösterir (oyun başına 3 hak).</li>
          <li><strong>Geri Al / İleri Al:</strong> Hamleleri geri al; hata sayacı geri alınmaz.</li>
        </ul>
        <h3>Klavye</h3>
        <dl className="shortcuts">
          <dt>1–9</dt><dd>Rakam yaz</dd>
          <dt>Backspace</dt><dd>Sil</dd>
          <dt>Ok tuşları</dt><dd>Hücre seç</dd>
          <dt>N</dt><dd>Not modu</dd>
          <dt>H</dt><dd>İpucu</dd>
          <dt>Boşluk</dt><dd>Durdur / devam et</dd>
          <dt>Ctrl+Z / Ctrl+Y</dt><dd>Geri al / ileri al</dd>
        </dl>
      </div>
    </Modal>
  );
}

export function SettingsModal({ theme, onThemeChange, sound, onSoundChange, onPreviewSound, onResetStats, onClose }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Modal title="Ayarlar" icon={<GearIcon size={24} />} onClose={onClose}>
      <div className="setting-row">
        <span>Tema</span>
        <div className="segmented" role="radiogroup" aria-label="Tema">
          <button type="button" role="radio" aria-checked={theme === 'light'} className={theme === 'light' ? 'on' : ''} onClick={() => onThemeChange('light')}>
            <SunIcon size={18} /> Açık
          </button>
          <button type="button" role="radio" aria-checked={theme === 'dark'} className={theme === 'dark' ? 'on' : ''} onClick={() => onThemeChange('dark')}>
            <MoonIcon size={18} /> Koyu
          </button>
        </div>
      </div>
      <div className="setting-row">
        <span>Ses</span>
        <span className="sound-controls">
          {sound.enabled && (
            <input
              type="range"
              className="volume"
              min="0"
              max="100"
              step="5"
              value={Math.round(sound.volume * 100)}
              onChange={(e) => onSoundChange({ ...sound, volume: Number(e.target.value) / 100 })}
              onPointerUp={onPreviewSound}
              onKeyUp={onPreviewSound}
              aria-label="Ses seviyesi"
              aria-valuetext={`%${Math.round(sound.volume * 100)}`}
              style={{ '--fill': `${sound.volume * 100}%` }}
            />
          )}
          <button
            type="button"
            role="switch"
            aria-checked={sound.enabled}
            aria-label="Ses efektleri"
            className={`switch${sound.enabled ? ' on' : ''}`}
            onClick={() => onSoundChange({ ...sound, enabled: !sound.enabled })}
          >
            <span />
          </button>
        </span>
      </div>
      <div className="setting-row">
        <span>İstatistikler</span>
        {confirming ? (
          <span className="confirm">
            Emin misin?
            <button type="button" className="danger" onClick={() => { onResetStats(); setConfirming(false); }}>
              Sıfırla
            </button>
            <button type="button" className="secondary" onClick={() => setConfirming(false)}>
              Vazgeç
            </button>
          </span>
        ) : (
          <button type="button" className="secondary" onClick={() => setConfirming(true)}>
            Sıfırla
          </button>
        )}
      </div>
    </Modal>
  );
}
