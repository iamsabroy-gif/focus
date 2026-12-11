# Plan: "Focus" mobile app (problem → sub-problems → actions → focus mode)

## Context
`/Users/sabyasachiroy/projects/focus` is empty. Node v26 is installed. The user wants a mobile app, with breakdowns written by hand (no AI).

## Approach
Use **Expo (React Native + TypeScript)** and run it on the phone through the Expo Go app. That avoids Xcode/Android Studio and app-store builds.
- Data is stored on the device with `@react-native-async-storage/async-storage` as one JSON blob.
- No navigation library: one `screen` state in `App.tsx` switches between 3 screens.
- No backend, accounts or sync.

## Data model (`src/model.ts`)
```ts
type Action = { id: string; text: string; done: boolean };
type SubProblem = { id: string; title: string; solution: string; actions: Action[] };
type Problem = { id: string; title: string; subs: SubProblem[] };
```
Derived (never stored):
- `isSubClosed(s)`: it has actions and every action is done.
- `isProblemClosed(p)`: it has sub-problems and every one is closed.
- `progress(p)`: done actions / total actions.
- `nextAction(p)`: the first undone action in the first open sub-problem, or null.

Also pure update helpers (add/edit/delete/toggle), plus `load()`/`save()` that wrap AsyncStorage under the key `focus:v1`.

## Screens (all in `App.tsx`; split into `src/screens/*.tsx` only if the file passes ~300 lines)
1. **Problems list**: add a problem, see a progress bar for each one, tap to open, long-press to delete.
2. **Problem detail**: add, edit and delete sub-problems. Each card shows the title, a multiline **solution** field and its action checklist (add/toggle/delete). Closed sub-problems collapse and turn green. A **"Focus"** button sits at the top.
3. **Focus mode**: shows one full-screen card with only `nextAction`, its sub-problem title and solution as context, a big **Done** button and a "Skip" button. Done marks the action and moves to the next one. When nothing is left it shows "Problem closed 🎉" and a back button.

Every state change calls `save()` (the data is tiny, so this is simply a write on each change).

## 3D (`src/Planet.tsx`)
Uses `three`, `@react-three/fiber` (imported from `@react-three/fiber/native`) and `expo-gl`. It works in Expo Go.
- **Problem detail:** a ~220px-tall `<Canvas>` above the list.
  - The problem is a sphere whose colour shifts from grey to green as `progress(p)` rises.
  - Each sub-problem is a small moon in its own orbit (radius grows with its position in the list). An open moon is dim; a closed moon is bright green and emissive.
  - Orbits move with `useFrame`. Dragging spins the planet: a `PanResponder` writes to a rotation ref.
  - Tapping a moon scrolls to that sub-problem's card (if the tap events work on mobile; if not, drop it).
- **Focus mode:** the same component in `calm` mode as a full-screen background (slow rotation, no moons, low opacity), with the action card drawn on top as normal React Native views.
- **Labels stay as plain 2D text**, not inside the 3D scene.
- **Performance:** lights and geometry are kept simple, frames render only while the screen is visible, and `dpr` is capped at 2.
- shortcut: no fallback for devices without WebGL. Add one if old phones crash.

## Files
- `npx create-expo-app@latest focus --template blank-typescript` (generated into the empty folder)
- `npx expo install @react-native-async-storage/async-storage expo-gl` + `npm i three @react-three/fiber` (+ `@types/three` as a dev dependency)
- `src/Planet.tsx`: the 3D scene (planet and moons, plus the calm mode)
- `App.tsx`: the screens
- `src/model.ts`: types, derived helpers, update helpers, storage
- `src/model.check.ts`: an assert-based self-check of `isSubClosed`, `isProblemClosed`, `nextAction` and toggle behaviour

## Verification
1. `node src/model.check.ts` (Node 26 strips the types) passes.
2. `npx tsc --noEmit` is clean.
3. `npx expo start` → scan the QR code with Expo Go. Then:
   - Create a problem, 2 sub-problems with solutions, and 2–3 actions each.
   - Check that the progress bar updates.
   - In Focus mode, tap Done through every action. It should step through them in order and end on "Problem closed".
   - Kill and reopen the app: the data should still be there.
   - 3D: the planet shows one moon per sub-problem, and a moon turns green the moment its last action is ticked. Dragging spins the planet. The Focus background animates smoothly and the Done button still responds.
4. Optional: `npx expo start --web` for quick checks in a desktop browser.

## Deliberately skipped
- Pomodoro timer, notifications, reordering, cloud sync, AI suggestions, app-store builds. Any of these can be added later.
