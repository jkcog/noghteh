import { useState } from 'react';
import './App.css';
import { SpellGame } from './components/SpellGame';
import { FindGame } from './components/FindGame';

const MODES = [
  { key: 'spell', label: 'Spell a word', Game: SpellGame },
  { key: 'find', label: 'Find them all', Game: FindGame },
];

export default function App() {
  const [mode, setMode] = useState('spell');
  const { Game } = MODES.find((m) => m.key === mode);

  return (
    <div className="container">
      <a className="hub-link" href="https://jkcog.github.io/persian-resources/" dir="ltr">
        ← Persian Learning Center
      </a>
      <nav className="mode-switch" aria-label="Game" dir="ltr">
        {MODES.map(({ key, label }) => (
          <button
            key={key}
            className={key === mode ? 'active' : ''}
            aria-pressed={key === mode}
            onClick={() => setMode(key)}
          >
            {label}
          </button>
        ))}
      </nav>

      <Game />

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
