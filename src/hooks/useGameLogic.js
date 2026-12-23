import { useState, useCallback, useMemo, useRef } from 'react';
import { useSoundEffects } from './useSoundEffects';
import { useProgression } from './useProgression';
import { DOT_WORDS, CATEGORY_CONFIG } from '../wordList';
import { pickNext, recordAttempt, SPACING } from '../review';
import { readObject } from '../storage';
import { addDot, boardFrom, clearLetterDots, removeDot } from '../dotMoves';

const REVIEW_KEY = 'noghteh_review';

const wordsIn = (category) => DOT_WORDS.filter((w) => w.category === category);

const isRight = (letter, dots) =>
  dots.top === letter.target.top && dots.bottom === letter.target.bottom;

const readCount = (key) => parseInt(localStorage.getItem(key) || '0');

export const useGameLogic = () => {
  const [currentCategory, setCurrentCategory] = useState('Basics');
  const { recordWin, getCategoryStars, isCategoryUnlocked } = useProgression();

  const [reviews, setReviews] = useState(() => readObject(REVIEW_KEY));
  const recentIdsRef = useRef([]);

  const [currentWord, setCurrentWord] = useState(() =>
    pickNext(wordsIn('Basics'), reviews, [], Date.now()),
  );
  const [history, setHistory] = useState([]);
  const boardState = useMemo(
    () => boardFrom(currentWord, history),
    [currentWord, history],
  );
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [gameState, setGameState] = useState('playing');
  const [isShaking, setIsShaking] = useState(false);
  const [showHints, setShowHints] = useState(false);

  // What was wrong at the last check: [{ id, dots }]. Letters that were right
  // are locked, so fixing one letter can't take dots from another.
  const [mistakes, setMistakes] = useState([]);
  const [lockedIds, setLockedIds] = useState([]);
  const [misses, setMisses] = useState(0);

  const [streak, setStreak] = useState(() => readCount('noghteh_streak'));
  const [bestStreak, setBestStreak] = useState(() =>
    readCount('noghteh_best_streak'),
  );
  const [isHardMode, setIsHardMode] = useState(
    () => localStorage.getItem('noghteh_hard_mode') === 'true',
  );

  const hintTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const usedHintRef = useRef(false);

  const playSfx = useSoundEffects();

  const dotsRemaining = currentWord.dotAllowance - history.length;

  const toggleHardMode = useCallback(() => {
    setIsHardMode((prev) => {
      const nextValue = !prev;
      localStorage.setItem('noghteh_hard_mode', nextValue);
      return nextValue;
    });
  }, []);

  const startWord = (word) => {
    clearTimeout(hintTimerRef.current);
    clearTimeout(shakeTimerRef.current);
    usedHintRef.current = false;
    setCurrentWord(word);
    setHistory([]);
    setSelectedIndex(0);
    setGameState('playing');
    setIsShaking(false);
    setShowHints(false);
    setMistakes([]);
    setLockedIds([]);
    setMisses(0);
  };

  const startNextWord = (category) => {
    recentIdsRef.current = [...recentIdsRef.current, currentWord.id].slice(-SPACING);
    startWord(
      pickNext(wordsIn(category), reviews, recentIdsRef.current, Date.now()),
    );
  };

  const switchCategory = (newCategory) => {
    if (newCategory === currentCategory) return;
    if (!isCategoryUnlocked(newCategory)) return;
    setCurrentCategory(newCategory);
    startNextWord(newCategory);
  };

  const handleNextWord = () => startNextWord(currentCategory);

  const toggleHints = () => {
    clearTimeout(hintTimerRef.current);
    if (gameState !== 'won') usedHintRef.current = true;
    const nextValue = !showHints;
    setShowHints(nextValue);
    if (nextValue) {
      hintTimerRef.current = setTimeout(() => setShowHints(false), 4500);
    }
  };

  const canEdit = (id) => gameState !== 'won' && !lockedIds.includes(id);

  const editBoard = (change) => {
    setHistory(change);
    if (gameState === 'error') setGameState('playing');
    playSfx('pop');
  };

  const handleZoneClick = (id, position) => {
    setSelectedIndex(currentWord.letters.findIndex((l) => l.id === id));
    if (!canEdit(id)) return;
    if (navigator.vibrate) navigator.vibrate(10);
    editBoard((moves) =>
      addDot(
        moves,
        { id, position },
        { allowance: currentWord.dotAllowance, lockedIds },
      ),
    );
  };

  const handleRightClick = (e, id, position) => {
    e.preventDefault();
    if (!canEdit(id) || boardState[id][position] === 0) return;
    editBoard((moves) => removeDot(moves, { id, position }));
  };

  const clearLetter = (id) => {
    if (!canEdit(id) || !history.some((m) => m.id === id)) return;
    editBoard((moves) => clearLetterDots(moves, id));
  };

  const selectLetter = (index) => {
    setSelectedIndex(
      Math.max(0, Math.min(index, currentWord.letters.length - 1)),
    );
  };

  const saveStreak = (value) => {
    setStreak(value);
    localStorage.setItem('noghteh_streak', value);
    if (value > bestStreak) {
      setBestStreak(value);
      localStorage.setItem('noghteh_best_streak', value);
    }
  };

  const saveAttempt = (clean) => {
    const next = recordAttempt(reviews, currentWord.id, clean, Date.now());
    setReviews(next);
    localStorage.setItem(REVIEW_KEY, JSON.stringify(next));
  };

  const checkWin = () => {
    if (gameState !== 'playing') return;

    const wrong = currentWord.letters.filter(
      (l) => !isRight(l, boardState[l.id]),
    );

    if (wrong.length === 0) {
      const clean = !usedHintRef.current && misses === 0;
      setGameState('won');
      setMistakes([]);
      saveAttempt(clean);
      saveStreak(clean ? streak + 1 : 0);
      if (clean) recordWin(currentWord.id);
      return;
    }

    setGameState('error');
    setMisses(misses + 1);
    setMistakes(wrong.map((l) => ({ id: l.id, dots: boardState[l.id] })));
    setLockedIds(
      currentWord.letters.filter((l) => !wrong.includes(l)).map((l) => l.id),
    );
    setSelectedIndex(currentWord.letters.indexOf(wrong[0]));
    saveStreak(0);
    setIsShaking(true);
    clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = setTimeout(() => setIsShaking(false), 600);
  };

  return {
    currentWord,
    boardState,
    dotsRemaining,
    gameState,
    isShaking,
    showHints,
    mistakes,
    misses,
    selectedIndex,
    selectLetter,
    clearLetter,
    isHardMode,
    toggleHardMode,
    toggleHints,
    handleNextWord,
    handleZoneClick,
    handleRightClick,
    checkWin,
    streak,
    bestStreak,
    currentCategory,
    switchCategory,
    getCategoryStars,
    isCategoryUnlocked,
    CATEGORY_CONFIG,
  };
};
