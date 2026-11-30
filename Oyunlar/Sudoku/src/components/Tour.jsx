import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const TOUR_KEY = 'sudoku.tourSeen';

/** Tur daha önce gösterildi mi? (depolama kapalıysa her açılışta çıkmasın diye "gösterildi" say) */
export function tourSeen() {
  try {
    return localStorage.getItem(TOUR_KEY) === '1';
  } catch {
    return true;
  }
}

function markTourSeen() {
  try {
    localStorage.setItem(TOUR_KEY, '1');
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
}

// Tahtanın ortasına yakın bir boş hücre (kenardaki hücreden daha anlaşılır)
function middleEmptyCell() {
  const cells = document.querySelectorAll('.board .cell:not(.given)');
  return cells[Math.floor(cells.length / 2)] ?? null;
}

const STEPS = [
  {
    target: '.board-card',
    title: 'Tahta',
    text: 'Her satırda, her sütunda ve her 3×3 kutuda 1–9 rakamları birer kez bulunur. Kalın rakamlar baştan verilir, değiştirilemez.',
  },
  {
    target: middleEmptyCell,
    title: 'Hücre seç',
    text: 'Boş bir hücreye tıkla ya da ok tuşlarıyla gez. Seçili hücre turuncu olur; aynı satır, sütun ve kutu hafifçe vurgulanır.',
  },
  {
    target: '.number-pad',
    title: 'Rakam yaz',
    text: 'Buradaki tuşlardan ya da klavyeden 1–9 yaz. Bir rakam tahtada 9 kez yer alınca tuşunun üstü çizilir.',
  },
  {
    target: '.tools-main .tool',
    title: 'Not Al',
    text: 'Emin değilsen not modunu aç (N). Rakamlar hücreye küçük aday notlar olarak yazılır, hata sayılmaz.',
  },
  {
    target: '.hint-tool',
    title: 'İpucu',
    text: 'Oyun başına 3 hakkın var (H). İpucu hücreyi doldurmaz; hangi hücreye ne geleceğini ve nedenini anlatır.',
  },
  {
    target: '.mistakes',
    title: 'Hata sayacı',
    text: 'Yanlış rakam kırmızı yanar ve hata sayılır. 3 hata yaparsan oyun biter.',
  },
  {
    target: '.play-button',
    title: 'Hazır mısın?',
    text: 'Başlayınca süre işler; Boşluk tuşuyla durdurup devam edebilirsin. Bu turu "Nasıl Oynanır?" penceresinden tekrar açabilirsin.',
  },
];

const GAP = 14; // hedef ile kart arası
const MARGIN = 12; // ekran kenarına en az uzaklık
const RING = 8; // vurgu çerçevesinin hedeften taşma payı

function findTarget(target) {
  return typeof target === 'function' ? target() : document.querySelector(target);
}

function clamp(v, min, max) {
  return Math.min(Math.max(v, min), Math.max(min, max));
}

// Kartı hedefin sağına / soluna / altına / üstüne, sığdığı ilk yere yerleştirir
function placeCard(r, cw, ch) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fits = {
    right: r.right + GAP + cw <= vw - MARGIN,
    left: r.left - GAP - cw >= MARGIN,
    bottom: r.bottom + GAP + ch <= vh - MARGIN,
    top: r.top - GAP - ch >= MARGIN,
  };
  const side = ['right', 'left', 'bottom', 'top'].find((s) => fits[s]);
  const midY = r.top + r.height / 2 - ch / 2;
  const midX = r.left + r.width / 2 - cw / 2;
  const spot = {
    right: [r.right + GAP, midY],
    left: [r.left - GAP - cw, midY],
    bottom: [midX, r.bottom + GAP],
    top: [midX, r.top - GAP - ch],
  }[side] ?? [(vw - cw) / 2, vh - ch - MARGIN]; // hiçbir yana sığmazsa ekranın altına
  return {
    left: clamp(spot[0], MARGIN, vw - cw - MARGIN),
    top: clamp(spot[1], MARGIN, vh - ch - MARGIN),
  };
}

/**
 * Rehberli tur: her adımda ilgili alanı vurgular, yanında kısa açıklama gösterir.
 * onClose(start): start=true ise oyuncu son adımda "Başla"ya basmıştır.
 */
export default function Tour({ onClose }) {
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState(null);
  const [pos, setPos] = useState(null);
  const cardRef = useRef(null);
  const nextRef = useRef(null);
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  const finish = useCallback(
    (start) => {
      markTourSeen();
      onClose(start);
    },
    [onClose],
  );

  // Hedefin yerini ölç (adım değişince ve pencere boyutu değişince)
  useLayoutEffect(() => {
    const measure = () => {
      const el = findTarget(current.target);
      if (!el) {
        setRect(null);
        return;
      }
      const b = el.getBoundingClientRect();
      setRect({
        left: b.left - RING,
        top: b.top - RING,
        width: b.width + RING * 2,
        height: b.height + RING * 2,
        right: b.right + RING,
        bottom: b.bottom + RING,
      });
    };
    measure();
    // Yazı tipi geç yüklenirse ya da düzen kayarsa yeniden ölç
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    const ro = new ResizeObserver(measure);
    ro.observe(document.documentElement);
    const el = findTarget(current.target);
    if (el) ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      alive = false;
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [current]);

  // Kartın boyu metne göre değişir: önce çiz, sonra ölçüp yerleştir
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (!rect) {
      setPos({
        left: (window.innerWidth - card.offsetWidth) / 2,
        top: (window.innerHeight - card.offsetHeight) / 2,
      });
      return;
    }
    setPos(placeCard(rect, card.offsetWidth, card.offsetHeight));
  }, [rect, step]);

  useEffect(() => {
    nextRef.current?.focus();
  }, [step]);

  const next = useCallback(() => (last ? finish(true) : setStep((s) => s + 1)), [last, finish]);
  const back = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') finish(false);
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') back();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish, next, back]);

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {/* Arkadaki oyuna tıklanmasın */}
      <div className={`tour-blocker${rect ? '' : ' dim'}`} />
      {rect && (
        <div
          className="tour-spotlight"
          style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
          aria-hidden="true"
        />
      )}

      <div
        ref={cardRef}
        className="tour-card"
        style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' }}
      >
        <span className="tour-count">
          {step + 1} / {STEPS.length}
        </span>
        <h2 id="tour-title">{current.title}</h2>
        <p>{current.text}</p>

        <div className="tour-dots" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.title} className={i === step ? 'on' : ''} />
          ))}
        </div>

        <div className="tour-actions">
          <button type="button" className="tour-skip" onClick={() => finish(false)}>
            Geç
          </button>
          <span className="tour-nav">
            {step > 0 && (
              <button type="button" className="secondary" onClick={back}>
                Geri
              </button>
            )}
            <button type="button" ref={nextRef} className="primary" onClick={next}>
              {last ? 'Başla' : 'İleri'}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
