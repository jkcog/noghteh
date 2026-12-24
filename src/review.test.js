import { describe, it, expect } from 'vitest';
import { GAPS, pickNext, recordAttempt } from './review';

const NOW = 1_000_000;
const words = [1, 2, 3, 4, 5].map((id) => ({ id }));
const first = () => 0;

describe('recordAttempt', () => {
  it('lengthens the gap after each clean solve', () => {
    let reviews = recordAttempt({}, 1, true, NOW);
    expect(reviews[1]).toEqual({ step: 1, due: NOW + GAPS[0] });
    reviews = recordAttempt(reviews, 1, true, NOW);
    expect(reviews[1]).toEqual({ step: 2, due: NOW + GAPS[1] });
  });

  it('starts over and is due at once after a miss', () => {
    const reviews = recordAttempt({ 1: { step: 4, due: 0 } }, 1, false, NOW);
    expect(reviews[1]).toEqual({ step: 0, due: NOW });
  });

  it('stops at the longest gap', () => {
    const reviews = recordAttempt({ 1: { step: GAPS.length, due: 0 } }, 1, true, NOW);
    expect(reviews[1].due).toBe(NOW + GAPS.at(-1));
  });
});

describe('pickNext', () => {
  it('puts due words ahead of new ones', () => {
    const reviews = { 4: { step: 0, due: NOW - 5 }, 5: { step: 0, due: NOW - 9 } };
    expect(pickNext(words, reviews, [], NOW, first).id).toBe(5);
  });

  it('picks a new word when nothing is due', () => {
    const reviews = { 1: { step: 1, due: NOW + 5 } };
    expect(pickNext(words, reviews, [], NOW, first).id).toBe(2);
  });

  it('lets three other words go by before a missed one returns', () => {
    const reviews = { 1: { step: 0, due: NOW } };
    expect(pickNext(words, reviews, [1, 2, 3], NOW, first).id).not.toBe(1);
    expect(pickNext(words, reviews, [2, 3, 4], NOW, first).id).toBe(1);
  });

  it('falls back to the word due soonest', () => {
    const reviews = Object.fromEntries(
      words.map((w) => [w.id, { step: 1, due: NOW + 10 - w.id }]),
    );
    expect(pickNext(words, reviews, [5], NOW, first).id).toBe(4);
  });

  it('still works with a single word', () => {
    expect(pickNext([{ id: 9 }], {}, [9], NOW, first).id).toBe(9);
  });
});
