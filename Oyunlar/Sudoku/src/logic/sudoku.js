// Sudoku oyun mantığı — React'ten bağımsız saf fonksiyonlar.
// Tahta: 81 elemanlı düz dizi, 0 = boş hücre.

export const SIZE = 9;
export const CELL_COUNT = SIZE * SIZE;

// Zorluk seviyeleri: tahtada kalan ipucu sayısı azaldıkça bulmaca zorlaşır.
export const DIFFICULTIES = {
  easy: { label: 'Kolay', clues: 40 },
  medium: { label: 'Orta', clues: 32 },
  hard: { label: 'Zor', clues: 26 },
};

export const rowOf = (index) => Math.floor(index / SIZE);
export const colOf = (index) => index % SIZE;
export const boxOf = (index) => Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);

// Her hücrenin aynı satır/sütun/kutudaki komşuları (kendisi hariç), bir kez hesaplanır.
export const PEERS = Array.from({ length: CELL_COUNT }, (_, i) => {
  const peers = [];
  for (let j = 0; j < CELL_COUNT; j++) {
    if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) {
      peers.push(j);
    }
  }
  return peers;
});

export function emptyBoard() {
  return new Array(CELL_COUNT).fill(0);
}

/** Değer bu hücreye kurallara uygun yerleştirilebilir mi? */
export function isValidPlacement(board, index, value) {
  return PEERS[index].every((p) => board[p] !== value);
}

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** En az adayı olan boş hücreyi bulur (çözücüyü hızlandırır). */
function pickCell(board) {
  let best = -1;
  let bestCandidates = null;
  for (let i = 0; i < CELL_COUNT; i++) {
    if (board[i] !== 0) continue;
    const candidates = DIGITS.filter((d) => isValidPlacement(board, i, d));
    if (best === -1 || candidates.length < bestCandidates.length) {
      best = i;
      bestCandidates = candidates;
      if (candidates.length <= 1) break;
    }
  }
  return { index: best, candidates: bestCandidates };
}

/** Çözüm sayısını `limit`e kadar sayar. Tahtayı değiştirmez. */
export function countSolutions(board, limit = 2) {
  const work = [...board];
  let count = 0;
  const search = () => {
    const { index, candidates } = pickCell(work);
    if (index === -1) {
      count++;
      return count >= limit;
    }
    for (const d of candidates) {
      work[index] = d;
      if (search()) return true;
    }
    work[index] = 0;
    return false;
  };
  search();
  return count;
}

/** Backtracking ile çözer; çözüm yoksa null döner. */
export function solve(board, randomize = false) {
  const work = [...board];
  const search = () => {
    const { index, candidates } = pickCell(work);
    if (index === -1) return true;
    for (const d of randomize ? shuffle(candidates) : candidates) {
      work[index] = d;
      if (search()) return true;
    }
    work[index] = 0;
    return false;
  };
  return search() ? work : null;
}

export function generateSolvedBoard() {
  return solve(emptyBoard(), true);
}

/**
 * Tek çözümlü rastgele bulmaca üretir.
 * @param {number} clues Hedef ipucu sayısı (Kolay ≈ 40).
 */
export function generatePuzzle(clues = 40) {
  const solution = generateSolvedBoard();
  const puzzle = [...solution];
  let filled = CELL_COUNT;
  for (const i of shuffle([...Array(CELL_COUNT).keys()])) {
    if (filled <= clues) break;
    const backup = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[i] = backup;
    } else {
      filled--;
    }
  }
  return { puzzle, solution };
}

/** Satır/sütun/kutuda tekrar eden rakamların hücre indeksleri. */
export function findConflicts(board) {
  const conflicts = new Set();
  for (let i = 0; i < CELL_COUNT; i++) {
    const v = board[i];
    if (v === 0) continue;
    for (const p of PEERS[i]) {
      if (board[p] === v) {
        conflicts.add(i);
        break;
      }
    }
  }
  return conflicts;
}

/**
 * İpucu verilecek hücreyi seçer.
 * 1) Seçili hücre değiştirilebilir ve yanlış/boşsa o hücre.
 * 2) Yanlış doldurulmuş bir hücre varsa önce o (oyuncuyu hatasından kurtarır).
 * 3) Yoksa en az aday rakamı olan boş hücre — yani mantıkla en kolay bulunacak olan.
 * Uygun hücre yoksa -1.
 * @param {(i: number) => boolean} isLocked İpucu verilmeyecek hücreler (başta verilenler vb.)
 */
export function findHintCell(board, solution, selected, isLocked) {
  const needsHelp = (i) => !isLocked(i) && board[i] !== solution[i];
  if (selected !== null && needsHelp(selected)) return selected;

  const wrong = [];
  let best = [];
  let bestCount = Infinity;
  for (let i = 0; i < CELL_COUNT; i++) {
    if (!needsHelp(i)) continue;
    if (board[i] !== 0) {
      wrong.push(i);
      continue;
    }
    const count = DIGITS.filter((d) => isValidPlacement(board, i, d)).length;
    if (count < bestCount) {
      bestCount = count;
      best = [i];
    } else if (count === bestCount) {
      best.push(i);
    }
  }
  const pool = wrong.length > 0 ? wrong : best;
  if (pool.length === 0) return -1;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Bu hamle hata sayılır mı? Silme (0) ve aynı rakamı tekrar yazmak sayılmaz;
 * çözümle uyuşmayan yeni bir rakam yazmak hatadır.
 */
export function isMistake(board, solution, index, value) {
  return value !== 0 && value !== board[index] && value !== solution[index];
}

export function isComplete(board) {
  return board.every((v) => v !== 0) && findConflicts(board).size === 0;
}
