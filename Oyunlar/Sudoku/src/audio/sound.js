// Ses efektleri: dosya yok, her ses Web Audio API ile kısa tonlardan üretilir.
// Her tarif notalardan oluşur: { f: frekans (Hz), to?: kaydığı frekans, t: başlama (sn),
// d: süre (sn), type: dalga tipi, g: ses yüksekliği (0–1) }

const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const C6 = 1046.5;

export const SOUNDS = {
  // rakam yazma: kısa yumuşak tık
  place: [{ f: 700, to: 560, t: 0, d: 0.07, type: 'sine', g: 0.55 }],
  // not ekleme: daha ince ve kısık
  note: [{ f: 1250, t: 0, d: 0.045, type: 'sine', g: 0.25 }],
  // silme: alçalan kısa ton
  erase: [{ f: 480, to: 280, t: 0, d: 0.09, type: 'triangle', g: 0.45 }],
  // geri al / ileri al
  undo: [{ f: 420, to: 330, t: 0, d: 0.08, type: 'triangle', g: 0.35 }],
  // hata: kısa, alçak "bzzt"
  error: [{ f: 170, to: 120, t: 0, d: 0.17, type: 'square', g: 0.16 }],
  // satır / sütun / kutu tamamlandı: yükselen iki nota
  unit: [
    { f: G5, t: 0, d: 0.12, type: 'sine', g: 0.4 },
    { f: C6, t: 0.09, d: 0.2, type: 'sine', g: 0.4 },
  ],
  // bir rakamın 9'u da yerleşti: daha parlak üç nota
  digit: [
    { f: 880, t: 0, d: 0.1, type: 'triangle', g: 0.4 },
    { f: 1174.66, t: 0.08, d: 0.1, type: 'triangle', g: 0.4 },
    { f: 1567.98, t: 0.16, d: 0.24, type: 'triangle', g: 0.4 },
  ],
  // ipucu: hafif pırıltı
  hint: [
    { f: 1318.5, t: 0, d: 0.08, type: 'triangle', g: 0.25 },
    { f: 1760, t: 0.06, d: 0.16, type: 'triangle', g: 0.22 },
  ],
  // kazanma: Do-Mi-Sol-Do
  win: [
    { f: C5, t: 0, d: 0.16, type: 'triangle', g: 0.45 },
    { f: E5, t: 0.13, d: 0.16, type: 'triangle', g: 0.45 },
    { f: G5, t: 0.26, d: 0.16, type: 'triangle', g: 0.45 },
    { f: C6, t: 0.39, d: 0.45, type: 'triangle', g: 0.5 },
  ],
  // kaybetme: alçalan iki nota
  lose: [
    { f: 392, t: 0, d: 0.22, type: 'triangle', g: 0.4 },
    { f: 293.66, t: 0.2, d: 0.4, type: 'triangle', g: 0.4 },
  ],
};

let ctx = null;

// Tarayıcılar sesi ancak kullanıcı bir şeye tıkladıktan / tuşa bastıktan sonra açar.
// Bu yüzden ses bağlamı ilk çalmada (her zaman bir kullanıcı hareketinin içinde) kurulur.
function context() {
  if (!ctx) {
    const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Bir sesi çalar. volume: 0–1 (ayarlardaki ses seviyesi). */
export function playSound(name, volume) {
  const notes = SOUNDS[name];
  if (!notes || volume <= 0) return;
  const ac = context();
  if (!ac) return;
  const now = ac.currentTime + 0.005;
  for (const n of notes) {
    const start = now + n.t;
    const end = start + n.d;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.f, start);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, end);
    // Tık sesi çıkmasın diye çok kısa yükselip yumuşakça söner
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(n.g * volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}
