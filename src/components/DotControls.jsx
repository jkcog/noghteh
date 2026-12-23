const plural = (n) => `${n} ${n === 1 ? 'dot' : 'dots'}`;

/** Buttons that act on the selected letter, for small screens, keyboards and screen readers. */
export const DotControls = ({
  letters,
  boardState,
  selectedIndex,
  selectLetter,
  handleZoneClick,
  clearLetter,
}) => {
  const { id } = letters[selectedIndex];
  const dots = boardState[id] || { top: 0, bottom: 0 };

  return (
    <div className="dot-controls" role="group" aria-label="Selected letter" dir="ltr">
      {/* The next letter is the one to the left. */}
      <button
        className="dot-control step"
        onClick={() => selectLetter(selectedIndex + 1)}
        disabled={selectedIndex === letters.length - 1}
        aria-label="Next letter"
      >
        ‹
      </button>
      <button className="dot-control" onClick={() => handleZoneClick(id, 'top')}>
        Dot above
      </button>
      <button
        className="dot-control"
        onClick={() => handleZoneClick(id, 'bottom')}
      >
        Dot below
      </button>
      <button
        className="dot-control"
        onClick={() => clearLetter(id)}
        disabled={dots.top + dots.bottom === 0}
      >
        Clear
      </button>
      <button
        className="dot-control step"
        onClick={() => selectLetter(selectedIndex - 1)}
        disabled={selectedIndex === 0}
        aria-label="Previous letter"
      >
        ›
      </button>
      <span className="sr-only" aria-live="polite">
        {`Letter ${selectedIndex + 1} of ${letters.length}: ${plural(dots.top)} above, ${plural(dots.bottom)} below.`}
      </span>
    </div>
  );
};
