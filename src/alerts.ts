// Local reminders: one notification per open action with an alert, identified by the action id.
// Instead of hooking every updater, sync() diffs the wanted reminders before/after each change,
// which covers set, snooze, close, reopen, close problem and delete in one place.
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Action, Id, Problem } from './model';

const enabled = Platform.OS !== 'web';

if (enabled) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

type Want = { key: string; title: string; body: string; action: Action };

function wanted(ps: Problem[]): Map<Id, Want> {
  const m = new Map<Id, Want>();
  for (const p of ps) if (!p.closed) for (const pt of p.parts) for (const a of pt.actions)
    if (a.alert && !a.done) m.set(a.id, { key: `${a.alert}|${a.repeat}|${a.text}`, title: a.text, body: `${p.title} › ${pt.name}`, action: a });
  return m;
}

let asked = false;
async function permitted() {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted || asked) return cur.granted;
  asked = true; // ask the first time a reminder is set, never at launch
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function sync(prev: Problem[], next: Problem[]) {
  if (!enabled) return;
  const a = wanted(prev), b = wanted(next);
  for (const id of a.keys()) if (!b.has(id)) await Notifications.cancelScheduledNotificationAsync(id);
  for (const [id, w] of b) {
    if (a.get(id)?.key === w.key) continue;
    await Notifications.cancelScheduledNotificationAsync(id);
    const at = new Date(w.action.alert!);
    const daily = w.action.repeat === 'daily';
    if (!daily && at <= new Date()) continue; // already overdue: it shows in Alerts instead
    if (!(await permitted())) return;
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title: w.title, body: w.body, data: { actionId: id } },
      trigger: daily
        ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: at.getHours(), minute: at.getMinutes() }
        : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  }
}

/** Calls onOpen(actionId) when the user taps a reminder, including the one that launched the app. */
export function onReminderTap(onOpen: (actionId: Id) => void) {
  if (!enabled) return () => {};
  const open = (r: Notifications.NotificationResponse | null) => {
    const id = r?.notification.request.content.data?.actionId;
    if (typeof id === 'string') onOpen(id);
  };
  Notifications.getLastNotificationResponseAsync().then(open);
  const sub = Notifications.addNotificationResponseReceivedListener(open);
  return () => sub.remove();
}
