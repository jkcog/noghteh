import { useEffect } from 'react';
import './App.css';
import { useGameLogic } from './hooks/useGameLogic';
import { usePersianAudio } from './hooks/usePersianAudio';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useDotFamilyIntro } from './hooks/useDotFamilyIntro';
import { Inventory } from './components/Inventory';
import { GameInterface } from './components/GameInterface';
import { CategoryToolbar } from './components/CategoryToolbar';
import { DotControls } from './components/DotControls';
import { MistakeNotes } from './components/MistakeNotes';
import { DotFamilyIntro } from './components/DotFamilyIntro';
import { LightbulbIcon } from './components/Icons/LightbulbIcon';
import { SpeakerIcon } from './components/Icons/SpeakerIcon';
import { InfoIcon } from './components/Icons/InfoIcon';
import { EyeClosed, EyeOpen } from './components/Icons/EyeIcon';

export default function NoghtehGame() {
  const {
    currentWord,
    boardState,
    dotsRemaining,
    gameState,
    handleNextWord,
    handleZoneClick,
    handleRightClick,
    isShaking,
    mistakes,
    misses,
    selectedIndex,
    selectLetter,
    clearLetter,
    checkWin,
    showHints,
    toggleHints,
    isHardMode,
    toggleHardMode,
    streak,
    bestStreak,
    currentCategory,
    switchCategory,
    getCategoryStars,
    isCategoryUnlocked,
  } = useGameLogic();

  const playAudio = usePersianAudio();
  const playSfx = useSoundEffects();
  const { isIntroOpen, openIntro, closeIntro } = useDotFamilyIntro();

  useEffect(() => {
    if (gameState === 'won') {
      playSfx('win');
    } else if (gameState === 'error') {
      playSfx('error');
    }
  }, [gameState, playSfx]);

  const canCheck = dotsRemaining === 0 && gameState === 'playing';

  return (
    <div className="container">
      <a className="hub-link" href="https://jkcog.github.io/persian-resources/" dir="ltr">
        ← Persian Learning Center
      </a>
      <CategoryToolbar
        streak={streak}
        bestStreak={bestStreak}
        currentCategory={currentCategory}
        onSelectCategory={switchCategory}
        getCategoryStars={getCategoryStars}
        isCategoryUnlocked={isCategoryUnlocked}
      />
      <div className="header">
        <h1>
          Noghteh <span className="fa" lang="fa">نقطه</span>
        </h1>
        <p className="instructions">
          Tap above or below a letter to add its dots, or pick a letter and use
          the buttons.
        </p>

        <div className="target-section">
          <p className="target-label">
            Target:
            <button
              onClick={toggleHardMode}
              className={`visibility-toggle ${isHardMode ? 'active' : ''}`}
              title={isHardMode ? 'Show Pronunciation' : 'Hide Pronunciation'}
            >
              {isHardMode ? <EyeClosed /> : <EyeOpen />}
            </button>
            <strong
              className={`transliteration-text ${isHardMode && gameState !== 'won' ? 'hidden' : ''}`}
            >
              {currentWord.transliteration}
            </strong>
            {currentWord.translation}
          </p>
        </div>

        <div className="header-controls">
          <button
            className="icon-btn-wrapper"
            onClick={() => playAudio(currentWord.id)}
            title="Listen"
          >
            <div className="icon-circle">
              <SpeakerIcon />
            </div>
            <span className="icon-label">Listen</span>
          </button>

          <button
            className={`icon-btn-wrapper ${showHints ? 'active' : ''}`}
            onClick={toggleHints}
            title={showHints ? 'Hide Hints' : 'Show Hints'}
          >
            <div className="icon-circle">
              <LightbulbIcon filled={showHints} />
            </div>
            <span className="icon-label">Hint</span>
          </button>

          <button
            className="icon-btn-wrapper"
            onClick={openIntro}
            title="Guide"
          >
            <div className="icon-circle">
              <InfoIcon />
            </div>
            <span className="icon-label">Guide</span>
          </button>
        </div>
      </div>

      {isIntroOpen && <DotFamilyIntro onClose={closeIntro} />}

      <Inventory
        totalAllowance={currentWord.dotAllowance}
        dotsRemaining={dotsRemaining}
      />

      <GameInterface
        currentWord={currentWord}
        boardState={boardState}
        handleZoneClick={handleZoneClick}
        handleRightClick={handleRightClick}
        gameState={gameState}
        isShaking={isShaking}
        showHints={showHints}
        mistakes={mistakes}
        clearLetter={clearLetter}
        selectedIndex={selectedIndex}
        selectLetter={selectLetter}
        onCheck={() => {
          if (gameState === 'won') handleNextWord();
          else if (canCheck) checkWin();
        }}
      />

      {gameState !== 'won' && (
        <DotControls
          letters={currentWord.letters}
          boardState={boardState}
          selectedIndex={selectedIndex}
          selectLetter={selectLetter}
          handleZoneClick={handleZoneClick}
          clearLetter={clearLetter}
        />
      )}

      <div className={`message ${gameState}`} role="status">
        {gameState === 'won' ? (
          <>
            <span>!Well done</span>
            <span>آفرین!</span>
          </>
        ) : gameState === 'error' ? (
          <span dir="ltr">Not quite</span>
        ) : (
          ''
        )}
      </div>

      <MistakeNotes
        word={currentWord}
        mistakes={mistakes}
        showAnswer={misses > 1}
      />

      {gameState !== 'won' ? (
        <button
          className={`btn ${canCheck ? '' : 'disabled'}`}
          onClick={checkWin}
          disabled={!canCheck}
        >
          Check Word
        </button>
      ) : (
        <button className="btn btn-restart" onClick={handleNextWord}>
          Next Word &rarr;
        </button>
      )}

      <footer className="footer">
        <div className="footer-content">
          <span>Created by </span>
          <a
            href="https://github.com/jkcog"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            Jack Coggin
          </a>
          <span className="separator">•</span>
          <a
            href="https://github.com/jkcog/noghteh"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            View Source
          </a>
        </div>
      </footer>
    </div>
  );
}
