import { primaryLatinSound } from 'persian-core';
import { readLetter } from '../letterShaping';

// These also write vowels, so a single consonant sound would mislead.
const ALSO_VOWELS = 'اوهی';

const Letter = ({ ch }) => (
  <>
    <bdi className="note-letter" lang="fa">
      {ch}
    </bdi>
    {!ALSO_VOWELS.includes(ch) && ` (${primaryLatinSound(ch)})`}
  </>
);

const Made = ({ letter, dots }) => {
  if (letter.ch === 'ی' && !letter.nextJoins) {
    return (
      <>
        <Letter ch="ی" /> has no dots at the end of a word.
      </>
    );
  }
  const made = readLetter(letter, dots);
  if (!made) return 'no letter has those dots here.';
  return (
    <>
      you made <Letter ch={made} />.
    </>
  );
};

/** Names what each wrong letter reads as. The answer is held back until the second miss. */
export const MistakeNotes = ({ word, mistakes, showAnswer }) => {
  if (mistakes.length === 0) return null;
  return (
    <ul className="mistake-notes" dir="ltr">
      {mistakes.map(({ id, dots }) => {
        const index = word.letters.findIndex((l) => l.id === id);
        const letter = word.letters[index];
        return (
          <li key={id}>
            Letter {index + 1}: <Made letter={letter} dots={dots} />
            {showAnswer && (
              <>
                {' '}
                This word needs <Letter ch={letter.ch} />.
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
};
