import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { alerts, stats, type Problem } from '../model';
import { T, space } from '../theme';
import { Graph3D } from '../ui/Graph3D';
import { Card, Icon, InputBar, Txt } from '../ui/kit';

export function Home({ problems, onOpen, onOpenSolved, onAlerts, onAdd }: {
  problems: Problem[]; onOpen: (pid: string) => void; onOpenSolved: (pid: string) => void; onAlerts: () => void; onAdd: (title: string) => void;
}) {
  const open = problems.filter((p) => !p.closed);
  const solved = problems.filter((p) => p.closed);
  const alertCount = alerts(problems).length;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.screenX, paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: space.xl, paddingBottom: space.sm }}>
          <View style={{ flex: 1 }}>
            <Txt v="meta" c={T.muted} style={{ fontSize: 13 }}>{open.length} open · {solved.length} solved</Txt>
            <Txt v="screenTitle">Solve</Txt>
          </View>
          <Pressable onPress={onAlerts} accessibilityRole="button" accessibilityLabel={`Alerts, ${alertCount} waiting`}
            style={{ height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: T.surface, borderWidth: 1, borderColor: T.border, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name="bell" />
            {alertCount > 0 ? (
              <View style={{ minWidth: 22, height: 22, borderRadius: 11, backgroundColor: T.alert, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 }}>
                <Txt v="micro" c={T.alertInk} style={{ fontSize: 12, fontFamily: 'Sora_700Bold' }}>{alertCount}</Txt>
              </View>
            ) : null}
          </Pressable>
        </View>

        {open.length > 0 ? (
          <>
            <View style={{ marginHorizontal: -space.screenX }}><Graph3D mode="home" problems={problems} onPressProblem={onOpen} /></View>
            <Txt v="meta" c={T.faint} style={{ textAlign: 'center', fontSize: 12, marginBottom: space.md }}>Drag to spin · tap a problem</Txt>
          </>
        ) : (
          <Card dashed style={{ marginTop: space.xl, marginBottom: space.lg, padding: space.xl }}>
            <Txt v="body">Nothing to solve yet</Txt>
            <Txt v="meta" c={T.muted} style={{ fontSize: 13, marginTop: 6, lineHeight: 19 }}>Name a problem below. Then break it into parts, write how you'll solve each one, and add the actions.</Txt>
          </Card>
        )}

        <View style={{ gap: space.md }}>
          {open.map((p) => {
            const s = stats(p);
            const color = T.probs[p.colorIndex % T.probs.length];
            const next = s.total === 0 ? 'No actions yet · break it down' : s.next ? `Next: ${s.next.text}` : 'All actions done · ready to close';
            return (
              <Pressable key={p.id} onPress={() => onOpen(p.id)} accessibilityRole="button" accessibilityLabel={`${p.title}, ${s.done} of ${s.total} done`}>
                <Card>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md }}>
                    <Txt v="body" style={{ flex: 1, fontSize: 16 }}>{p.title}</Txt>
                    <Txt v="bodySmall" c={color} style={{ fontFamily: 'Sora_700Bold' }}>{s.done}/{s.total}</Txt>
                  </View>
                  <View style={{ height: 4, borderRadius: 2, backgroundColor: T.border, marginVertical: 12, overflow: 'hidden' }}>
                    <View style={{ width: `${s.progress * 100}%`, height: 4, backgroundColor: color }} />
                  </View>
                  <Txt v="meta" c={T.muted} style={{ fontSize: 13 }} numberOfLines={1}>{next}</Txt>
                </Card>
              </Pressable>
            );
          })}
        </View>

        {solved.length > 0 ? (
          <View style={{ marginTop: space.xxl, gap: space.md }}>
            <Txt v="overline" c={T.muted}>Solved</Txt>
            {solved.map((p) => (
              <Pressable key={p.id} onPress={() => onOpenSolved(p.id)} accessibilityRole="button" accessibilityLabel={`${p.title}, solved`}>
                <Card dashed>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                    <Txt v="body" c={T.muted} style={{ flex: 1 }}>{p.title}</Txt>
                    <Txt v="bodySmall" c={T.accent}>Solved</Txt>
                  </View>
                  {p.lesson ? <Txt v="meta" c={T.faint} style={{ fontSize: 13, marginTop: 6 }} numberOfLines={2}>{p.lesson}</Txt> : null}
                </Card>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View style={{ borderTopWidth: 1, borderTopColor: T.divider, paddingHorizontal: space.screenX, paddingVertical: space.md }}>
        <InputBar placeholder="Name a problem…" label="Add" onSubmit={onAdd} />
      </View>
    </View>
  );
}
