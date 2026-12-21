# My Little World

A personal cozy digital space with a soft romantic vintage / coquette / soft academia direction.

## Current foundation

- Responsive home screen for desktop, iPad and iPhone
- Illustrated island-and-town map made with CSS shapes (no generated background art)
- Six clickable spaces: Diary, Sudoku, Journal, Planner, Inspiration Room and Romance Library
- A welcome mascot made from simple CSS shapes

## Working rooms

### Personal diary
- Free-form entries and starter templates
- Four page color themes and small decorative symbols
- Attach one image to a page
- Search, edit and delete saved entries
- Local browser storage on the current device

### Sudoku
- Generated puzzles in three difficulty levels
- Puzzle generator checks that each puzzle has a unique solution
- Pencil notes, erase, check and hint controls
- Timer, mistake counter and completion state
- Keyboard number entry and arrow-key navigation

### Planner
- Date picker for day-by-day planning
- Add, complete and delete tasks with priority labels
- Create personal habits and check them off for each date
- Daily progress summary
- Local browser storage on the current device

### Inspiration Room
- Starter boards for outfits, beauty, interiors and little things
- Create and delete custom boards
- Upload personal images with captions and remove saved items
- Local browser storage on the current device

### Discovery Journal
- Curated starter articles across science, art, history, nature, language and psychology
- Search by title, subject or category
- Filter unread, read and favorite articles
- Reading view with estimated reading time and completion status
- Local browser storage for reading progress and favorites

### Romance Library
- Two original short romance stories with three chapters each
- Story categories, tropes, search and reading filters
- Chapter-by-chapter reader with progress tracking
- Bookmarks, favorites and personal notes per story
- Local browser storage on the current device

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Next milestones

1. Refine the island map using the user's visual references.
2. Connect account-backed storage and cross-device sync.
3. Expand the article and romance collections with more original content.

All room data is currently stored in the browser on the current device. Cross-device sync requires a backend and account system.