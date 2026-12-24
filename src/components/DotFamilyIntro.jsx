import { useEffect, useRef, useState } from 'react';
import { buildGuide } from '../letterFamilies';
import { primaryLatinSound } from 'persian-core';

// Each letter here is a real Persian character, so its glyph already
// includes its own dots; just render the text, no dot overlay on top.
const LetterPreview = ({ char, sound }) => (
  <div className="letter-preview">
    <div className="preview-char">{char}</div>
    {sound && <div className="preview-sound">{sound}</div>}
  </div>
);

const WelcomeSlide = () => (
  <>
    <h2>Welcome to Noghteh</h2>
    <p className="family-intro-copy">
      Noghteh (نقطه, "dot") helps you learn to read and write Persian. Many
      letters share the exact same skeleton and differ only by where their
      dots are placed, so that's what you'll practice: look at a word's
      letter skeletons and place the right dots on each one to spell it.
    </p>
  </>
);

const FAMILY_COPY = {
  standalone: {
    title: 'One Shape, Many Letters',
    text: 'Many Persian letters share the same base shape. The placement of their dots is the only thing that tells them apart.',
  },
  tooth: {
    title: 'One Tooth, Six Letters',
    text: 'Inside a word, ن and ی shrink to the same small tooth as ب. At the end of a word ن gets its own bowl back, and ی has no dots at all.',
  },
  loop: {
    title: 'One Loop, Two Letters',
    text: 'ف and ق are the same loop inside a word. One dot is f, two dots is gh.',
  },
};

const FamilySlide = ({ family }) => {
  const { title, text } = FAMILY_COPY[family.kind ?? 'standalone'];
  return (
    <>
      <h2>{title}</h2>
      <p className="family-intro-copy">{text}</p>
      <div className="family-group">
        <div className="family-base">
          <LetterPreview char={family.base} />
          <span className="family-arrow">+ dots →</span>
        </div>
        <div className="family-letters">
          {family.letters.map((ch, i) => (
            <LetterPreview
              key={ch}
              char={family.shapes?.[i] ?? ch}
              sound={primaryLatinSound(ch)}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export const DotFamilyIntro = ({ onClose }) => {
  const [families] = useState(buildGuide);
  const [slide, setSlide] = useState(0);
  const totalSlides = families.length + 1;
  const isLastSlide = slide === totalSlides - 1;

  const goNext = () => setSlide((s) => Math.min(s + 1, totalSlides - 1));
  const goBack = () => setSlide((s) => Math.max(s - 1, 0));

  const cardRef = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    cardRef.current.focus();
    return () => opener?.focus?.();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    // Keep Tab inside the dialog.
    const buttons = [...cardRef.current.querySelectorAll('button')];
    const last = buttons[buttons.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === buttons[0] || active === cardRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      buttons[0].focus();
    }
  };

  return (
    <div className="family-intro-overlay" onClick={onClose}>
      <div
        className="family-intro-card"
        onClick={(e) => e.stopPropagation()}
        ref={cardRef}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-modal="true"
        aria-label="Welcome to Noghteh"
      >
        <div className="family-intro-content">
          {slide === 0 ? <WelcomeSlide /> : <FamilySlide family={families[slide - 1]} />}
        </div>

        <div className="family-intro-progress">
          {Array.from({ length: totalSlides }).map((_, i) => (
            <span
              key={i}
              className={`family-intro-dot${i === slide ? ' active' : ''}`}
            />
          ))}
        </div>

        <div className="family-intro-nav">
          {slide === 0 && (
            <button className="btn family-intro-back family-intro-skip" onClick={onClose}>
              Skip
            </button>
          )}
          {slide > 0 && (
            <button className="btn btn-restart family-intro-back" onClick={goBack}>
              Back
            </button>
          )}
          {isLastSlide ? (
            <button className="btn family-intro-close" onClick={onClose}>
              Got it
            </button>
          ) : (
            <button className="btn family-intro-next" onClick={goNext}>
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
