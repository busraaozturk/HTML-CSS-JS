import { useCallback, useEffect, useState } from 'react';

// index.html'deki küçük betik de aynı anahtarı kullanır (ilk açılışta renk yanıp sönmesin diye)
const THEME_KEY = 'sudoku.theme';

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function savedTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

/**
 * Açık / koyu tema.
 * Kullanıcı henüz seçmediyse işletim sisteminin temasını izler;
 * butonla seçim yapınca o seçim tarayıcıda hatırlanır.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => savedTheme() ?? systemTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Seçim yapılmadıysa sistem teması değişince uyum sağla
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const onChange = (e) => {
      if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* depolama kapalıysa sadece bu oturumda geçerli olur */
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
