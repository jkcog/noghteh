import { describe, it, expect } from 'vitest';
import { alignVowels } from 'persian-core';
import { WORD_SETS, readAttempt } from './wordSets';
import { analyseWord, buildLetters, buildSkeleton } from './letterShaping';

const skeletonOf = (persian) => buildSkeleton(persian).map((l) => l.char).join('|');
const dotsFor = (persian) =>
  Object.fromEntries(buildLetters(persian).map((l, i) => [i, l.target]));
const setOf = (persian) =>
  WORD_SETS.find((s) => s.words.some((w) => w.persian === persian));

describe('WORD_SETS', () => {
  it('only groups words that really are identical without dots', () => {
    WORD_SETS.forEach((set) => {
      const spellings = [...set.words.map((w) => w.persian), ...set.alsoWords];
      const skeletons = new Set(spellings.map(skeletonOf));
      expect(skeletons.size, spellings.join(' ')).toBe(1);
      expect(new Set(spellings).size).toBe(spellings.length);
      expect(set.words.length).toBeGreaterThan(1);
    });
  });

  it('has unique set ids', () => {
    expect(new Set(WORD_SETS.map((s) => s.id)).size).toBe(WORD_SETS.length);
  });

  it('never shows the same skeleton in two sets', () => {
    const skeletons = WORD_SETS.map((s) => skeletonOf(s.words[0].persian));
    expect(new Set(skeletons).size).toBe(skeletons.length);
  });

  it('accepts every word when its own dots are placed', () => {
    WORD_SETS.forEach((set) =>
      set.words.forEach((word) => {
        expect(readAttempt(set, dotsFor(word.persian)), word.persian).toMatchObject({
          type: 'word',
          persian: word.persian,
        });
      }),
    );
  });

  it('has transliterations that match the spelling', () => {
    WORD_SETS.forEach((set) =>
      set.words.forEach((w) => {
        const { ok, letters } = alignVowels(w.persian, w.transliteration);
        expect(ok, `${w.persian} "${w.transliteration}"`).toBe(true);
        expect(letters.length).toBe(analyseWord(w.persian).length);
      }),
    );
  });
});

describe('readAttempt', () => {
  const lionSet = setOf('شیر');

  it('recognises a real word the set does not ask for', () => {
    expect(readAttempt(setOf('خبر'), dotsFor('جبر')).type).toBe('also');
  });

  it('spells out anything else', () => {
    expect(readAttempt(lionSet, dotsFor('شنر'))).toEqual({
      type: 'other',
      persian: 'شنر',
    });
  });

  it('separates missing dots from impossible ones', () => {
    const bare = { top: 0, bottom: 0 };
    expect(readAttempt(lionSet, { 0: bare, 1: bare, 2: bare })).toMatchObject({
      type: 'unfinished',
      letters: [{ id: 1 }],
    });
    expect(
      readAttempt(lionSet, { 0: { top: 1, bottom: 0 }, 1: bare, 2: bare }).type,
    ).toBe('unreadable');
  });
});
