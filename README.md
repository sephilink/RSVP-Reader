# Speed Reader

A minimal RSVP (Rapid Serial Visual Presentation) speed reader. No dependencies, no build step — just open `index.html` in a browser.

## How it works

Words are displayed one at a time at a fixed focal point. The **ORP (Optimal Recognition Point)** letter is highlighted in red and pinned to the exact center of the screen, so your eye never moves. Surrounding words from the sentence appear in grey on each side for context.

## Usage

1. Open `index.html` in any modern browser
2. Load text via one of two methods:
   - **Paste text** into the textarea at the bottom, then click **Load Text**
   - **Load a .txt file** using the "Load Text File" button
3. Press **▶ Play** or hit **Spacebar** to start reading
4. Adjust **WPM** (words per minute) in the top-left input (50–1500)

## Controls

| Action | How |
|--------|-----|
| Play / Pause | Click the button or press **Space** |
| Reset | Click **↺ Reset** |
| Change speed | Edit the WPM number input |

## Features

- **ORP-based fixation** — the red letter is the optimal recognition point for each word, structurally centered via CSS flexbox (no JavaScript measurement)
- **Sentence context** — grey words from the surrounding text appear on each side
- **Punctuation pauses** — the reader adds a 500ms pause after sentences (`.` `!` `?` `…` `;` `:`) and line breaks, giving your brain time to process
- **No build step** — vanilla HTML/CSS/JS, works offline

## Files

```
speed-reader/
├── index.html    Entry point
├── style.css     Layout and theming
├── app.js        Reader logic
├── sample.txt    Demo text for testing
└── README.md     This file
```
