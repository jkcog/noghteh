import { LetterColumn } from './LetterColumn';
import { useFitWord } from '../hooks/useFitWord';

const NO_DOTS = { top: 0, bottom: 0 };

export const GameInterface = ({
  currentWord,
  boardState,
  handleZoneClick,
  handleRightClick,
  clearLetter,
  selectedIndex,
  selectLetter,
  onCheck,
  gameState,
  isShaking,
  showHints,
  mistakes = [],
}) => {
  const wordRef = useFitWord(currentWord);

  const handleKeyDown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const { id } = currentWord.letters[selectedIndex];
    // Persian runs right to left, so the next letter is on the left.
    const actions = {
      ArrowLeft: () => selectLetter(selectedIndex + 1),
      ArrowRight: () => selectLetter(selectedIndex - 1),
      ArrowUp: () => handleZoneClick(id, 'top'),
      ArrowDown: () => handleZoneClick(id, 'bottom'),
      Backspace: () => clearLetter(id),
      Delete: () => clearLetter(id),
      Enter: onCheck,
    };
    if (!actions[e.key]) return;
    e.preventDefault();
    actions[e.key]();
  };

  return (
    <div
      className={`game-board ${gameState === 'won' ? 'won' : ''} ${isShaking ? 'shake' : ''}`}
      tabIndex={0}
      role="group"
      aria-label="Word board. Left and right arrows choose a letter, up and down arrows add a dot, Backspace clears the letter, Enter checks."
      onKeyDown={handleKeyDown}
    >
      <div className="word" ref={wordRef}>
        {currentWord.letters.map((letter, index) => (
          <LetterColumn
            key={letter.id}
            index={index}
            letter={letter}
            boardStateForLetter={boardState[letter.id] || NO_DOTS}
            handleZoneClick={handleZoneClick}
            handleRightClick={handleRightClick}
            onSelect={() => selectLetter(index)}
            isSelected={gameState !== 'won' && index === selectedIndex}
            isWrong={mistakes.some((m) => m.id === letter.id)}
            showHints={showHints}
          />
        ))}
      </div>
    </div>
  );
};
