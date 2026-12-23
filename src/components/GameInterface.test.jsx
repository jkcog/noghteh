import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GameInterface } from './GameInterface';
import { DotControls } from './DotControls';
import { buildLetters } from '../letterShaping';

const letters = buildLetters('شیر').map((l, id) => ({ ...l, id }));
const boardState = Object.fromEntries(
  letters.map((l) => [l.id, { top: 0, bottom: 0 }]),
);
const props = {
  boardState,
  selectedIndex: 1,
  selectLetter: vi.fn(),
  handleZoneClick: vi.fn(),
  handleRightClick: vi.fn(),
  clearLetter: vi.fn(),
  onCheck: vi.fn(),
};

describe('Playing without a mouse', () => {
  beforeEach(() => vi.clearAllMocks());

  it('plays the whole board from the keyboard', () => {
    render(<GameInterface {...props} currentWord={{ letters }} />);
    const board = screen.getByRole('group');
    const press = (key) => fireEvent.keyDown(board, { key });

    press('ArrowLeft');
    expect(props.selectLetter).toHaveBeenLastCalledWith(2);
    press('ArrowRight');
    expect(props.selectLetter).toHaveBeenLastCalledWith(0);
    press('ArrowUp');
    expect(props.handleZoneClick).toHaveBeenLastCalledWith(1, 'top');
    press('ArrowDown');
    expect(props.handleZoneClick).toHaveBeenLastCalledWith(1, 'bottom');
    press('Backspace');
    expect(props.clearLetter).toHaveBeenCalledWith(1);
    press('Enter');
    expect(props.onCheck).toHaveBeenCalled();
  });

  it('acts on the selected letter from the buttons', () => {
    render(
      <DotControls
        {...props}
        letters={letters}
        boardState={{ ...boardState, 1: { top: 1, bottom: 0 } }}
      />,
    );

    fireEvent.click(screen.getByText('Dot below'));
    expect(props.handleZoneClick).toHaveBeenCalledWith(1, 'bottom');
    fireEvent.click(screen.getByText('Clear'));
    expect(props.clearLetter).toHaveBeenCalledWith(1);
    fireEvent.click(screen.getByLabelText('Next letter'));
    expect(props.selectLetter).toHaveBeenCalledWith(2);
    expect(screen.getByText('Letter 2 of 3: 1 dot above, 0 dots below.')).toBeTruthy();
  });
});
