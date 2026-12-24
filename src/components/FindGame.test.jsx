import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FindGame } from './FindGame';

vi.mock('../hooks/useSoundEffects', () => ({ useSoundEffects: () => vi.fn() }));

// The first set is کتاب and کباب. They differ only on the second letter.
const place = (container, letter, position, times = 1) => {
  const zone = container.querySelectorAll(`.${position}-zone`)[letter];
  for (let i = 0; i < times; i++) fireEvent.click(zone);
};

const findBook = (container) => {
  place(container, 1, 'top', 2);
  place(container, 3, 'bottom');
  fireEvent.click(screen.getByText('Check'));
};

describe('FindGame', () => {
  beforeEach(() => localStorage.clear());

  it('finds both words by changing the dots, then offers the next set', () => {
    const { container } = render(<FindGame />);

    findBook(container);
    expect(screen.getByText('1 of 2 found')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('is ketāb, book');

    // The last dot went on letter 4, so select letter 2 again before clearing it.
    fireEvent.click(container.querySelectorAll('.character')[1]);
    fireEvent.click(screen.getByText('Clear'));
    place(container, 1, 'bottom');
    fireEvent.click(screen.getByText('Check'));

    expect(screen.getByText('2 of 2 found')).toBeTruthy();
    fireEvent.click(screen.getByText('Next set'));
    expect(screen.getByText('Set 2 of 18')).toBeTruthy();
  });

  it('remembers found words between visits', () => {
    const { container, unmount } = render(<FindGame />);
    findBook(container);
    unmount();

    render(<FindGame />);
    expect(screen.getByText('1 of 2 found')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('noghteh_sets'))).toEqual({
      ketab: ['کتاب'],
    });
  });

  it('says when a word has already been found', () => {
    const { container } = render(<FindGame />);
    findBook(container);
    place(container, 0, 'top');
    fireEvent.contextMenu(container.querySelectorAll('.top-zone')[0]);
    fireEvent.click(screen.getByText('Check'));
    expect(screen.getByRole('status').textContent).toContain('You already have');
  });

  it('gives a meaning as a clue without giving the word', () => {
    render(<FindGame />);
    fireEvent.click(screen.getByText('Give me a meaning'));
    expect(screen.getByText('book')).toBeTruthy();
    expect(screen.queryByText('ketāb')).toBeNull();
  });

  it('shows the rest without counting them as found', () => {
    render(<FindGame />);
    fireEvent.click(screen.getByText('Show the rest'));
    expect(screen.getByText('ketāb')).toBeTruthy();
    expect(screen.getByText('0 of 2 found')).toBeTruthy();
    expect(localStorage.getItem('noghteh_sets')).toBeNull();
  });

  it('accepts a word that has no dots at all', () => {
    localStorage.setItem(
      'noghteh_sets',
      JSON.stringify({ ketab: ['کتاب', 'کباب'], lab: ['لب', 'لپ'] }),
    );
    render(<FindGame />);
    fireEvent.click(screen.getByText('Check'));
    expect(screen.getByRole('status').textContent).toContain('is rūd, river');
  });
});
