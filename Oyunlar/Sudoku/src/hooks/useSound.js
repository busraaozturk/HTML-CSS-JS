import { useCallback, useEffect, useRef, useState } from 'react';
import { playSound } from '../audio/sound.js';

const SOUND_KEY = 'sudoku.sound';
const DEFAULTS = { enabled: true, volume: 0.4 }; // ilk açılışta açık, %40

function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SOUND_KEY));
    if (raw && typeof raw.enabled === 'boolean' && raw.volume >= 0 && raw.volume <= 1) return raw;
  } catch {
    /* bozuk kayıt: varsayılanlar */
  }
  return DEFAULTS;
}

/** Ses ayarları (açık/kapalı, seviye) + play(name). Ayarlar tarayıcıda hatırlanır. */
export function useSound() {
  const [sound, setSound] = useState(loadSettings);
  const ref = useRef(sound);
  ref.current = sound;

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, JSON.stringify(sound));
    } catch {
      /* depolama kapalıysa sadece bu oturumda geçerli */
    }
  }, [sound]);

  // Sabit referans: ayar değişince oyun kodundaki bağımlılıklar yenilenmesin
  const play = useCallback((name) => {
    const { enabled, volume } = ref.current;
    if (enabled) playSound(name, volume);
  }, []);

  return { sound, setSound, play };
}
