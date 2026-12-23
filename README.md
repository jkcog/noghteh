# نقطه Noghteh

A minimalist, interactive tool for learning the placement of dots (_noghteh_) in the Persian alphabet.

## Live Demo

[![Build & Test Status](https://github.com/jkcog/noghteh/actions/workflows/deploy.yaml/badge.svg)](https://github.com/jkcog/noghteh/actions)
<br />
<br />
**[Play Noghteh here](https://jkcog.github.io/noghteh/)**
<br />


## Two games

- **Spell a word**: place the dots that spell the word you are given.
- **Find them all**: one skeleton, several words. Without dots, شیر (lion), سبز (green), سیر (garlic), سپر (shield) and شتر (camel) are identical. Add dots to find every one.

## Features

- Tap above or below a character's "teeth" to place dots, or pick a letter and use the Dot above, Dot below and Clear buttons.
- Playable from the keyboard: left and right choose a letter, up and down add a dot, Backspace clears the letter, Enter checks.
- After a wrong answer, each wrong letter is marked and named ("you made ت"). Letters that were right are locked. The answer is given after a second miss.
- A curated list of common Persian words, grouped into categories.
- A FIFO (first-in-first-out) dot inventory that prevents over-dotting by recycling the oldest placed dot.
- Pronunciation audio for every word.
- A hard mode (toggle the eye icon) that blurs the transliteration, so you have to read the Persian script directly.
- A streak counter that builds as you solve words perfectly, with no hints and no errors.
- About 275 everyday words across Basics, Food, Animals, Objects, Body, Nature, Numbers and Colours, chosen so every letter gets practised in every form (initial, medial, final, isolated).
- A star for each word solved with no hints and no mistakes.
- Review scheduling: a missed word comes back after three others, and a word you know returns after 1, 3, 7, 21 and then 60 days.
- Categories unlock in order: earning five stars in one unlocks the next.
- Animations for correct matches and a "shake" effect for errors.
- A letter family guide (the Guide button) that groups letters sharing the same base shape and shows each one's Latin sound, so you can see how one skeleton plus different dots becomes different letters. It also covers the letters that only match inside a word (ن and ی with ب, ف with ق).

## UX and interaction details

- The "teeth" (_dandaneh_) of each character sit inside invisible click zones. On phones the word is scaled to fill the board, so short words get bigger targets and long ones never run off the screen.
- Dot positions are tuned per character: bottom dots are offset dynamically to sit naturally against the character's curve rather than on a rigid grid.
- The FIFO system lets you correct a mistake by placing the right dot; the oldest one is recycled automatically. After a failed check, only dots on wrong letters are recycled.
- Right-click also removes a single dot.

## Technical stack

React 19, built with Vite, tested with Vitest and React Testing Library. GitHub Actions runs tests and deploys to GitHub Pages. Stars, streaks and review dates are saved to local storage.

## Adding Words

Words live in `src/words.json` as `[id, category, translation, transliteration, persian]`. Skeleton letters are generated automatically from the Persian spelling (see `src/letterShaping.js`).

Sets for Find them all live in `src/wordSets.json`. `words` are the ones to find, and `alsoWords` are other real words with the same skeleton, so the game can say "that's a real word" when a learner makes one. Tests check that every word in a set has the same skeleton.

- `node scripts/letter-coverage.mjs` shows how many words exercise each letter in each form.
- `node scripts/vowel-audit.mjs` checks that each word's Persian spelling aligns cleanly with its transliteration, and lists any that fail or are ambiguous.
- `python scripts/generate_audio.py` generates any missing pronunciation mp3s (needs `edge-tts`, ideally in a virtualenv).
