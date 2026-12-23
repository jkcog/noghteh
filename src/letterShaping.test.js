import { describe, it, expect } from 'vitest';
import { buildLetters, lookalikes, readLetter } from './letterShaping';

const lastLetter = (word) => buildLetters(word).at(-1);

describe('ی', () => {
  it('has no dots at the end of a word', () => {
    ['ماهی', 'آبی', 'چای'].forEach((word) =>
      expect(lastLetter(word).target, word).toEqual({ top: 0, bottom: 0 }),
    );
  });

  it('keeps its two dots inside a word', () => {
    expect(buildLetters('شیر')[1].target).toEqual({ top: 0, bottom: 2 });
  });
});

describe('lookalikes', () => {
  const chars = (ch, joins) => lookalikes(ch, joins).map((l) => l.ch);

  it('groups the six teeth inside a word', () => {
    expect(chars('ن', { prevJoins: true, nextJoins: true })).toEqual([
      'ب', 'پ', 'ت', 'ث', 'ن', 'ی',
    ]);
  });

  it('separates ن and ی at the end of a word', () => {
    expect(chars('ب', { prevJoins: true })).toEqual(['ب', 'پ', 'ت', 'ث']);
    expect(chars('ن', { prevJoins: true })).toEqual(['ن']);
  });

  it('pairs ف with ق only when they join the next letter', () => {
    expect(chars('ق', { nextJoins: true })).toEqual(['ف', 'ق']);
    expect(chars('ق', { prevJoins: true })).toEqual(['ق']);
  });
});

describe('readLetter', () => {
  const tooth = buildLetters('شیر')[1];

  it('names the letter the dots make', () => {
    expect(readLetter(tooth, { top: 1, bottom: 0 })).toBe('ن');
    expect(readLetter(tooth, { top: 0, bottom: 1 })).toBe('ب');
  });

  it('returns null when no letter has those dots', () => {
    expect(readLetter(tooth, { top: 1, bottom: 1 })).toBeNull();
  });
});
