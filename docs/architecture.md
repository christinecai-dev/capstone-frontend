# EquiSchedule Frontend Architecture

## Overview

The EquiSchedule frontend follows a layered React Native architecture focused on separation of concerns and maintainability.

## Layers

### `src/screens`

- Owns screen-level state and user flows
- Connects UI interactions to navigation and API actions
- Examples:
  - `AddEventScreen.js`
  - `HorseImportantDatesScreen.js`
  - `AddShowScreen.js`

### `src/components`

- Contains reusable visual building blocks
- Keeps repeated display logic out of screen files
- Examples:
  - `EventCard.js`
  - `HorseCard.js`
  - `ShowCard.js`

### `src/navigation`

- Centralizes stack and tab navigation
- Separates auth, setup, and main application flows
- Uses React Navigation primitives and focus-based screen refresh behavior

### `src/services`

- Central API layer for backend communication
- Encapsulates Axios setup, auth headers, caching, and CRUD helpers
- Keeps network code out of most screen files

### `src/context`

- Handles shared application state
- `AuthContext` manages:
  - login
  - register
  - logout
  - token persistence
  - setup state

### `src/utils`

- Stores pure utility logic such as:
  - date formatting
  - due-date calculations
  - show timeline calculations

### `src/hooks`

- Stores reusable stateful UI logic
- Current example:
  - `useSequentialDateTimePicker.js`
- This hook abstracts the cross-platform date → time picker flow so screen files do not duplicate platform-specific control logic

## Design Principles Used

- Separation of concerns
- Reusable component design
- Service-layer API abstraction
- Context-based shared auth state
- Utility extraction for pure logic
- Hook-based reuse for stateful UI behavior

## Maintainability Notes

- New business logic should be extracted into `utils` or `hooks` when it is reused.
- Network requests should go through `src/services/api.js`.
- New shared UI elements should be placed in `src/components`.
- Screens should focus on orchestration, not low-level helper logic where possible.
