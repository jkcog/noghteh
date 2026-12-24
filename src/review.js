// Which word to show next. Each word played gets a record { step, due }: a clean
// solve moves it to a longer gap, a hint or a mistake makes it due straight away.

const DAY = 24 * 60 * 60 * 1000;
export const GAPS = [1, 3, 7, 21, 60].map((days) => days * DAY);

// A missed word is due at once, so hold it back until this many others have gone by.
export const SPACING = 3;

export const recordAttempt = (reviews, id, clean, now) => {
  const step = clean ? Math.min((reviews[id]?.step ?? 0) + 1, GAPS.length) : 0;
  return { ...reviews, [id]: { step, due: clean ? now + GAPS[step - 1] : now } };
};

/** Due words first (oldest first), then new ones, then whatever is due soonest. */
export const pickNext = (words, reviews, recentIds, now, random = Math.random) => {
  const keepBack = Math.min(SPACING, words.length - 1);
  const recent = new Set(keepBack > 0 ? recentIds.slice(-keepBack) : []);
  const pool = words.filter((w) => !recent.has(w.id));

  const seen = pool
    .filter((w) => reviews[w.id])
    .sort((a, b) => reviews[a.id].due - reviews[b.id].due);
  if (seen.length > 0 && reviews[seen[0].id].due <= now) return seen[0];

  const unseen = pool.filter((w) => !reviews[w.id]);
  if (unseen.length > 0) return unseen[Math.floor(random() * unseen.length)];
  return seen[0];
};
