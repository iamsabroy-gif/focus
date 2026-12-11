# Plan: "Focus" mobile app, built to the Concept C "Solve" UI

## Context
- The user wants a mobile app for personal problem solving, with breakdowns written by hand (no AI). Node v26 is installed.
- The UI to build is **Concept C "Solve"**. Everything a developer needs lives in `design/concept-c/`:
  - `HANDOFF.md`: the spec for each screen, its states and interactions.
  - `prototype/*.html`: working prototypes. These are the behaviour reference.
  - `screenshots/`: every screen, for each of the 3 colour options.
  - `theme.ts`, `model.ts`, `graph3d.ts`: code to copy into the app.
  - `app-icon/`: the app icon.
- The flow is: problem → **parts**, each with its own written **solution** → **actions**. Actions carry comments, blockers, reminders and a closing note. A problem is closed with a "what worked" lesson.
- Colour option: lime / aqua / paper, not chosen yet. All three are in `theme.ts`, so this is a one-line switch (`const T = themes.lime`).

## Approach
Use **Expo (React Native + TypeScript)** and run it on the phone with Expo Go, so there's no Xcode or Android Studio to start.
- Storage: AsyncStorage, one JSON blob (`Problem[]`) under the key `focus:v2`, saved on every change.
- Navigation: one `screen` state in `App.tsx` (`home | problem | action | alerts | solved`) plus the selected ids, just like the prototype. Use `@react-navigation/native-stack` only if back gestures are needed.
- Reminders: `expo-notifications` local notifications. There is no backend, no accounts and no sync.
- 3D: **projected 2D, no WebGL.** `graph3d.ts` does the perspective maths. Nodes are absolutely positioned `View`s, and links are rotated thin `View`s. This replaces the earlier `three`/react-three-fiber/`expo-gl` plan, so it is lighter, works on every phone and keeps every node a normal tappable `Pressable`.

## Data model (`src/model.ts` ← copy `design/concept-c/model.ts`)
```ts
type Comment = { id; text; at: string; blocker: boolean };
type Action  = { id; text; done; alert: string | null; repeat?: 'daily'; comments: Comment[]; closingNote?; closedAt? };
type Part    = { id; name; solution: string; actions: Action[] };
type Problem = { id; title; colorIndex; parts: Part[]; closed; closedAt?; lesson? };
```
- Derived values: `stats(p)` (parts, done, total, comments, next), `isPartDone`, `canCloseProblem` and `alerts(problems)`. `alerts` returns open actions that have a reminder, overdue first.
- Immutable updaters: `addProblem`, `addPart`, `setSolution`, `addAction`, `toggleAction`, `closeAction`, `setAlert`, `snooze`, `addComment`, `closeProblem`, `reopenProblem`, `saveLesson`. Presets: `alertPreset('in1h'|'tonight'|'tomorrow'|'off')`.
- Add `src/storage.ts` (`load()`/`save()`), and a migration that turns `focus:v1` subs into parts if old data exists.

## Screens (`src/screens/*.tsx`; full specs in HANDOFF.md)
1. **Home**:
   - Header showing "N open · M solved" and an alerts pill with a count.
   - **3D orb ring** of open problems. Orb size follows the number of actions left. It auto-rotates, drag spins it, and tapping an orb opens that problem.
   - Problem cards, each with progress and "Next: …".
   - A Solved section.
   - A bottom "Name a problem…" + **Add** bar. Adding a problem opens it with the "+ Part" form ready.
2. **Problem**:
   - **3D solution graph**: the problem sits in the centre, parts are on a ring and actions sit outside their part. Done is accent, alert is amber, open is grey. Drag spins it. Tapping a part selects it; tapping an action opens it.
   - Part chips, with a "+ Part" chip at the end.
   - A **Solution** card for the selected part, edited inline.
   - Action rows: a checkbox toggles the action, tapping the row opens it, and an add-action input sits below.
   - When everything is done, a "Close problem" button appears.
3. **Action**:
   - A breadcrumb and a status pill (Open / Overdue / Closed).
   - A solution callout.
   - "Remind me" chips: 1 hour / Tonight 9 PM / Tmrw 9 AM / Off.
   - Comments with a **Blocker** toggle.
   - A closing note plus **Close action**, or **Reopen**.
4. **Alerts**: every reminder, overdue first, with **Done**, **Tomorrow** (snooze) and **Open** buttons.
5. **Solved**: an enlarged, glowing, spinning graph, summary stats and a "What finally worked?" lesson field. It offers **Reopen** and **Save & back**.

Shared components (`src/ui/`):
- `Orb` (radial-gradient sphere via `react-native-svg`)
- `Graph3D` (renders `layoutProblemGraph` / `layoutHome`)
- `Chip`, `Card`, `PrimaryButton`, `Checkbox`, `Header`, `InputBar`

## 3D graph (`src/ui/Graph3D.tsx`, using `graph3d.ts`)
- A rotation value in `react-native-reanimated`.
- Auto-spin: about 0.16 rad/s on Home and 0.6 rad/s on Solved.
- `Gesture.Pan()` from `react-native-gesture-handler` adds dx × 0.012 rad to the rotation while you drag and pauses the auto-spin.
- Each frame, call `layoutProblemGraph(problem, rot, {cx, cy}, theme, selectedPartId)` and draw nodes sorted by `z`. The far side is smaller and dimmer.
- Labels stay plain 2D `Text`. Keep under about 40 nodes on screen; beyond 6 actions per part, show a "+N" node.

## Reminders (`src/alerts.ts`)
- `setAlert` schedules one local notification per action, keyed by the action id. `closeAction`, `setAlert(null)` and deleting the action cancel it. `snooze` reschedules it for tomorrow at 9 AM. `repeat: 'daily'` uses a daily trigger until the action is closed.
- Ask for notification permission the first time a reminder is set, not at launch.
- Tapping a notification opens that action.

## Look
- Font: Sora (`@expo-google-fonts/sora`, 400–700). Use the type, space, radius and size scales from `theme.ts`.
- App icon: copy `app-icon/icon-<theme>.png` to `assets/icon.png` and `adaptive-foreground-<theme>.png` to `assets/adaptive-icon.png`, and set `android.adaptiveIcon.backgroundColor` to the theme's `bg` in `app.json`.
- Accessibility:
  - Touch targets are at least 44 dp.
  - Every icon-only button has an `accessibilityLabel`.
  - Colour is never the only signal: done also shows a strike-through and a tick, blockers carry a tag and overdue says so in text.

## Files
- `npx create-expo-app@latest . --template blank-typescript`
- `npx expo install @react-native-async-storage/async-storage expo-notifications react-native-svg react-native-reanimated react-native-gesture-handler expo-font @expo-google-fonts/sora`
- `App.tsx`: state, screen switching, load and save
- `src/model.ts`, `src/theme.ts`, `src/graph3d.ts`: copied from `design/concept-c/`
- `src/storage.ts`, `src/alerts.ts`
- `src/screens/{Home,Problem,Action,Alerts,Solved}.tsx`
- `src/ui/{Graph3D,Orb,Chip,Card,PrimaryButton,Checkbox,Header,InputBar}.tsx`
- `src/model.check.ts`: assert-based self-check of the stats, alert ordering, close/reopen and snooze

## Verification
1. `node src/model.check.ts` passes, and `npx tsc --noEmit` is clean.
2. `npx expo start`, then open the app with Expo Go. Walk through the same script as the prototype, and compare each screen with `design/concept-c/screenshots/`:
   - Add a problem, then 2 parts, each with a solution and 2–3 actions.
   - Ticking an action updates the graph colours and the home card. A part turns accent once all of its actions are done.
   - Open an action, then add a comment and a blocker comment.
   - Set "In 1 hour" and check that the reminder appears in Alerts. Set a reminder 1 minute ahead and check that the notification fires and opens the action.
   - Snooze sends the reminder to tomorrow at 9 AM. Done closes the action.
   - Close every action, then **Close problem**: the Solved screen shows. Save a lesson, and the problem moves to Solved on Home.
   - Kill and reopen the app: all the data is still there.
   - Drag spins both graphs smoothly, and taps still land on the right node.
3. Optional: `npx expo start --web` for quick desktop checks.

## Deliberately skipped (for now)
- Cloud sync and accounts, AI suggestions, reordering, a Pomodoro/focus timer, app-store builds (EAS) and home-screen widgets.
