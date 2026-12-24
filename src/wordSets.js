import SET_DATA from './wordSets.json';
import { buildSkeleton, readLetter } from './letterShaping';
import { WORDS } from './wordList';
import { clipName } from './clip';

// Words that are also in the main list share its recording. The rest are named
// after how they sound: public/audio/sets/nafas.mp3.
const audioIds = new Map(WORDS.map((w) => [w.persian, w.id]));

/** Groups of words that are identical once their dots are removed. */
export const WORD_SETS = SET_DATA.map(({ id, words, alsoWords }) => ({
  id,
  // Real words that fit the skeleton but are too rare or awkward to ask for.
  alsoWords,
  words: words.map(([persian, transliteration, translation]) => ({
    persian,
    transliteration,
    translation,
    audioId: audioIds.get(persian) ?? `sets/${clipName(transliteration)}`,
  })),
  letters: buildSkeleton(words[0][0]).map((l, index) => ({ ...l, id: index })),
}));

/**
 * What the learner's dots spell. Returns { type, ... }:
 *   unfinished  a letter that needs dots has none
 *   unreadable  a letter has dots that no Persian letter has
 *   word        one of the words in the set
 *   also        a real word the set doesn't ask for
 *   other       letters that spell something not listed
 */
export const readAttempt = (set, board) => {
  const made = set.letters.map((l) => readLetter(l, board[l.id]));
  const unreadable = set.letters.filter((_, i) => made[i] === null);
  if (unreadable.length > 0) {
    const isBare = unreadable.every((l) => board[l.id].top + board[l.id].bottom === 0);
    return { type: isBare ? 'unfinished' : 'unreadable', letters: unreadable };
  }

  const persian = made.join('');
  const word = set.words.find((w) => w.persian === persian);
  if (word) return { type: 'word', persian, word };
  return { type: set.alsoWords.includes(persian) ? 'also' : 'other', persian };
};
