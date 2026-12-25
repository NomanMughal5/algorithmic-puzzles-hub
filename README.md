# Algorithmic Puzzles Hub (Problems #1–#30)

An interactive web application showcasing **Problems #1 through #30** (*Easier Puzzles*) from **Anany & Maria Levitin's *Algorithmic Puzzles*** (Oxford University Press, 2011).

## Features

- **All 30 Easier Puzzles** with exact problem statements, Chapter 3 hints, short answers, step-by-step logic proofs, formulas, pseudocode, time/space complexity, and historical notes with page references (`p. 32–105`).
- **30 Custom Interactive Visualizers** covering river crossings, adversarial draws, matrix invariants, modular finger counting, greedy vs. optimal schedules, DP grids & triangles, balance scales, chessboard colorings, sweep-line timelines, permutation ranking, Euler/Hamilton graphs, Lo Shu magic squares, and parallel halving.
- **Hub & App Navigation**: collapsible sidebar, live search (`/`), strategy filter chips across 9 algorithm paradigms, keyboard shortcuts (`←` / `→`), hash routing (`#puzzle-1`–`#puzzle-30`), and a built-in Chapter 1 **Book Guide** modal.
- **Light / Dark Theme & Progress Tracking** saved locally in `localStorage`.
- **Zero Dependencies**: runs directly by opening `index.html` in any modern browser.

## Project Structure

```text
├── index.html          # App shell & modals
├── styles.css          # Light/dark editorial design system & visualizer styles
├── app.js              # SPA controller, filtering, routing & state
├── data/
│   └── puzzles.js      # Structured dataset & strategy metadata for #1–#30
└── visualizers/
    ├── group1.js       # Interactive visualizers for #1–#10
    ├── group2.js       # Interactive visualizers for #11–#20
    └── group3.js       # Interactive visualizers for #21–#30
```

## Running Locally

Simply open `index.html` in your browser, or serve the folder over HTTP:

```bash
# Example with Python
python -m http.server 8765
```

Then visit `http://127.0.0.1:8765/`.
