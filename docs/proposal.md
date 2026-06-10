# EquiSchedule – Capstone Project Proposal

## 1. Project Idea

EquiSchedule is a mobile application designed for horse owners to manage horse care, schedules, show preparation, and expenses in one centralized platform. The app helps owners keep track of important care dates such as farrier visits, deworming, vaccinations, veterinary appointments, board due dates, lesson dates, and horse show schedules without relying on paper notes or scattered calendar reminders.

## 2. Features

### User Authentication

- Create an account and securely log in
- Persist authentication using JWT
- Owner-focused onboarding flow

### Horse Profiles

- Create and manage horse profiles
- Store horse name, birth year, age, and notes
- View each horse from a card-based dashboard

### Owner Calendar

- View a calendar of horse-related events
- Track:
  - farrier appointments
  - deworming dates
  - vaccination dates
  - veterinary appointments
  - board due dates
  - lesson dates
  - horse show dates
- Highlight days with events
- Open a selected day to view scheduled items

### Care Scheduling and Due Dates

- Farrier records include interval in weeks and next due date
- Deworming records include interval in months and next due date
- Vaccination records include interval in months and next due date
- Board records include monthly due-day tracking

### Expense Tracking

- Record expenses by category
- View horse-related expenses in one place
- Support categories such as:
  - Board
  - Training
  - Lessons
  - Farrier
  - Veterinary
  - Vaccinations
  - Show Fees
  - Transportation
  - Equipment

### Lesson Tracking

- Add lesson dates and times to the owner calendar
- Support multiple lesson date/time rows when creating lesson records
- Display lesson time clearly on the schedule view

### Horse Show Planning

- Create horse show schedule entries
- Track:
  - show name
  - class name
  - ring
  - rider name
  - show time
  - travel time
  - tack-up time
  - warm-up time
  - buffer time
- Automatically calculate and display:
  - leave barn time
  - arrival time
  - tack-up start time
  - warm-up start time
  - show time

## 3. Target Audience

EquiSchedule is designed for horse owners who need a centralized way to manage horse care schedules, lesson dates, show preparation, and expenses. It is especially useful for owners managing one or more horses and needing a simple mobile tool to stay organized.

## 4. Technology Stack

| Layer           | Technology          |
| --------------- | ------------------- |
| Mobile Frontend | React Native (Expo) |
| Backend         | Node.js             |
| API Server      | Express.js          |
| Database        | MongoDB Atlas       |
| Authentication  | JWT                 |
| Deployment      | Render              |
| Version Control | GitHub              |
| Mobile Platform | iOS                 |

## 5. Scope

This capstone focuses on an owner-first mobile experience. The implemented scope includes:

- authentication
- horse setup and profiles
- calendar-based care tracking
- lesson date tracking
- expense tracking
- horse show planning

Out of scope for the capstone release:

- trainer/student collaboration workflows
- payment processing
- external calendar synchronization
- push notifications
- Android release

## 6. Cost Estimate

### Free Tier – Capstone Development

| Service        | Plan         | Monthly Cost |
| -------------- | ------------ | ------------ |
| Expo           | Free         | $0           |
| Render Backend | Free         | $0           |
| MongoDB Atlas  | Free (512MB) | $0           |
| GitHub         | Free         | $0           |
| Total          |              | $0/month     |

### Paid – Production Ready

| Service                 | Plan        | Monthly Cost         |
| ----------------------- | ----------- | -------------------- |
| Render Backend          | Starter     | $7                   |
| MongoDB Atlas           | M10 Cluster | $57                  |
| Domain Name             | .com        | ~$1                  |
| Apple Developer Program | Annual Fee  | ~$8/month equivalent |
| Total                   |             | ~$73/month           |

### Scaling Considerations

| Service            | Concern at Scale             | Upgrade Needed                    |
| ------------------ | ---------------------------- | --------------------------------- |
| Render Backend     | Increased API traffic        | Standard Plan (~$25/month)        |
| MongoDB Atlas      | More storage and connections | M20–M30 Cluster ($130–$200/month) |
| Notifications      | Reminder delivery volume     | Dedicated notification service    |
| Estimated Total    |                              | ~$180–300/month                   |

## 7. Future Enhancements

- Push notifications for upcoming care reminders
- Horse photo uploads
- Document storage for vaccine and vet records
- External calendar sync
- Reporting and analytics for expenses and care history
- Android version release
