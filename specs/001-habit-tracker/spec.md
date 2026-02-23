# Feature Specification: Habit Building Tracker

**Feature Branch**: `001-habit-tracker`
**Created**: 2026-02-23
**Status**: Draft
**Input**: User description: "create a web application for building and tracking habits. The MVP of this application should have a placeholder chat box that will later be implemented with LLM and LangChain support. The first version will use the chat box as the input for a new habit. The app should let users keep track of their habit streaks, and as streaks increase they visually see a building be built. When streaks are ended the building begins to decay"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create a Habit via Chat Input (Priority: P1)

A new user opens the application and is greeted by a prominent chat input field. They type
a description of the habit they want to build (e.g., "Read for 20 minutes every morning")
and submit it. A new habit card appears on their dashboard showing the habit name, a streak
count of zero, and a bare building at its foundation stage. The chat box remains available
to add more habits.

**Why this priority**: Habit creation is the entry point to the entire application. Without
this, no other feature is accessible. This story delivers a usable MVP on its own — a user
can create and see their habits.

**Independent Test**: Can be fully tested by opening the app, entering habit text into the
chat input, submitting, and confirming the new habit appears on the dashboard with a streak
of 0 and an initial building state.

**Acceptance Scenarios**:

1. **Given** the application is open and no habits exist, **When** the user types "Drink 8 glasses of water" into the chat input and submits, **Then** a new habit card appears on the dashboard titled "Drink 8 glasses of water" with a streak count of 0 and a foundation-stage building.
2. **Given** the user has existing habits on the dashboard, **When** they add another habit via the chat input, **Then** the new habit card appears alongside existing habits without affecting them.
3. **Given** the user submits the chat input with no text or only whitespace, **When** submission is attempted, **Then** the habit is not created and a clear error message is shown prompting for valid input.
4. **Given** the user types a very long habit description (over 200 characters), **When** they submit, **Then** the system rejects the input and informs the user of the character limit.

---

### User Story 2 - Daily Check-in and Streak Tracking (Priority: P2)

A user with existing habits visits the application each day and marks their habits as
completed. Each successful check-in increments the habit's streak count by one. If the user
forgets to check in for a full calendar day, the streak resets to zero. Users can see their
current streak and their longest ever streak for each habit.

**Why this priority**: Streak tracking is the core motivational mechanism of the app. Without
it, users have no feedback loop and no reason to return daily. This story is independently
useful once habits can be created.

**Independent Test**: Can be fully tested by creating a habit (US1), checking in on day 1
(streak = 1), simulating or waiting for day 2 and checking in again (streak = 2), then
simulating a missed day and verifying the streak resets to 0.

**Acceptance Scenarios**:

1. **Given** a habit with a streak of 5, **When** the user marks it complete today, **Then** the streak displays as 6 immediately.
2. **Given** the user has already checked in on a habit today, **When** they attempt to check in again on the same calendar day, **Then** the check-in is prevented and a message explains they have already completed this habit today.
3. **Given** a habit with a streak of 10 where the last check-in was two or more calendar days ago, **When** the user opens the dashboard, **Then** the streak is shown as 0 (broken) and a visual indicator communicates the streak was lost.
4. **Given** a habit with a streak of 15, **When** the user checks in on the following calendar day, **Then** the streak increments to 16 and the longest-streak record updates if 16 surpasses the previous longest.
5. **Given** a streak has been broken, **When** the user checks in again, **Then** the streak restarts from 1 (not from the previous value).

---

### User Story 3 - Building Visualization (Priority: P3)

Each habit is visually represented by a building that reflects the user's streak progress.
As the streak grows, the building upgrades through distinct visual stages — from a bare
foundation to a fully decorated landmark. When a streak is broken, the building shows visible
decay and deterioration. Users understand their progress at a glance without needing to read
numbers.

**Why this priority**: The building metaphor is the core differentiation of this application.
It transforms an abstract number into an emotional, visual narrative. This story enhances
US1 + US2 but is independently demonstrable once streaks exist.

**Independent Test**: Can be fully tested by setting a habit to streak milestones (7, 14, 30,
60 days) and confirming the building visual advances through stages, then breaking the streak
and confirming the building shows a decay state.

**Acceptance Scenarios**:

1. **Given** a habit with a streak of 0–6 days, **When** the user views the dashboard, **Then** the building is shown at Stage 1 (foundation/scaffolding).
2. **Given** a habit with a streak of 7–13 days, **When** the user views the dashboard, **Then** the building is shown at Stage 2 (walls/structure visible).
3. **Given** a habit with a streak of 14–29 days, **When** the user views the dashboard, **Then** the building is shown at Stage 3 (complete structure).
4. **Given** a habit with a streak of 30–59 days, **When** the user views the dashboard, **Then** the building is shown at Stage 4 (decorated/detailed).
5. **Given** a habit with a streak of 60 or more days, **When** the user views the dashboard, **Then** the building is shown at Stage 5 (landmark/fully realized).
6. **Given** a habit whose streak has been broken (reset to 0), **When** the user views the dashboard, **Then** the building is shown in a decay state — visually crumbling or deteriorated — distinct from the Stage 1 new-build state.
7. **Given** a decayed building where the user has restarted their streak, **When** the user views the dashboard, **Then** the building transitions back to Stage 1 (new build / repair begins).

---

### Edge Cases

- **Empty chat submission**: Submitting blank or whitespace-only text must be rejected with user feedback.
- **Duplicate habit names**: A user may create two habits with the same name — the system treats them as distinct habits with independent streaks.
- **Double check-in attempt**: Checking in on a habit twice in one calendar day must be blocked with a clear explanation.
- **Multi-day streak gap**: Missing two or more consecutive days still results in a streak reset to 0 (not partial credit).
- **Maximum streak stage**: A habit at 60+ days remains at Stage 5 — the building does not break or disappear regardless of streak length.
- **Many habits**: A user with up to 20 habits must see a usable, scrollable dashboard without layout failure.
- **Habit deletion**: Deleting a habit is permanent; the streak history and building are removed with a confirmation step to prevent accidental loss.
- **Timezone changes**: Streak calculation uses the user's local timezone at the time of check-in; switching timezones mid-streak may edge-case the calendar-day boundary (documented as a known limitation for MVP).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST display a prominent chat input field as the primary interface for creating new habits.
- **FR-002**: The chat input MUST include placeholder text communicating that AI-powered habit suggestions are coming soon.
- **FR-003**: Submitting text in the chat input MUST create a new habit using that text as its name, provided the text is non-empty and within 200 characters.
- **FR-004**: The application MUST reject empty or whitespace-only submissions and display an informative error message.
- **FR-005**: The application MUST display all active habits on a dashboard, each showing the habit name, current streak count, and building visualization.
- **FR-006**: Users MUST be able to mark a habit as complete for the current calendar day via a clearly labelled action on each habit card.
- **FR-007**: The application MUST prevent a habit from being marked complete more than once per calendar day and MUST inform the user if they attempt to do so.
- **FR-008**: The application MUST automatically increment a habit's streak count by 1 when checked in on the current or immediately following calendar day after the last check-in.
- **FR-009**: The application MUST reset a habit's streak count to 0 when two or more calendar days pass without a check-in.
- **FR-010**: The application MUST record and display each habit's all-time longest streak alongside the current streak.
- **FR-011**: Each habit MUST display a building visualization with exactly 5 progression stages tied to streak milestones: Stage 1 (0–6 days), Stage 2 (7–13 days), Stage 3 (14–29 days), Stage 4 (30–59 days), Stage 5 (60+ days).
- **FR-012**: The building visualization MUST display a distinct decay state when a streak is broken, visually differentiable from the Stage 1 new-build state.
- **FR-013**: When a broken-streak habit is checked in on again, the building MUST transition back to Stage 1 (new build), removing the decay state.
- **FR-014**: Users MUST be able to delete a habit. The application MUST prompt for confirmation before permanently removing the habit and all its streak data.
- **FR-015**: All habit data and streak counts MUST persist across full page refreshes and browser session restarts without requiring the user to sign in.

### Key Entities

- **Habit**: Unique identifier, name (text, max 200 characters), creation date, active/deleted status.
- **Streak**: Current consecutive day count, all-time longest count, last check-in date, break status (intact or broken).
- **Check-in**: Date of completion, reference to the associated habit.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can add a new habit in under 30 seconds from first opening the application, with no prior instruction.
- **SC-002**: Streak count and building visual update within 1 second of a user completing a daily check-in.
- **SC-003**: 90% of first-time users can successfully complete their first habit check-in without external guidance (measured via usability testing with 10 participants).
- **SC-004**: All habits, streak counts, and building stages are correctly displayed after a full page reload, with no data loss.
- **SC-005**: The building visualization clearly communicates streak stage — users can correctly identify whether their building is growing, at peak, or decaying without reading streak numbers (measured via 5-second user test: show screenshot, ask which state they see).
- **SC-006**: The application remains fully usable with up to 20 simultaneously tracked habits without layout degradation or missing data.

## Assumptions

- **No user authentication for MVP**: Habit data is stored per-browser in the user's local environment. Multiple users sharing a browser share the same data. Account-based data isolation is out of scope for this release.
- **Calendar-day definition**: A "day" is defined by the user's local device timezone (midnight to midnight).
- **Streak grace period**: No grace period is given. A streak breaks if no check-in occurs before the end of the calendar day following the last check-in day.
- **Building stages are fixed at 5**: Streak thresholds are 0–6, 7–13, 14–29, 30–59, and 60+ days. These may be tuned after user feedback but are fixed for the MVP.
- **Maximum 20 habits per user**: The MVP dashboard is designed and tested for up to 20 active habits.
- **Chat input is plain text only**: No commands, hashtags, or special syntax are processed in MVP. The input field is a standard text field, not a conversational AI interface.
- **Single-instance habit names**: Users may create multiple habits with identical names; the system does not deduplicate or warn about duplicates.
