import { useEffect, useState, useCallback } from 'react';

/** `running` true iken her saniye artan sayaç. `initial`: kayıttan devam eden oyunun süresi. */
export function useTimer(running, initial = 0) {
  const [seconds, setSeconds] = useState(initial);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const reset = useCallback(() => setSeconds(0), []);

  return { seconds, reset };
}

export function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}
