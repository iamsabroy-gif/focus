import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Sora_400Regular, Sora_500Medium, Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import * as M from './src/model';
import { T, THEME, themeMeta } from './src/theme';
import { load, save } from './src/storage';
import { onReminderTap, sync } from './src/alerts';
import { Screen } from './src/ui/kit';
import { Home } from './src/screens/Home';
import { Problem } from './src/screens/Problem';
import { Action } from './src/screens/Action';
import { Alerts } from './src/screens/Alerts';
import { Solved } from './src/screens/Solved';

type Nav =
  | { screen: 'home' }
  | { screen: 'problem'; pid: string; partForm?: boolean }
  | { screen: 'action'; aid: string }
  | { screen: 'alerts' }
  | { screen: 'solved'; pid: string };

function findAction(ps: M.Problem[], aid: string) {
  for (const problem of ps) for (const part of problem.parts) for (const action of part.actions)
    if (action.id === aid) return { problem, part, action };
}

export default function App() {
  const [fonts] = useFonts({ Sora_400Regular, Sora_500Medium, Sora_600SemiBold, Sora_700Bold });
  const [problems, setProblems] = useState<M.Problem[] | null>(null);
  const [stack, setStack] = useState<Nav[]>([{ screen: 'home' }]);
  const prev = useRef<M.Problem[] | null>(null);

  useEffect(() => { load().then(setProblems); }, []);
  useEffect(() => {
    if (!problems) return;
    if (prev.current) { save(problems); sync(prev.current, problems).catch(console.warn); }
    prev.current = problems;
  }, [problems]);

  const go = (n: Nav) => setStack((s) => [...s, n]);
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const replace = (n: Nav) => setStack((s) => [...s.slice(0, -1), n]);
  const update = (f: (ps: M.Problem[]) => M.Problem[]) => setProblems((ps) => (ps ? f(ps) : ps));

  useEffect(() => onReminderTap((aid) => go({ screen: 'action', aid })), []);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length <= 1) return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [stack.length]);

  if (!fonts || !problems) return <View style={{ flex: 1, backgroundColor: T.bg }} />;

  const top = stack[stack.length - 1];
  // a stale screen (e.g. a reminder tap for an action that no longer exists) falls back to Home
  const valid = top.screen === 'action' ? !!findAction(problems, top.aid) : 'pid' in top ? problems.some((x) => x.id === top.pid) : true;
  const nav: Nav = valid ? top : { screen: 'home' };
  let body: React.ReactNode = null;

  if (nav.screen === 'home') {
    body = <Home problems={problems} onOpen={(pid) => go({ screen: 'problem', pid })} onOpenSolved={(pid) => go({ screen: 'solved', pid })} onAlerts={() => go({ screen: 'alerts' })}
      onAdd={(title) => { const next = M.addProblem(problems, title); setProblems(next); go({ screen: 'problem', pid: next[next.length - 1].id, partForm: true }); }} />;
  } else if (nav.screen === 'problem' || nav.screen === 'solved') {
    const p = problems.find((x) => x.id === nav.pid)!;
    if (nav.screen === 'problem') body = (
      <Problem key={p.id} problem={p} partFormOpen={nav.partForm} onBack={back}
        onAddPart={(name) => { const next = M.addPart(problems, p.id, name); setProblems(next); const pts = next.find((x) => x.id === p.id)!.parts; return pts[pts.length - 1].id; }}
        onSolution={(partId, t) => update((ps) => M.setSolution(ps, p.id, partId, t))}
        onAddAction={(partId, t) => update((ps) => M.addAction(ps, p.id, partId, t))}
        onToggle={(aid) => update((ps) => M.toggleAction(ps, aid))}
        onOpenAction={(aid) => go({ screen: 'action', aid })}
        onClose={() => { update((ps) => M.closeProblem(ps, p.id)); replace({ screen: 'solved', pid: p.id }); }}
        onRename={(t) => update((ps) => M.renameProblem(ps, p.id, t))}
        onDelete={() => { setStack([{ screen: 'home' }]); update((ps) => M.deleteProblem(ps, p.id)); }}
        onRenamePart={(partId, name) => update((ps) => M.renamePart(ps, p.id, partId, name))}
        onDeletePart={(partId) => update((ps) => M.deletePart(ps, p.id, partId))} />
    );
    else body = (
      <Solved problem={p} onLesson={(t) => update((ps) => M.saveLesson(ps, p.id, t))}
        onReopen={() => { update((ps) => M.reopenProblem(ps, p.id)); replace({ screen: 'problem', pid: p.id }); }}
        onDone={() => setStack([{ screen: 'home' }])}
        onDelete={() => { setStack([{ screen: 'home' }]); update((ps) => M.deleteProblem(ps, p.id)); }} />
    );
  } else if (nav.screen === 'action') {
    const f = findAction(problems, nav.aid)!;
    body = (
      <Action {...f} onBack={back}
        onAlert={(at) => update((ps) => M.setAlert(ps, nav.aid, at))}
        onComment={(t, b) => update((ps) => M.addComment(ps, nav.aid, t, b))}
        onClose={(note) => { update((ps) => M.closeAction(ps, nav.aid, note)); back(); }}
        onReopen={() => update((ps) => M.toggleAction(ps, nav.aid))} />
    );
  } else {
    body = <Alerts problems={problems} onBack={back} onDone={(aid) => update((ps) => M.closeAction(ps, aid))} onSnooze={(aid) => update((ps) => M.snooze(ps, aid))} onOpen={(aid) => go({ screen: 'action', aid })} />;
  }


  return (
    <SafeAreaProvider>
      <StatusBar style={themeMeta[THEME].mode === 'dark' ? 'light' : 'dark'} />
      <Screen>{body}</Screen>
    </SafeAreaProvider>
  );
}
