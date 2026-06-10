# EquiSchedule Development Log

## Project Summary

EquiSchedule is a mobile application built with React Native and Expo for horse owners to manage horse profiles, care records, lesson dates, horse show plans, and expenses in one place. This devlog documents the 4-week capstone development process, including progress, challenges, solutions, and key lessons learned.

---

## Week 1: Planning, Setup, and Authentication

### Progress

- Finalized the EquiSchedule project direction.
- Chose React Native with Expo for a mobile-first workflow.
- Set up the frontend project structure.
- Connected the app to the backend API.
- Built the authentication flow:
  - register
  - login
  - logout
- Added JWT persistence with AsyncStorage.

### Challenges Faced

- The first challenge was project setup and Expo compatibility. The app initially ran into version and plugin issues, especially around Expo Go and dependencies.
- I also noticed early that the original multi-role idea was making the product more complicated than it needed to be for the capstone.
- On mobile, the keyboard was blocking important fields and buttons in the login/register flow.

### Troubleshooting Process and Solutions

- I checked the Expo SDK version and aligned the project dependencies so the app could run correctly.
- I worked through plugin and dependency problems instead of adding new features on top of a broken setup.
- I adjusted the screen layout and scroll behavior so the authentication forms remained usable when the keyboard opened.
- I started thinking more critically about scope and realized a simpler owner-focused app would create a stronger end result than trying to support every role equally.

### Key Learnings

- A stable development environment is part of the project, not something separate from it.
- Mobile usability issues can become major blockers even when the code itself is technically correct.
- I learned early that narrowing scope is sometimes the best technical decision.

### Milestone Evidence

Screenshot placeholders:
- Welcome screen
- Login screen
- Register screen

Code snippet:

```js
await AsyncStorage.multiSet([
  [TOKEN_KEY, nextToken],
  [USER_KEY, JSON.stringify(nextUser)],
]);
```

---

## Week 2: Owner Setup, Horse Profiles, and Calendar Foundation

### Progress

- Built the owner setup flow.
- Added first-horse onboarding.
- Implemented horse profile creation and editing.
- Added horse cards and horse profile navigation.
- Built the owner calendar foundation.
- Added core care event support for:
  - farrier
  - deworming
  - vaccination
  - vet
  - board

### Challenges Faced

- The navigation flow did not feel intuitive at first. It was possible to reach parts of the app before a horse had been added, which weakened the experience.
- The event system needed to support several different event types, but each one had different behavior and display needs.
- I also needed to decide how owners should move naturally through the app once they logged in.

### Troubleshooting Process and Solutions

- I changed the owner flow so setup requires adding a horse before the main app is useful.
- I used horse cards as the primary entry point, which made the experience more direct.
- I began grouping event types and building specialized behavior instead of trying to force all event types into the exact same structure.
- I added due-date calculations for recurring care categories to make the records more useful than simple date storage.

### Key Learnings

- Data-driven apps need a strong onboarding path or the UI feels empty and confusing.
- Reusable structure is helpful, but forcing very different data types into one rigid form can hurt usability.
- The horse card model gave the application a clearer footing and improved the app’s overall flow.

### Milestone Evidence

Screenshot placeholders:
- Owner setup screen
- Add first horse screen
- Horse cards dashboard
- Calendar screen

Code snippet:

```js
const nextFarrierDueDate =
  form.type === "farrier" && form.date && form.intervalWeeks
    ? addWeeks(form.date, Number(form.intervalWeeks))
    : null;
```

---

## Week 3: Lessons, Expenses, and Horse Profile Refinement

### Progress

- Added expense tracking.
- Added lesson scheduling to the owner workflow.
- Implemented lesson date/time rows with picker-based selection.
- Improved horse profile layout by grouping records by event type.
- Added card-based interaction so users tap a record card to enter its edit screen.
- Moved delete actions into the edit screens instead of keeping them on every card.

### Challenges Faced

- Lesson scheduling created multiple issues:
  - date/time picker behavior was inconsistent
  - saved lesson times did not always display clearly
  - add and edit flows behaved differently
- The horse profile screen became cluttered when every entry had visible edit and delete buttons.
- There were also repeated edge cases with dates not appearing where expected after saving.

### Troubleshooting Process and Solutions

- I reworked lesson date/time handling to use a cleaner combined date-time value.
- I specifically adjusted Android picker behavior to reopen correctly for time selection after date selection.
- I updated calendar and profile card display so lessons show their times more clearly.
- I simplified the horse profile interaction model by removing inline action buttons and making the cards themselves tappable.
- I started reducing visual noise wherever the interface was becoming too dense.

### Key Learnings

- Date and time UX is one of the hardest parts of mobile scheduling.
- Cleaner interaction design often comes from removing controls, not adding more.
- I learned that readability and maintainability improve when a screen has one obvious interaction pattern.

### Milestone Evidence

Screenshot placeholders:
- Expense screen
- Lesson date/time entry
- Horse profile grouped by event type

Code snippet:

```js
if (Platform.OS === "android") {
  setShowLessonPicker(false);
  setTimeout(() => {
    setLessonPickerStep("time");
    setShowLessonPicker(true);
  }, 0);
}
```

---

## Week 4: Show Planning, Scope Reduction, and Final Stabilization

### Progress

- Built the horse show planner screen.
- Added:
  - show time
  - rider name
  - travel time
  - tack-up time
  - warm-up time
  - buffer time
- Calculated and displayed the full preparation timeline.
- Added horse show records to the horse profile screen.
- Updated horse show cards to display preparation times instead of notes.
- Simplified the frontend into an owner-focused capstone flow.
- Added project documentation:
  - README
  - updated proposal
  - architecture note
  - devlog

### Challenges Faced

- The show-planning feature caused the most backend/frontend coordination issues.
- Backend-linked fields such as `riderId` and `trainerId` repeatedly caused save errors even though the user experience only needed display-oriented fields.
- The original multi-role concept kept creating instability in navigation, permissions, and data handling.

### Troubleshooting Process and Solutions

- I rebuilt the show planner around the user’s actual task instead of the backend model.
- I simplified the visible show planner form so it felt like planning a day, not filling out raw database fields.
- I coordinated backend and frontend changes until the rider/trainer record handling stopped blocking the feature.
- I realized that the strongest version of the capstone was an owner-only experience, so I removed visible role complexity from the frontend.
- I also improved the codebase by:
  - adding a reusable custom hook for sequential date/time picker behavior
  - switching screens to `useFocusEffect`
  - adding architecture documentation

### Key Learnings

- The best product decisions are sometimes simplifications.
- A frontend can look correct while still failing because of assumptions hidden in the backend contract.
- I learned that finding a good footing for the app meant reducing the project to the most coherent and polished story: an owner managing horses, care records, lessons, expenses, and show preparation.

### Milestone Evidence

Screenshot placeholders:
- Show planner screen
- Timeline card
- Horse show displayed on horse profile
- Final owner-focused dashboard

Code snippet:

```js
const timeline = calculateShowDayTimeline({
  showTime: form.showTime,
  driveMinutes: Number(form.driveTimeMinutes || 0),
  tackUpMinutes: Number(form.tackUpMinutes || 0),
  warmUpMinutes: Number(form.warmupMinutes || 0),
  bufferMinutes: Number(form.bufferMinutes || 0),
});
```

---

## Overall Reflections

### Strongest Outcomes

- The owner workflow became clear and coherent.
- The horse profile and calendar became the core of the application.
- The final application is much more usable than the initial broader concept.

### Biggest Challenges

- Expo setup and dependency issues
- keyboard and mobile layout behavior
- lesson date/time interactions
- backend validation around show planning
- reducing role complexity without losing the main scheduling vision

### What I Learned Most

- A good capstone is not only about building features, but about knowing which features to simplify or remove.
- Troubleshooting is not just fixing bugs; it also means identifying when the underlying design needs to change.
- The final product became stronger once I aligned the technical decisions, UI decisions, and project scope around a single clear user: the horse owner.

---

## Screenshots To Add Before Submission

- Welcome screen
- Login screen
- Register screen
- Owner setup screen
- Add first horse screen
- Horse cards dashboard
- Horse profile grouped by event type
- Calendar with event indicators
- Add event form
- Expense screen
- Lesson date/time entry
- Show planner timeline
- Horse show displayed on horse profile

## Code Areas To Reference In Presentation

- Auth persistence:
  - `src/context/AuthContext.js`
- API integration:
  - `src/services/api.js`
- Owner calendar:
  - `src/screens/CalendarScreen.js`
- Horse profile:
  - `src/screens/HorseImportantDatesScreen.js`
- Event forms:
  - `src/screens/AddEventScreen.js`
- Show planner:
  - `src/screens/AddShowScreen.js`
- Reusable date/time picker hook:
  - `src/hooks/useSequentialDateTimePicker.js`
