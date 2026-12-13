# Smart Trip & Itinerary Planner

A React + Vite single-page trip planner for organizing day columns and activity cards. It includes reducer/context state, browser persistence, mock API sync, search and URL filters, drag-and-drop, keyboard shortcuts, budget and duration rollups, theme/currency controls, and lazy-loaded dialogs.

## Setup

Requirements: Node.js 18 or later and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. MSW starts in development mode and intercepts `/api/mutations`.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run preview` — preview production build
- `npm run lint` — ESLint
- `npm run seed` — creates `seed-data.json` containing 525 realistic sample activities

To load the seeded dataset, run `npm run seed`, then in the browser console use:
```js
fetch('/seed-data.json').then(r => r.json()).then(data => localStorage.setItem('smart-trip-planner-state', JSON.stringify(data))).then(() => location.reload())
```
Move `seed-data.json` into `public/` temporarily if you want to fetch it through Vite.

## Architecture

### Component hierarchy
`App` is the workspace coordinator. It renders `Header`, `Toolbar`, and `ItineraryBoard`. The board maps each day into a `DayColumn`, which renders `ActivityCard` items. `ActivityDetailModal` handles activity creation and editing, while `ConfirmDialog` protects destructive actions. `ErrorBoundary` catches rendering errors and provides a recovery action. Dialogs that are not needed for the first render are loaded with `React.lazy` and `Suspense`.

### State and URL synchronization
Trip metadata, budget, day columns, activity cards, queued mutations, and sync feedback are held in `TripProvider`. The provider uses `useReducer` so updates are represented as named actions and applied by `tripReducer`. `useState` is reserved for transient interface choices such as the open modal, selected activity, search query, selected tags, display currency, and theme. Search and tag filters are reflected in `URLSearchParams`; loading a shared URL restores those filters without writing them into trip data. Derived totals and filtered activity lists use `useMemo`.

### Persistence and optimistic sync
The app hydrates from localStorage on startup and persists hydrated state after changes. A user action dispatches its reducer action immediately, so the interface and rollups update before the mock request finishes. The mutation is queued and sent to the MSW endpoint. The mock endpoint adds latency and can simulate errors using `?mockError=500` or `?mockError=409`. A 500 response restores the previous state and displays a toast. A 409 response opens the conflict comparison dialog. Pending changes are retried when the browser fires `online` and by a 45-second interval. The default conflict policy is intended to use the newest `lastModifiedAt`/version metadata; a production server would need to return the complete authoritative entity and version.

### Performance choices
Activity cards are wrapped in `React.memo`. Derived day totals and filtered activities use `useMemo`, and the global callbacks are stabilized where they are passed to memoized components. The seed script generates 525 records to support performance checks. The assignment asks for virtualization for columns with more than 30 cards; this starter uses CSS rendering for the board and should be extended with `react-window` for a measured large-column view before claiming virtualization is complete. Modals are code-split.

### Accessibility and debugging
Inputs have labels, buttons have descriptive accessible names, warning and toast messages use live regions, and dialogs support Escape dismissal. Keyboard shortcuts support Ctrl/Cmd+Z, Ctrl/Cmd+Y, and Ctrl/Cmd+N when focus is outside form controls. A specific debugging issue addressed was preventing global shortcuts from firing while the user types in a form: `isTextInput` checks the event target before shortcut handling. Dialog focus trapping and automated axe verification should be completed and tested against the final browser build before submission.

## Engineering trade-offs and known limitations

This assignment is broad, so the implementation favors a clear component structure and simple browser-native APIs. localStorage is used instead of IndexedDB because the trip data is small and the browser API is straightforward; the storage wrapper can later be replaced with IndexedDB without changing the reducer. MSW simulates the server in development and intentionally does not represent a production backend. The mock server's error modes are query-string controlled to make rollback and conflict paths easy to demonstrate.

The current implementation includes a basic activity comparison dialog, but a production conflict flow should fetch and display the complete server entity, compare individual fields, and apply the selected version through a dedicated reducer action. Similarly, the 525-record seed supports testing, but virtualization for a column over 30 cards is a remaining implementation item. Accessibility claims should be based on an actual axe-core/Lighthouse run rather than assumptions. Run the audit, save its real output under `docs/`, and capture the Profiler and production build evidence from your own browser session.

## Testing checklist

1. Add, edit, delete, and view an activity.
2. Add, rename, and archive a day.
3. Drag an activity to another day and verify totals update.
4. Search for a title and filter by one or more tags; refresh and confirm URL state persists.
5. Change the budget, currency, and theme.
6. Test Ctrl/Cmd+Z, Ctrl/Cmd+Y, and Ctrl/Cmd+N outside form controls.
7. Try `?mockError=500` and `?mockError=409` in development.
8. Turn off the network, make a change, reconnect, and verify queued sync.
9. Run `npm run lint` and `npm run build`.
10. Run axe-core/Lighthouse and capture real Profiler/build screenshots for `docs/`.
