# Cadence

A clean, single-board Kanban project management MVP built with Next.js, TypeScript, Tailwind CSS, and dnd-kit.

## Scope

- Single Kanban board with five fixed columns that can be renamed inline.
- Cards contain a title, details, and the responsible person.
- Drag-and-drop cards across columns and within columns.
- Add and delete cards in-memory (no persistence, no login, no search, no archive).
- Vibrant professional palette with Day and Night modes.
- Preloaded with realistic dummy data on startup.

## Project Plan and Success Criteria

### Phase 1: Scaffold and Setup
- [x] Initialize Next.js (App Router, TypeScript, Tailwind CSS) inside `frontend/`.
- [x] Install drag-and-drop (`@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`), icon (`lucide-react`), unit test (`vitest`, `@testing-library/react`), and E2E test (`@playwright/test`) packages.
- **Success Criteria**: `frontend/` builds cleanly with zero TypeScript or lint errors and test runners execute.

### Phase 2: Core Board State and Unit Testing
- [x] Implement pure board state reducer/actions (`addCard`, `deleteCard`, `renameColumn`, `moveCard`) and initial dummy dataset in `frontend/src/lib/kanban.ts`.
- [x] Implement rigorous unit tests for all state transitions, edge cases, and UI components.
- **Success Criteria**: All Vitest unit tests pass with 100% pass rate covering column renaming, card creation, card deletion, and card movement.

### Phase 3: Slick Professional UI (Day and Night Modes)
- [x] Build contrasting vibrant Day/Night theme tokens (Cobalt, Teal, Amber accents on clean Slate surfaces) with theme toggle.
- [x] Build five-column responsive board, inline column rename, card composer modal, card deletion, assignee badge, and smooth dnd-kit drag-and-drop with DragOverlay.
- **Success Criteria**: Clean layout with no extra features, crisp typography, accessible controls, and zero emojis.

### Phase 4: Integration Testing with Playwright and Execution
- [x] Write comprehensive Playwright tests covering initial dummy data, Day/Night mode switching, renaming all 5 columns, adding a card with title/details/assignee, deleting a card, and dragging cards across/within columns.
- [x] Fix defects discovered during testing (SSR `DndContext` hydration ID, pointer-within collision for empty columns, and `DragOverlay` drop-animation blocking), run production build, and keep the Next.js server running and verified.
- **Success Criteria**: All Playwright integration tests and unit tests pass; Next.js server runs cleanly without console or runtime errors.

## Execution

```powershell
cd frontend
npm.cmd install
npm.cmd run test        # Run Vitest unit tests
npm.cmd run test:e2e    # Run Playwright integration tests
npm.cmd run dev         # Start development server at http://localhost:3000
```
