// Geri al / ileri al için hamle geçmişi — saf fonksiyonlar.
// Durum: { board, notes, past, future }.
// Her geçmiş kaydı, hamleden önceki tahta + notların anlık görüntüsüdür
// ve değişen hücrenin indeksini taşır (geri alınca o hücre seçilsin diye).

const snapshot = (state, index) => ({ board: state.board, notes: state.notes, index });

/** Tahta/not değişikliğini geçmişe yazarak uygular; ileri al geçmişini siler. */
export function commit(state, next, index) {
  if (next.board === state.board && next.notes === state.notes) return state;
  return {
    ...state,
    board: next.board,
    notes: next.notes,
    past: [...state.past, snapshot(state, index)],
    future: [],
  };
}

/** Son hamleyi geri alır. Geri alınacak hamle yoksa durumu aynen döner. */
export function undo(state) {
  if (state.past.length === 0) return state;
  const entry = state.past[state.past.length - 1];
  return {
    ...state,
    board: entry.board,
    notes: entry.notes,
    past: state.past.slice(0, -1),
    future: [...state.future, snapshot(state, entry.index)],
  };
}

/** Geri alınan son hamleyi yeniden uygular. */
export function redo(state) {
  if (state.future.length === 0) return state;
  const entry = state.future[state.future.length - 1];
  return {
    ...state,
    board: entry.board,
    notes: entry.notes,
    past: [...state.past, snapshot(state, entry.index)],
    future: state.future.slice(0, -1),
  };
}

/** Son (geri alınacak / ileri alınacak) hamlenin hücresi. */
export const lastIndex = (stack) => (stack.length ? stack[stack.length - 1].index : null);
