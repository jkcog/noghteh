// The board is a list of dots in the order they were placed: [{ id, position }],
// where id is the letter and position is 'top' or 'bottom'.

const same = (a, b) => a.id === b.id && a.position === b.position;

export const boardFrom = (word, moves) => {
  const board = Object.fromEntries(
    word.letters.map((l) => [l.id, { top: 0, bottom: 0 }]),
  );
  moves.forEach((m) => {
    if (board[m.id]) board[m.id][m.position] += 1;
  });
  return board;
};

/**
 * Adds a dot. A fourth in the same place clears that place instead. Once
 * `allowance` is used up, the oldest dot on an unlocked letter is reused.
 */
export const addDot = (moves, move, { allowance = Infinity, lockedIds = [] } = {}) => {
  if (moves.filter((m) => same(m, move)).length >= 3) {
    return moves.filter((m) => !same(m, move));
  }
  if (moves.length < allowance) return [...moves, move];
  const oldest = moves.findIndex((m) => !lockedIds.includes(m.id));
  if (oldest === -1) return moves;
  return [...moves.filter((_, i) => i !== oldest), move];
};

export const removeDot = (moves, move) => {
  const latest = moves.findLastIndex((m) => same(m, move));
  return moves.filter((_, i) => i !== latest);
};

export const clearLetterDots = (moves, id) => moves.filter((m) => m.id !== id);
