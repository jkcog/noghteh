import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MistakeNotes } from './MistakeNotes';
import { buildLetters } from '../letterShaping';

const wordFor = (persian) => ({
  letters: buildLetters(persian).map((l, id) => ({ ...l, id })),
});

const notes = (persian, mistakes, showAnswer = false) =>
  render(
    <MistakeNotes
      word={wordFor(persian)}
      mistakes={mistakes}
      showAnswer={showAnswer}
    />,
  ).container.textContent;

describe('MistakeNotes', () => {
  const wrong = [{ id: 1, dots: { top: 1, bottom: 0 } }];

  it('names the letter that was made without giving the answer', () => {
    expect(notes('شیر', wrong)).toBe('Letter 2: you made ن (n).');
  });

  it('adds the answer once asked to', () => {
    expect(notes('شیر', wrong, true)).toContain('This word needs ی');
  });

  it('explains the dotless ی at the end of a word', () => {
    expect(notes('آبی', [{ id: 2, dots: { top: 0, bottom: 1 } }])).toContain(
      'has no dots at the end of a word',
    );
  });

  it('says so when no letter has those dots', () => {
    expect(notes('شیر', [{ id: 1, dots: { top: 2, bottom: 1 } }])).toContain(
      'no letter has those dots',
    );
  });
});
