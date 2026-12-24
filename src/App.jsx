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
      <header className="flow">
        <a className="hub-link" href="https://jkcog.github.io/persian-resources/" dir="ltr">
          More free Persian tools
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
      </header>

      <main className="flow">
        <Game />
      </main>

      <footer className="footer">
        <div className="footer-content">
          <a
            href="https://github.com/jkcog"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            Made by Jack Coggin
          </a>
          <a
            href="https://github.com/jkcog/noghteh"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            Source code
          </a>
        </div>
      </footer>
    </div>
  );
}
