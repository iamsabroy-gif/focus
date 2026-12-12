import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { stats, type Problem } from '../model';
import { T, space } from '../theme';
import { Graph3D } from '../ui/Graph3D';
import { Button, confirmDelete, Input, Txt } from '../ui/kit';

export function Solved({ problem: p, onLesson, onReopen, onDone, onDelete }: {
  problem: Problem; onLesson: (text: string) => void; onReopen: () => void; onDone: () => void; onDelete: () => void;
}) {
  const s = stats(p);
  const n = (k: number, w: string) => `${k} ${w}${k === 1 ? '' : 's'}`;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.screenX, paddingBottom: space.xl }} keyboardShouldPersistTaps="handled">
        <Graph3D mode="solved" problem={p} />
        <Txt v="overline" c={T.accent} style={{ textAlign: 'center', fontSize: 13, letterSpacing: 1.2 }}>Problem solved</Txt>
        <Txt v="title" style={{ textAlign: 'center', fontSize: 24, marginTop: space.sm }}>{p.title}</Txt>
        <Txt v="meta" c={T.muted} style={{ textAlign: 'center', fontSize: 13, marginTop: space.sm }}>
          {n(p.parts.length, 'part')} · {n(s.total, 'action')} · {n(s.comments, 'comment')}
        </Txt>
        <Txt v="bodySmall" c={T.muted} style={{ marginTop: space.xxl, marginBottom: space.sm }}>What finally worked?</Txt>
        <Input value={p.lesson} onChangeText={onLesson} multiline placeholder="One line for future you" accessibilityLabel="What finally worked?"
          style={{ minHeight: 84, borderColor: T.accent, textAlignVertical: 'top' }} />
        <Pressable accessibilityRole="button" accessibilityLabel="Delete problem" hitSlop={8} style={{ alignSelf: 'center', marginTop: space.xxl, padding: space.sm }}
          onPress={() => confirmDelete(`Delete "${p.title}"?`, `It will be removed with its ${n(p.parts.length, 'part')}, ${n(s.total, 'action')} and lesson. This can't be undone.`, onDelete)}>
          <Txt v="bodySmall" c={T.alertSoft}>Delete problem</Txt>
        </Pressable>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: space.sm, paddingHorizontal: space.screenX, paddingVertical: space.md }}>
        <Button label="Reopen" kind="outline" onPress={onReopen} h={56} />
        <Button label="Save & back to problems" onPress={onDone} h={56} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
