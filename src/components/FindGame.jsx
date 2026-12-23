import { useFindGame } from '../hooks/useFindGame';
import { usePersianAudio } from '../hooks/usePersianAudio';
import { GameInterface } from './GameInterface';
import { DotControls } from './DotControls';
import { SpeakerIcon } from './Icons/SpeakerIcon';
import { Title } from './Title';

const Persian = ({ children }) => (
  <bdi className="note-letter" lang="fa">
    {children}
  </bdi>
);

const Result = ({ result, set }) => {
  if (!result) return null;
  const { type, persian } = result;
  if (type === 'word') {
    return (
      <>
        <Persian>{persian}</Persian> is {result.word.transliteration},{' '}
        {result.word.translation}.
      </>
    );
  }
  if (type === 'repeat') {
    return (
      <>
        You already have <Persian>{persian}</Persian>. Change a dot to find
        another.
      </>
    );
  }
  if (type === 'also') {
    return (
      <>
        <Persian>{persian}</Persian> is a real word, but not one of these{' '}
        {set.words.length}.
      </>
    );
  }
  if (type === 'other') {
    return (
      <>
        That spells <Persian>{persian}</Persian>, which isn&apos;t one of these{' '}
        {set.words.length}.
      </>
    );
  }
  const numbers = result.letters.map((l) => l.id + 1).join(' and ');
  const many = result.letters.length > 1;
  if (type === 'unfinished') {
    return many
      ? `Letters ${numbers} still need dots.`
      : `Letter ${numbers} still needs dots.`;
  }
  return `No Persian letter has the dots on ${many ? 'letters' : 'letter'} ${numbers}.`;
};

const WordRow = ({ word, isFound, isShown, hasClue, playAudio }) => {
  if (!isFound && !isShown) {
    return (
      <li className="set-word hidden-word">
        <span className="set-word-fa">?</span>
        <span>{hasClue ? word.translation : 'Not found yet'}</span>
      </li>
    );
  }
  return (
    <li className={`set-word ${isFound ? '' : 'shown-word'}`}>
      <span className="set-word-fa" lang="fa">
        {word.persian}
      </span>
      <span>
        <strong>{word.transliteration}</strong> {word.translation}
      </span>
      {word.audioId && (
        <button
          className="set-word-audio"
          onClick={() => playAudio(word.audioId)}
          aria-label={`Listen to ${word.transliteration}`}
        >
          <SpeakerIcon />
        </button>
      )}
    </li>
  );
};

export const FindGame = () => {
  const game = useFindGame();
  const playAudio = usePersianAudio();
  const { set, result, isComplete, showAll } = game;

  return (
    <>
      <div className="header">
        <Title />
        <p className="instructions">
          Take away the dots and these {set.words.length} words look the same.
          Add dots to find each one.
        </p>
      </div>

      <GameInterface
        currentWord={set}
        boardState={game.boardState}
        handleZoneClick={game.handleZoneClick}
        handleRightClick={game.handleRightClick}
        clearLetter={game.clearLetter}
        selectedIndex={game.selectedIndex}
        selectLetter={game.selectLetter}
        onCheck={game.check}
        gameState={result?.type === 'word' ? 'found' : 'playing'}
        mistakes={result?.letters ?? []}
      />
      <DotControls
        letters={set.letters}
        boardState={game.boardState}
        selectedIndex={game.selectedIndex}
        selectLetter={game.selectLetter}
        handleZoneClick={game.handleZoneClick}
        clearLetter={game.clearLetter}
      />

      <p className="find-result" role="status" dir="ltr">
        <Result result={result} set={set} />
      </p>

      {isComplete || showAll ? (
        <button className="btn" onClick={game.nextSet}>
          Next set
        </button>
      ) : (
        <button
          className={`btn ${game.canCheck ? '' : 'disabled'}`}
          onClick={game.check}
          disabled={!game.canCheck}
        >
          Check
        </button>
      )}

      <section className="word-set" dir="ltr">
        <h2>
          {game.foundHere.length} of {set.words.length} found
        </h2>
        <ul>
          {set.words.map((word) => (
            <WordRow
              key={word.persian}
              word={word}
              isFound={game.foundHere.includes(word.persian)}
              isShown={showAll}
              hasClue={game.clues.includes(word.persian)}
              playAudio={playAudio}
            />
          ))}
        </ul>
        {!isComplete && !showAll && (
          <div className="set-help">
            <button onClick={game.giveClue} disabled={!game.canGiveClue}>
              Give me a meaning
            </button>
            <button onClick={game.revealAll}>Show the rest</button>
          </div>
        )}
        <div className="set-nav">
          <button onClick={game.previousSet}>Previous</button>
          <span>
            Set {game.setNumber} of {game.setCount}
          </span>
          <button onClick={game.nextSet}>{isComplete ? 'Next' : 'Skip'}</button>
        </div>
      </section>
    </>
  );
};
