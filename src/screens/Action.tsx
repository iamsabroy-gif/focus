import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { alertPreset, type Action as A, type Part, type Problem } from '../model';
import { T, radius, space } from '../theme';
import { Button, Card, Header, Input, Txt, when } from '../ui/kit';

type Preset = 'in1h' | 'tonight' | 'tomorrow' | 'off';
const PRESETS: [Preset, string][] = [['in1h', 'In 1 hour'], ['tonight', 'Tonight 9 PM'], ['tomorrow', 'Tmrw 9 AM'], ['off', 'Off']];

export function Action({ problem, part, action: a, onBack, onAlert, onComment, onClose, onReopen }: {
  problem: Problem; part: Part; action: A; onBack: () => void;
  onAlert: (at: string | null) => void; onComment: (text: string, blocker: boolean) => void; onClose: (note: string) => void; onReopen: () => void;
}) {
  const [comment, setComment] = useState('');
  const [blocker, setBlocker] = useState(false);
  const [note, setNote] = useState('');
  const now = new Date();
  const overdue = !a.done && !!a.alert && new Date(a.alert) < now;
  const status = a.done ? ['Closed', T.accent, T.accentInk] : overdue ? ['Overdue', T.alert, T.alertInk] : ['Open', T.border, T.text];
  // which chip is lit: exact match for the fixed times, otherwise any custom/1-hour reminder counts as "In 1 hour"
  const active: Preset = !a.alert ? 'off' : a.alert === alertPreset('tonight', now) ? 'tonight' : a.alert === alertPreset('tomorrow', now) ? 'tomorrow' : 'in1h';
  const post = () => { const t = comment.trim(); if (!t) return; onComment(t, blocker); setComment(''); setBlocker(false); };

  return (
    <View style={{ flex: 1 }}>
      <Header onBack={onBack} title={`${problem.title} › ${part.name}`} titleV="text" titleC={T.muted}
        right={<View style={{ paddingHorizontal: 14, height: 30, borderRadius: 15, backgroundColor: status[1], justifyContent: 'center' }}><Txt v="bodySmall" c={status[2]} style={{ fontFamily: 'Sora_700Bold' }}>{status[0]}</Txt></View>} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.screenX, paddingBottom: space.xl, gap: space.lg }} keyboardShouldPersistTaps="handled">
        <Txt v="title" style={{ textDecorationLine: a.done ? 'line-through' : 'none' }}>{a.text}</Txt>

        {part.solution ? (
          <View style={{ backgroundColor: T.partBg, borderRadius: radius.input, padding: space.md, paddingHorizontal: space.md }}>
            <Txt v="text" c={T.partSoft}><Txt v="body" c={T.part}>Solution · </Txt>{part.solution}</Txt>
          </View>
        ) : null}

        <View style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt v="bodySmall" c={T.muted}>Remind me</Txt>
            {a.alert ? <Txt v="meta" c={overdue ? T.alertSoft : T.muted} style={{ fontSize: 13 }}>{overdue ? 'Overdue · ' : ''}{when(a.alert, now)}</Txt> : null}
          </View>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            {PRESETS.map(([k, label]) => {
              const on = k === active;
              return (
                <Pressable key={k} onPress={() => onAlert(alertPreset(k))} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Remind me ${label}`}
                  style={{ flex: 1, height: 44, borderRadius: radius.input, backgroundColor: on ? T.alert : T.surface, borderWidth: 1, borderColor: on ? T.alert : T.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                  <Txt v="bodySmall" c={on ? T.alertInk : T.text} style={{ fontSize: 12 }} numberOfLines={1} adjustsFontSizeToFit>{label}</Txt>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Card style={{ gap: space.md }}>
          <Txt v="bodySmall" c={T.muted}>Comments · {a.comments.length}</Txt>
          {a.comments.length === 0 ? <Txt v="meta" c={T.faint} style={{ fontSize: 13 }}>No comments yet. Log progress, a thought or a blocker.</Txt> : null}
          {a.comments.map((c) => (
            <View key={c.id} style={{ borderRadius: radius.input, borderWidth: 1, borderColor: c.blocker ? T.blockEdge : T.border, backgroundColor: c.blocker ? T.blockBg : T.bg, padding: space.md, gap: 4 }}>
              {c.blocker ? <Txt v="overline" c={T.alertSoft} style={{ fontSize: 11 }}>Blocker</Txt> : null}
              <Txt v="text">{c.text}</Txt>
              <Txt v="meta" c={T.faint}>{when(c.at, now, true)}</Txt>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
            <Input value={comment} onChangeText={setComment} placeholder="Add a comment…" onSubmitEditing={post} style={{ flex: 1, backgroundColor: T.bg }} />
            <Pressable onPress={() => setBlocker(!blocker)} accessibilityRole="switch" accessibilityState={{ checked: blocker }} accessibilityLabel="Mark as blocker"
              style={{ height: 48, paddingHorizontal: 12, borderRadius: radius.input, borderWidth: 1, borderColor: blocker ? T.alert : T.border, backgroundColor: blocker ? T.alert : 'transparent', justifyContent: 'center' }}>
              <Txt v="bodySmall" c={blocker ? T.alertInk : T.text} style={{ fontFamily: 'Sora_700Bold' }}>Blocker</Txt>
            </Pressable>
            <Button icon="up" onPress={post} h={48} a11y="Post comment" />
          </View>
        </Card>
      </ScrollView>

      <View style={{ paddingHorizontal: space.screenX, paddingVertical: space.md, gap: space.sm }}>
        {a.done ? (
          <>
            <Txt v="text" c={T.muted}>Closed{a.closedAt ? ` ${when(a.closedAt, now, true)}` : ''}{a.closingNote ? ` · ${a.closingNote}` : ''}</Txt>
            <Button label="Reopen action" kind="outline" onPress={onReopen} h={56} />
          </>
        ) : (
          <>
            <Input value={note} onChangeText={setNote} placeholder="Closing note (optional): what got it done?" />
            <Button label="Close action" onPress={() => onClose(note.trim())} h={56} />
          </>
        )}
      </View>
    </View>
  );
}
