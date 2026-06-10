# EquiSchedule

## Project Overview

EquiSchedule is a mobile application built for horse owners to manage horse care, scheduling, expenses, and show preparation in one place. The app provides an owner-focused workflow for creating horse profiles, tracking important care records, adding lesson dates, planning horse shows, and reviewing upcoming items through a calendar-based interface.

This repository contains the React Native frontend for the project.

## Features

- User authentication with register, login, logout, and persisted JWT session
- Owner setup flow with first-horse onboarding
- Horse profile creation and editing
- Horse dashboard with clickable horse cards
- Calendar-based event tracking
- Care event tracking for:
  - farrier
  - deworming
  - vaccination
  - vet
  - board
  - lesson
  - horse show
- Due-date calculations for recurring care records
- Expense tracking by horse and category
- Lesson scheduling with date and time entry
- Horse show planner with:
  - show time
  - travel time
  - tack-up time
  - warm-up time
  - buffer time
  - automatic preparation timeline
- Horse profile view that groups records by section and allows tap-to-edit interaction

## Installation Instructions

### Prerequisites

- Node.js
- npm
- Expo Go on iPhone, or an iOS simulator

### Local Setup

1. Clone the repository:

```bash
git clone <your-public-repo-url>
cd capstone-frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the Expo development server:

```bash
npm start
```

4. Open the project in Expo Go or run it in the iOS simulator.

## Usage

1. Launch the app.
2. Create an owner account or log in with an existing account.
3. Complete the first-horse setup flow.
4. Add horse records and open a horse card to view its profile.
5. Add care events such as farrier, deworming, vaccinations, vet visits, board due dates, lessons, and horse shows.
6. Use the calendar to review events by day.
7. Use the expenses section to record horse-related spending.
8. Use the horse show planner to calculate the full preparation timeline for a show day.

## Technologies Used

- React Native
- Expo
- React Navigation
- AsyncStorage
- Axios
- Node.js backend API
- Express.js backend
- MongoDB Atlas
- JWT authentication
- Render deployment

## API / Backend

This frontend connects to the EquiSchedule backend API.

Current backend base URL:

```txt
https://capstone-backend-8wog.onrender.com/api
```

## Project Structure

- `App.js` – app entry point
- `src/components/` – reusable UI components
- `src/screens/` – app screens
- `src/navigation/` – navigation setup
- `src/context/` – authentication state management
- `src/services/` – API service layer
- `src/utils/` – utility and date helper functions
- `docs/` – proposal, architecture, and devlog

## Future Improvements

- Push notifications for upcoming care reminders
- Horse photo uploads
- Document storage for vaccine and vet records
- Better calendar summaries and reporting
- More polished show schedule reporting
- Android release support

## Notes

- This capstone version is intentionally focused on the owner workflow.
- Some earlier multi-role planning documents may mention trainers and students, but the final frontend experience has been simplified to deliver a stronger owner-centered product.
