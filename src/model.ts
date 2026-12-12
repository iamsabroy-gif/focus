// Focus · Concept C data model and pure helpers.
// Mirrors the working prototype (prototype/solve-*.html). No UI or storage here:
// persist `Problem[]` as one JSON blob (e.g. AsyncStorage key "focus:v1") as PLAN.md suggests.

export type Id = string;

export interface Comment {
  id: Id;
  text: string;
  at: string;          // ISO timestamp
  blocker: boolean;    // shown with a BLOCKER tag and alert colours
}

export interface Action {
  id: Id;
  text: string;
  done: boolean;
  alert: string | null;   // ISO time of the reminder; null = off. UI chips: in 1 hour / tonight 9 PM / tomorrow 9 AM / off
  repeat: 'none' | 'daily';
  comments: Comment[];
  closingNote: string;    // optional note written when closing
  closedAt?: string;
}

export interface Part {
  id: Id;
  name: string;
  solution: string;       // how this part will be solved; editable any time
  actions: Action[];
}

export interface Problem {
  id: Id;
  title: string;
  colorIndex: number;     // index into theme.probs
  closed: boolean;
  lesson: string;         // "What finally worked?" written on closing
  parts: Part[];
  createdAt: string;
  closedAt?: string;
}

export const newId = (): Id => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- derived values (never stored) ----------
export function stats(p: Problem) {
  let total = 0, done = 0, comments = 0;
  let next: Action | null = null;
  for (const pt of p.parts) for (const a of pt.actions) {
    total++; comments += a.comments.length;
    if (a.done) done++; else if (!next) next = a;
  }
  return { total, done, comments, next, progress: total ? done / total : 0 };
}
export const isPartDone = (pt: Part) => pt.actions.length > 0 && pt.actions.every((a) => a.done);
export const canCloseProblem = (p: Problem) => { const s = stats(p); return s.total > 0 && s.done === s.total; };

export interface AlertItem { problem: Problem; part: Part; action: Action; overdue: boolean }
/** Every open action with a reminder, across open problems, overdue first then by time. */
export function alerts(problems: Problem[], now = new Date()): AlertItem[] {
  const out: AlertItem[] = [];
  for (const p of problems) if (!p.closed) for (const pt of p.parts) for (const a of pt.actions)
    if (a.alert && !a.done) out.push({ problem: p, part: pt, action: a, overdue: new Date(a.alert) < now });
  return out.sort((x, y) => (x.action.alert! < y.action.alert! ? -1 : 1));
}

// ---------- immutable updates ----------
const mapProblem = (ps: Problem[], pid: Id, f: (p: Problem) => Problem) => ps.map((p) => (p.id === pid ? f(p) : p));
const mapPart = (p: Problem, partId: Id, f: (pt: Part) => Part): Problem => ({ ...p, parts: p.parts.map((pt) => (pt.id === partId ? f(pt) : pt)) });
export const mapAction = (ps: Problem[], aid: Id, f: (a: Action) => Action): Problem[] =>
  ps.map((p) => ({ ...p, parts: p.parts.map((pt) => ({ ...pt, actions: pt.actions.map((a) => (a.id === aid ? f(a) : a)) })) }));

export const addProblem = (ps: Problem[], title: string): Problem[] =>
  [...ps, { id: newId(), title, colorIndex: ps.length, closed: false, lesson: '', parts: [], createdAt: new Date().toISOString() }];
export const addPart = (ps: Problem[], pid: Id, name: string): Problem[] =>
  mapProblem(ps, pid, (p) => ({ ...p, parts: [...p.parts, { id: newId(), name, solution: '', actions: [] }] }));
export const setSolution = (ps: Problem[], pid: Id, partId: Id, solution: string) =>
  mapProblem(ps, pid, (p) => mapPart(p, partId, (pt) => ({ ...pt, solution })));
export const addAction = (ps: Problem[], pid: Id, partId: Id, text: string) =>
  mapProblem(ps, pid, (p) => mapPart(p, partId, (pt) => ({ ...pt, actions: [...pt.actions, { id: newId(), text, done: false, alert: null, repeat: 'none', comments: [], closingNote: '' }] })));
export const toggleAction = (ps: Problem[], aid: Id) => mapAction(ps, aid, (a) => ({ ...a, done: !a.done, closedAt: a.done ? undefined : new Date().toISOString() }));
export const closeAction = (ps: Problem[], aid: Id, closingNote = '') => mapAction(ps, aid, (a) => ({ ...a, done: true, closingNote, closedAt: new Date().toISOString() }));
export const setAlert = (ps: Problem[], aid: Id, at: string | null) => mapAction(ps, aid, (a) => ({ ...a, alert: at }));
export const snooze = (ps: Problem[], aid: Id) => { const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(9, 0, 0, 0); return setAlert(ps, aid, t.toISOString()); };
export const addComment = (ps: Problem[], aid: Id, text: string, blocker: boolean) =>
  mapAction(ps, aid, (a) => ({ ...a, comments: [...a.comments, { id: newId(), text, at: new Date().toISOString(), blocker }] }));
export const closeProblem = (ps: Problem[], pid: Id) => mapProblem(ps, pid, (p) => ({ ...p, closed: true, closedAt: new Date().toISOString() }));
export const reopenProblem = (ps: Problem[], pid: Id) => mapProblem(ps, pid, (p) => ({ ...p, closed: false, closedAt: undefined }));
/** Renames keep the old name when the new one is blank. */
export const renameProblem = (ps: Problem[], pid: Id, title: string) =>
  title.trim() ? mapProblem(ps, pid, (p) => ({ ...p, title: title.trim() })) : ps;
export const deleteProblem = (ps: Problem[], pid: Id) => ps.filter((p) => p.id !== pid);
export const renamePart = (ps: Problem[], pid: Id, partId: Id, name: string) =>
  name.trim() ? mapProblem(ps, pid, (p) => mapPart(p, partId, (pt) => ({ ...pt, name: name.trim() }))) : ps;
/** Removes the part with its solution and all its actions. */
export const deletePart = (ps: Problem[], pid: Id, partId: Id) =>
  mapProblem(ps, pid, (p) => ({ ...p, parts: p.parts.filter((pt) => pt.id !== partId) }));
export const saveLesson = (ps: Problem[], pid: Id, lesson: string) => mapProblem(ps, pid, (p) => ({ ...p, lesson }));

/** Alert chip presets used on the Action screen. */
export function alertPreset(kind: 'in1h' | 'tonight' | 'tomorrow' | 'off', now = new Date()): string | null {
  const t = new Date(now);
  if (kind === 'off') return null;
  if (kind === 'in1h') t.setHours(t.getHours() + 1);
  if (kind === 'tonight') t.setHours(21, 0, 0, 0);
  if (kind === 'tomorrow') { t.setDate(t.getDate() + 1); t.setHours(9, 0, 0, 0); }
  return t.toISOString();
}
