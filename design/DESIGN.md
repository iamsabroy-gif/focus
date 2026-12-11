# Focus · UI design (3D problem solving)

Open `design/preview/index.html` in a browser to see all six screens side by side, animated and clickable.
Editable canvas: https://claude.ai/artifact/MZw576fFcM35qREnximwFY

## Flow
1. **Problem space (home)**: every open problem floats as a 3D sphere. Size = how heavy it feels, colour = area of life. Cards below show progress and the next action.
2. **Add a problem**: name it, say why it matters, set its weight (the preview sphere grows), pick an area, target date and a check-in alert.
3. **Break it down**: the problem is a planet; each part of it ("Resume", "Network", "Interviews") is a moon on its own orbit. Tabs pick a moon; its actions are listed with status, due time, alerts and comment count. Add a next step from the bottom bar.
4. **Action detail**: a spinning glass cube marks an open action. Status (To do / In progress / Closed), the alert (time + repeat until closed), a comment thread where a comment can be marked as a blocker, and **Close action**, which asks for a one-line closing note.
5. **Alerts**: a tilted 3D radar sweeps the week; blips nearer the centre are due sooner. Overdue first with Done / Snooze / Open, then today, then the weekly check-in.
6. **Problem solved**: the planet turns teal, every moon lights up and a halo pulses. Summary, closing note ("what finally worked?"), then add it to the constellation of solved problems, or reopen.

## 3D language
| State | Visual |
|---|---|
| Problem | Sphere/planet, purple (career), amber (money), teal (health) |
| Part of a problem | Moon orbiting the planet |
| Open part | Grey moon; amber + glow when it has the active action |
| Closed part / problem | Teal, emissive |
| Action | Glass cube, spins while open |
| Alerts | Radar sweep with blips |

## Tokens
- Ground `#0B0E14`, surface `#151A23`, border `#242B38`
- Text `#E8ECF2`, muted `#9AA4B2`
- Teal (progress, done, primary) `#5EEAD4`, amber (alerts, in progress) `#F5B544`, violet (problems) `#A78BFA`
- Type: Space Grotesk (headings), Inter (body). Touch targets ≥ 44 px.

## Mapping to PLAN.md (Expo + react-three-fiber)
- Mockup spheres/moons → `src/Planet.tsx` (planet + moons, `calm` mode for focus).
- New in this design vs the plan: comments per action, status, closing notes, alerts (needs `expo-notifications`), weight and area per problem.
- Suggested model additions: `Action { status: 'todo'|'doing'|'closed'; due?: string; alert?: {at: string; repeat: 'none'|'daily'}; comments: {id; text; at; blocker?: boolean}[]; closingNote?: string }`, `Problem { weight: 1-5; area: string; why?: string; target?: string; closingNote?: string }`.

`design/canvas/` holds the canvas source (`.dc.html`); those files need the Claude canvas to render, so use `design/preview/` locally.

---

# Concept B · "Build it" (every action is a block you place)

Preview: `design/preview/index-b.html`. On the canvas it's the page "Concept B · Build it".

Light and tactile, the opposite of Concept A's dark space look. A problem is a **tower you build**. Each action is one block. A closed block is solid, the block you're on now is coral, and an open one is a dashed ghost, so you can see at a glance how much is left.

1. **Build site (home):** an isometric site with one tower per problem. A 'What's weighing on you?' bar sits at the bottom for quick capture.
2. **Capture:** the problem comes in as one raw, hatched block. You give it a name (typed or spoken), pick its size (Pebble, Brick, Boulder or Mountain), set a 'solved by' date and a weekly nudge.
3. **Split into parts:** an exploded view where each part is a floating slab and each action a block on it. Below it is an accordion of parts with their actions, and a bar to add a block or a part.
4. **Action:** the block hovers over its empty slot. It has quick alert chips (In 1 hour, 6 PM, Tomorrow, pick a time; repeats until closed) and a work log of chat-style notes, where a note can be marked as a blocker. **Slide to place this block** closes it.
5. **Today:** a 3D day ribbon with each alert standing on it as a block at its time, plus a 'Now' marker. Overdue items come first, with Done, +1 hour and Tomorrow buttons.
6. **Finished:** the finished tower turns on its base with a flag on top. A short retro follows (what helped, a note to future you, how heavy it feels now), then Move to Finished or Reopen.

Tokens: ground `#EEF0F4`, card `#FFFFFF`, ink `#141823`, muted `#5B6375`, coral (now / alerts) `#FF5A36`, cobalt `#2F5BFF`, green (done) `#0E9F6E`. Type: Unbounded (headings), Manrope (body).

## Concept B · Breakdown map (Map tab: Ongoing / Finished)

Preview: `design/preview/BMap.html` and `BMapDone.html`. The bottom tab "Finished" became **Map**.

7. **Map, ongoing:** tap a problem chip (Job switch, Debt, Sleep) to see its tree on a tilted 3D board: problem → parts → actions. A closed action stands up as a block, the current one pulses coral, a blocked one is a black tile and an open one is a flat dashed tile. A part that's complete turns green, and one that's waiting is dashed. A "Next on the path" card shows what comes next and what depends on it.
8. **Map, finished:** a skyline where each finished problem stays standing as a solid tower (height = blocks it took). Each one expands to show its breakdown per part and the closing note.

---

# Concept C · "Solve" (a working prototype)

On the canvas: page "Concept C · Solve (working)". Press **Play** on the artboard and use it for real: everything below works, though changes reset when you reload. Source: `design/canvas/CSolve.dc.html`. It needs the canvas runtime, so there is no offline preview file.

Look: graphite `#0F1012` / `#1A1C21`, lime `#C6F432` (done, primary), lavender `#B9A7FF` (parts and solutions), coral `#FF7A59` (alerts). Font: Sora.

- **Home:** open problems float as 3D orbs on a ring (an orb's size = actions left). Drag to spin, tap one to open it. Name a problem and press **Add** to create one, which opens straight into "+ Part".
- **Problem = 3D solution graph:** the problem sits in the centre, its parts orbit it and its actions branch off each part (lime = done, coral = has an alert, grey = open). Drag to spin it. Tapping a part selects it; tapping an action dot opens that action.
- **Parts with solutions:** each part has an editable **Solution** (how you'll solve that part) above its action checklist. You can tick actions off, add actions and add parts.
- **Action:** shows the part's solution for context. Pick a reminder (In 1 hour, Tonight, Tomorrow or Off) and add comments, with a Blocker toggle. **Close action** takes an optional closing note, and a closed action can be reopened.
- **Alerts:** gathers every open action that has a reminder, across all problems, with overdue first. Each one has Done, Tomorrow (snooze) and Open buttons.
- **Close the problem:** this appears once every action is done. The graph turns lime and spins, and you write what finally worked. You can also reopen it.

## Concept C · colour options

The canvas shows all three side by side. Each one works when you press Play, and you can also switch between them from the "theme" setting in the artboard's Tweaks.

| | Option 1 · Lime graphite | Option 2 · Midnight aqua | Option 3 · Paper light |
|---|---|---|---|
| Ground / card | `#0F1012` / `#1A1C21` | `#0A1020` / `#121A2E` | `#F4F1EA` / `#FFFFFF` |
| Text / muted | `#F2F3F5` / `#A3A8B3` | `#EEF3FF` / `#A6B3CE` | `#1C1B18` / `#5C574E` |
| Accent (done, primary) | lime `#C6F432` | aqua `#4FE3D0` | green `#1F8A5B` |
| Parts and solutions | lavender `#B9A7FF` | blue `#8FB4FF` | violet `#6A4FE0` |
| Alerts | coral `#FF7A59` | amber `#FFB547` | orange `#D9480F` |
| Mood | energetic, techy | calm, focused at night | calm, paper-like, daytime |
