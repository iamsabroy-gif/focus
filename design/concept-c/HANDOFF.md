# Focus · Concept C "Solve": mobile dev handoff

Everything a developer needs to build Concept C as the mobile app (Expo + React Native, per `PLAN.md`).

| File | What it is |
|---|---|
| `prototype/index.html` | All three colour options side by side, fully working. Open it in a browser. |
| `prototype/solve-{lime,aqua,paper}.html` | One working prototype per colour option (390×844 phone frame). This is the behaviour reference. |
| `screenshots/{theme}-{1..6}-*.png` | Every screen at 2× (780×1688) for all three themes. |
| `theme.ts` / `tokens.json` | Colour tokens for the 3 themes, plus type scale, spacing, radii and sizes. |
| `model.ts` | Data types and pure helpers: stats, alerts list, immutable updates, alert presets. |
| `graph3d.ts` | Layout and projection for the 3D solution graph and the home orb ring, with no framework. |
| `app-icon/` | App icon per theme: `icon-*.png` (1024, iOS/Expo `icon`) and `adaptive-foreground-*.png` (Android adaptive icon foreground, transparent, artwork inside the 66% safe zone; use the theme `bg` as `backgroundColor`). SVG sources included. |
| `../canvas/CSolve.dc.html` | Design source on the Claude canvas (https://claude.ai/artifact/MZw576fFcM35qREnximwFY, page "Concept C"). |

## Expo setup hints
- Fonts: `@expo-google-fonts/sora` (400/500/600/700).
- Graph: absolutely positioned `View`/`Pressable`s, or `react-native-svg`, driven by `graph3d.ts`. Use `react-native-reanimated` for the spin and `react-native-gesture-handler` (Pan) for dragging. No WebGL is needed. You can still use the `three` / react-three-fiber idea from PLAN.md later.
- Orbs: radial gradient, highlight at (34%, 30%) → colour at 42% → `theme.orbDark`. With react-native-svg use `RadialGradient`.
- Alerts: `expo-notifications`. Schedule one local notification per action with `alert` set, cancel it on close, and reschedule on snooze. For `repeat: 'daily'`, use a daily trigger until the action is closed.
- Storage: AsyncStorage, one JSON blob (`Problem[]`), saved on every change.
- `app.json`: `"icon": "./assets/icon.png"` (from `icon-<theme>.png`), `"android.adaptiveIcon": { "foregroundImage": "./assets/adaptive-icon.png", "backgroundColor": "<theme.bg>" }`.

## Screens (one stack navigator: Home → Problem → Action, plus Alerts and Solved)

### 1 · Home (`screenshots/*-1-home.png`)
- Header: "N open · M solved" (meta), "Solve" (screenTitle). There's an alerts pill on the right with a count badge (alert colour) that opens Alerts.
- **Orb ring** (230 dp tall): open problems on a tilted ring (`layoutHome`). An orb's diameter is 34 + 6 × actions left. It auto-rotates at 0.008 rad / 50 ms, and dragging spins it (0.012 rad per px). Tapping an orb opens the problem. Labels are truncated to 18 characters. The hint underneath reads "Drag to spin · tap a problem".
- **Problem cards:** title, done/total in the problem colour, a 4 dp progress bar, and "Next: …", "No actions yet · break it down" or "All actions done · ready to close".
- A "Solved" section lists closed problems (dashed card, "Solved" in accent). Tapping one opens the Solved screen.
- Bottom bar: "Name a problem…" input plus an **Add** button (accent). Adding a problem opens it with the "+ Part" form already open.

### 2 · Problem (`*-2-problem.png`, `*-5-new-problem.png`)
- Header: back button, problem title (one line, ellipsis), and "N parts · d of t actions done".
- **3D solution graph** (232 dp): `layoutProblemGraph`. The problem sits in the centre, parts are on the ring (R 92) and actions sit in a column outside each part. Colours: done = accent, has an alert = alert colour, open = nodeOpen. A complete part turns accent, and the selected part gets a 2 dp ring. Tapping a part selects it; tapping an action opens it.
- **Part chips**, scrolling horizontally: the selected chip is inverted (text colour as the background, bg colour as the text). The dot is accent when the part is done and part colour otherwise. The last chip is a dashed "+ Part" that opens an inline "New part" form.
- **Solution card:** an overline "SOLUTION FOR {PART}" in part colour, d/t on the right, and an editable multi-line field that saves as you type.
- **Action rows:** a 44 dp checkbox target that toggles done, then the title (struck through when done) and a meta line ("Alert · {time} · n comments", "No alert" or "Closed"; overdue shows in alertSoft). Tapping the row opens the Action screen.
- "Add an action to {part}…" input plus a + button.
- Empty state (no parts): a dashed card explaining "+ Part".
- When every action is done, a pinned **"Every action is done · Close problem"** button appears and leads to Solved.

### 3 · Action (`*-3-action.png`)
- Header: back button, the breadcrumb "Problem › Part", and a status pill (Open = border colour, Overdue = alert, Closed = accent).
- Title (22 dp), then a **Solution callout** (partBg background, "Solution ·" in part colour). This keeps the plan for the part visible while you work.
- **Remind me** chips: In 1 hour, Tonight 9 PM, Tmrw 9 AM, Off. The active chip is filled with the alert colour (`alertPreset`).
- **Comments** card: a list with timestamps. A blocker comment gets the blockBg/blockEdge colours and a BLOCKER tag. The input row has a **Blocker** toggle and a post button. The empty state reads "No comments yet. Log progress, a thought or a blocker."
- Footer: an optional closing note input plus **Close action** (accent), which returns to the problem. A closed action shows "Closed · {note}" and a **Reopen action** button.

### 4 · Alerts (`*-4-alerts.png`)
- Every open action with a reminder, across all problems (`alerts()`), overdue first. An overdue card has the blockEdge border and its time in alertSoft.
- Each card shows a problem-colour dot, the action title and "{time} · {problem}", with **Done** (accent), **Tomorrow** (snooze to 9 AM) and **Open** buttons.
- Empty state: "All clear. Set reminders from any action."

### 5 · Solved (`*-6-solved.png`)
- The graph is enlarged (330 dp, cy 165) with every node in accent and glowing (accentGlow), spinning at 0.03 rad / 50 ms.
- An overline "PROBLEM SOLVED", the title and "N parts · t actions · c comments".
- A "What finally worked?" field that saves to `lesson`.
- **Reopen** (outline) and **Save & back to problems** (accent) buttons.

## Rules
- Touch targets are at least 44 dp. Primary buttons are 54–56 dp, inputs 44–52 dp.
- Colour is never the only signal: done is also struck through with a tick, blockers carry a text tag and overdue says "Overdue".
- Every icon-only button needs an accessibility label (see the prototype's `aria-label`s).
- The 3D graph is decoration plus a shortcut: everything it does is also reachable through the chips and lists.
