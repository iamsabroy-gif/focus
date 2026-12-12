// Run: node src/model.check.ts
import assert from 'node:assert/strict';
import * as M from './model.ts';
import { when } from './ui/when.ts';

let ps = M.addProblem([], 'Learn Spanish');
const pid = ps[0].id;
ps = M.addPart(ps, pid, 'Vocabulary');
const partId = ps[0].parts[0].id;
ps = M.addAction(ps, pid, partId, 'Install app');
ps = M.addAction(ps, pid, partId, 'Do 20 words');
const [a1, a2] = ps[0].parts[0].actions.map((a) => a.id);

let s = M.stats(ps[0]);
assert.equal(s.total, 2); assert.equal(s.done, 0); assert.equal(s.next?.id, a1);
assert.equal(M.canCloseProblem(ps[0]), false);

ps = M.toggleAction(ps, a1);
assert.equal(M.stats(ps[0]).next?.id, a2);
ps = M.addComment(ps, a2, 'stuck', true);
assert.equal(M.stats(ps[0]).comments, 1);

// alerts: open actions with a reminder, overdue first
const now = new Date('2026-12-12T12:00:00');
ps = M.setAlert(ps, a2, new Date(2026, 11, 12, 9).toISOString());
ps = M.addAction(ps, pid, partId, 'Later');
const a3 = ps[0].parts[0].actions[2].id;
ps = M.setAlert(ps, a3, new Date(2026, 11, 20, 9).toISOString());
let al = M.alerts(ps, now);
assert.deepEqual(al.map((x) => x.action.id), [a2, a3]);
assert.equal(al[0].overdue, true); assert.equal(al[1].overdue, false);

// snooze -> tomorrow 9 AM local
ps = M.snooze(ps, a2);
const t = new Date(ps[0].parts[0].actions[1].alert!);
assert.equal(t.getHours(), 9); assert.equal(t.getMinutes(), 0);

// close everything -> can close problem; closed problems have no alerts
ps = M.closeAction(ps, a2, 'did it');
ps = M.closeAction(ps, a3);
assert.equal(ps[0].parts[0].actions[1].closingNote, 'did it');
assert.ok(M.isPartDone(ps[0].parts[0]));
assert.ok(M.canCloseProblem(ps[0]));
ps = M.closeProblem(ps, pid);
assert.equal(ps[0].closed, true);
ps = M.reopenProblem(ps, pid);
assert.equal(ps[0].closed, false); assert.equal(ps[0].closedAt, undefined);

// rename / delete
ps = M.renameProblem(ps, pid, '  Learn Catalan ');
assert.equal(ps[0].title, 'Learn Catalan');
assert.equal(M.renameProblem(ps, pid, '   ')[0].title, 'Learn Catalan');
ps = M.renamePart(ps, pid, partId, 'Words');
assert.equal(ps[0].parts[0].name, 'Words');
assert.equal(M.renamePart(ps, pid, partId, '')[0].parts[0].name, 'Words');
ps = M.addPart(ps, pid, 'Grammar');
ps = M.deletePart(ps, pid, partId);
assert.deepEqual(ps[0].parts.map((pt) => pt.name), ['Grammar']);
assert.equal(M.alerts(ps, now).length, 0); // its actions and reminders went with it
ps = M.addProblem(ps, 'Other');
assert.deepEqual(M.deleteProblem(ps, pid).map((p) => p.title), ['Other']);

// time labels
const base = new Date(2026, 11, 12, 10, 0);
assert.equal(when(new Date(2026, 11, 12, 18, 0).toISOString(), base), 'Today 6 PM');
assert.equal(when(new Date(2026, 11, 13, 9, 0).toISOString(), base), 'Tmrw 9 AM');
assert.equal(when(new Date(2026, 11, 11, 21, 14).toISOString(), base, true), 'Yesterday 9:14 PM');
assert.equal(when(new Date(2026, 11, 12, 0, 5).toISOString(), base), 'Today 12:05 AM');

console.log('model.check: all good');
