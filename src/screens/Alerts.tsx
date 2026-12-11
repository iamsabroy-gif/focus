import React from 'react';
import { ScrollView, View } from 'react-native';
import { alerts, type Problem } from '../model';
import { T, space } from '../theme';
import { Button, Card, Header, Txt, when } from '../ui/kit';

export function Alerts({ problems, onBack, onDone, onSnooze, onOpen }: {
  problems: Problem[]; onBack: () => void; onDone: (aid: string) => void; onSnooze: (aid: string) => void; onOpen: (aid: string) => void;
}) {
  const now = new Date();
  const list = alerts(problems, now);
  // model.alerts sorts by time, so overdue already comes first
  return (
    <View style={{ flex: 1 }}>
      <Header onBack={onBack} title="Alerts" titleV="title" sub={list.length ? `${list.length} waiting on you` : 'Nothing waiting'} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.screenX, paddingBottom: space.xl, gap: space.md }}>
        {list.length === 0 ? (
          <Card dashed style={{ padding: space.xl }}><Txt v="body" c={T.muted}>All clear. Set reminders from any action.</Txt></Card>
        ) : list.map(({ problem, action, overdue }) => (
          <Card key={action.id} style={overdue ? { borderColor: T.blockEdge } : undefined}>
            <View style={{ flexDirection: 'row', gap: space.md }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, marginTop: 6, backgroundColor: T.probs[problem.colorIndex % T.probs.length] }} />
              <View style={{ flex: 1 }}>
                <Txt v="body" style={{ fontSize: 16 }}>{action.text}</Txt>
                <Txt v="meta" c={overdue ? T.alertSoft : T.muted} style={{ fontSize: 13, marginTop: 3 }} numberOfLines={1}>
                  {overdue ? 'Overdue' : when(action.alert!, now)} · {problem.title}
                </Txt>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.md }}>
              <Button label="Done" onPress={() => onDone(action.id)} style={{ flex: 1 }} a11y={`Mark ${action.text} done`} />
              <Button label="Tomorrow" kind="outline" onPress={() => onSnooze(action.id)} style={{ flex: 1 }} a11y={`Snooze ${action.text} to tomorrow 9 AM`} />
              <Button label="Open" kind="outline" onPress={() => onOpen(action.id)} style={{ flex: 1 }} a11y={`Open ${action.text}`} />
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
