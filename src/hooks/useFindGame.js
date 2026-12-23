import { useMemo, useState } from 'react';
import { WORD_SETS, readAttempt } from '../wordSets';
import { addDot, boardFrom, clearLetterDots, removeDot } from '../dotMoves';
import { readObject } from '../storage';
import { useSoundEffects } from './useSoundEffects';

const STORAGE_KEY = 'noghteh_sets';

const isDone = (set, found) =>
  set.words.every((w) => found[set.id]?.includes(w.persian));

export const useFindGame = () => {
  // { [setId]: [persian, ...] }
  const [found, setFound] = useState(() => readObject(STORAGE_KEY));
  const [setIndex, setSetIndex] = useState(() =>
    Math.max(0, WORD_SETS.findIndex((s) => !isDone(s, found))),
  );
  const set = WORD_SETS[setIndex];

  const [moves, setMoves] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [clues, setClues] = useState([]);
  const [showAll, setShowAll] = useState(false);

  const boardState = useMemo(() => boardFrom(set, moves), [set, moves]);
  const playSfx = useSoundEffects();

  const foundHere = found[set.id] ?? [];
  const missing = set.words.filter((w) => !foundHere.includes(w.persian));
  const isComplete = missing.length === 0;

  const edit = (change) => {
    setMoves(change);
    setResult(null);
    playSfx('pop');
  };

  const handleZoneClick = (id, position) => {
    setSelectedIndex(id);
    edit((prev) => addDot(prev, { id, position }));
  };

  const handleRightClick = (e, id, position) => {
    e.preventDefault();
    if (boardState[id][position] > 0) {
      edit((prev) => removeDot(prev, { id, position }));
    }
  };

  const clearLetter = (id) => {
    if (moves.some((m) => m.id === id)) edit((prev) => clearLetterDots(prev, id));
  };

  const selectLetter = (index) =>
    setSelectedIndex(Math.max(0, Math.min(index, set.letters.length - 1)));

  const check = () => {
    // An empty board is allowed: some words, like رود, have no dots.
    if (result) return;
    const attempt = readAttempt(set, boardState);
    if (attempt.type !== 'word') {
      setResult(attempt);
      playSfx('error');
      return;
    }
    if (foundHere.includes(attempt.persian)) {
      setResult({ ...attempt, type: 'repeat' });
      return;
    }
    const next = { ...found, [set.id]: [...foundHere, attempt.persian] };
    setFound(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setResult(attempt);
    playSfx('win');
  };

  const giveClue = () => {
    const word = missing.find((w) => !clues.includes(w.persian));
    if (word) setClues([...clues, word.persian]);
  };

  const goToSet = (index) => {
    setSetIndex((index + WORD_SETS.length) % WORD_SETS.length);
    setMoves([]);
    setSelectedIndex(0);
    setResult(null);
    setClues([]);
    setShowAll(false);
  };

  return {
    set,
    setNumber: setIndex + 1,
    setCount: WORD_SETS.length,
    boardState,
    selectedIndex,
    selectLetter,
    handleZoneClick,
    handleRightClick,
    clearLetter,
    check,
    canCheck: !result,
    result,
    foundHere,
    isComplete,
    clues,
    giveClue,
    canGiveClue: missing.some((w) => !clues.includes(w.persian)) && !showAll,
    showAll,
    revealAll: () => setShowAll(true),
    nextSet: () => goToSet(setIndex + 1),
    previousSet: () => goToSet(setIndex - 1),
  };
};
