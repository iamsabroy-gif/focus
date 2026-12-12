import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { canCloseProblem, isPartDone, stats, type Problem as P } from '../model';
import { T, radius, space } from '../theme';
import { Graph3D } from '../ui/Graph3D';
import { Button, Card, Checkbox, Chip, Header, Icon, Input, InputBar, Txt, when } from '../ui/kit';

const confirmDelete = (what: string, go: () => void) =>
  Platform.OS === 'web'
    ? globalThis.confirm(`Delete ${what}? This can't be undone.`) && go()
    : Alert.alert(`Delete ${what}?`, "Its actions and comments go too. This can't be undone.", [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: go }]);

export function Problem({ problem: p, partFormOpen, onBack, onAddPart, onSolution, onAddAction, onToggle, onOpenAction, onClose, onRename, onDelete, onRenamePart, onDeletePart }: {
  problem: P; partFormOpen?: boolean; onBack: () => void;
  onRename: (title: string) => void; onDelete: () => void; onRenamePart: (partId: string, name: string) => void; onDeletePart: (partId: string) => void;
  onAddPart: (name: string) => string; onSolution: (partId: string, text: string) => void;
  onAddAction: (partId: string, text: string) => void; onToggle: (aid: string) => void; onOpenAction: (aid: string) => void; onClose: () => void;
}) {
  const [sel, setSel] = useState<string | undefined>(p.parts[0]?.id);
  const [editing, setEditing] = useState(false);
  const [formOpen, setFormOpen] = useState(!!partFormOpen || p.parts.length === 0);
  const part = p.parts.find((pt) => pt.id === sel) ?? p.parts[0];
  const s = stats(p);
  const now = new Date();

  return (
    <View style={{ flex: 1 }}>
      <Header onBack={onBack} title={p.title} sub={`${p.parts.length} part${p.parts.length === 1 ? '' : 's'} · ${s.done} of ${s.total} actions done`}
        right={<Button label={editing ? 'Done' : 'Edit'} kind={editing ? 'accent' : 'outline'} h={44} onPress={() => setEditing(!editing)} a11y={editing ? 'Done editing' : 'Rename or delete'} />} />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingHorizontal: space.screenX }}>
          <Graph3D mode="problem" problem={p} selectedPartId={part?.id} onPressPart={(id) => { setSel(id); setFormOpen(false); }} onPressAction={onOpenAction} />
          <Txt v="meta" c={T.faint} style={{ textAlign: 'center', marginBottom: space.md }}>Drag to spin · tap a part or an action</Txt>
        </View>

        {editing ? (
          <Card style={{ marginHorizontal: space.screenX, marginBottom: space.md, gap: space.sm }}>
            <Txt v="overline" c={T.muted}>Problem</Txt>
            <Input defaultValue={p.title} onChangeText={(t) => t.trim() && onRename(t.trim())} accessibilityLabel="Problem name" />
            <Button label="Delete problem" kind="outline" onPress={() => confirmDelete(`"${p.title}"`, onDelete)} />
            {part && !formOpen ? (
              <>
                <Txt v="overline" c={T.part} style={{ marginTop: space.sm }}>Part</Txt>
                <Input key={part.id} defaultValue={part.name} onChangeText={(t) => t.trim() && onRenamePart(part.id, t.trim())} accessibilityLabel="Part name" />
                <Button label={`Delete part`} kind="outline" onPress={() => confirmDelete(`part "${part.name}"`, () => { onDeletePart(part.id); setSel(p.parts.find((x) => x.id !== part.id)?.id); })} />
              </>
            ) : null}
          </Card>
        ) : null}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingHorizontal: space.screenX }} keyboardShouldPersistTaps="handled">
          {p.parts.map((pt) => (
            <Chip key={pt.id} label={pt.name} active={!formOpen && pt.id === part?.id} dot={isPartDone(pt) ? T.accent : T.part}
              onPress={() => { setSel(pt.id); setFormOpen(false); }} a11y={`Part ${pt.name}${isPartDone(pt) ? ', done' : ''}`} />
          ))}
          <Chip label="+ Part" dashed active={formOpen} activeBg={T.surface} activeInk={T.accent} onPress={() => setFormOpen(true)} a11y="Add a part" />
        </ScrollView>

        <View style={{ paddingHorizontal: space.screenX, marginTop: space.lg, gap: space.md }}>
          {formOpen ? (
            <Card>
              <Txt v="overline" c={T.part} style={{ marginBottom: space.md }}>New part</Txt>
              <InputBar placeholder="Name a part of this problem…" label="Add" autoFocus onSubmit={(name) => { setSel(onAddPart(name)); setFormOpen(false); }} />
              {p.parts.length === 0 ? <Txt v="meta" c={T.muted} style={{ fontSize: 13, marginTop: space.md, lineHeight: 19 }}>Break the problem into parts. Each part gets its own written solution and its own actions.</Txt> : null}
            </Card>
          ) : null}

          {!formOpen && part ? (
            <>
              <Card>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.md }}>
                  <Txt v="overline" c={T.part} style={{ flex: 1 }} numberOfLines={1}>Solution for {part.name}</Txt>
                  <Txt v="meta" c={T.muted} style={{ fontSize: 13 }}>{part.actions.filter((a) => a.done).length}/{part.actions.length}</Txt>
                </View>
                <Input value={part.solution} onChangeText={(t) => onSolution(part.id, t)} multiline placeholder="How will you solve this part?"
                  style={{ backgroundColor: T.bg, minHeight: 64, fontSize: 16, lineHeight: 22, textAlignVertical: 'top' }} accessibilityLabel={`Solution for ${part.name}`} />
              </Card>

              {part.actions.map((a) => {
                const overdue = !a.done && !!a.alert && new Date(a.alert) < now;
                const n = a.comments.length;
                const meta = a.done ? 'Closed' : [a.alert ? (overdue ? `Overdue · ${when(a.alert, now)}` : `Alert · ${when(a.alert, now)}`) : 'No alert', n ? `${n} comment${n === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ');
                return (
                  <Pressable key={a.id} onPress={() => onOpenAction(a.id)} accessibilityRole="button" accessibilityLabel={`Open ${a.text}`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 56 }}>
                    <Checkbox checked={a.done} onPress={() => onToggle(a.id)} label={`Mark ${a.text} ${a.done ? 'not done' : 'done'}`} />
                    <View style={{ flex: 1 }}>
                      <Txt v="body" c={a.done ? T.faint : T.text} style={{ textDecorationLine: a.done ? 'line-through' : 'none' }}>{a.text}</Txt>
                      <Txt v="meta" c={overdue ? T.alertSoft : T.muted} style={{ fontSize: 13, marginTop: 2 }}>{meta}</Txt>
                    </View>
                    <Icon name="chev" color={T.faint} s={18} />
                  </Pressable>
                );
              })}

              <InputBar placeholder={`Add an action to ${part.name}…`} icon="plus" onSubmit={(t) => onAddAction(part.id, t)} />
            </>
          ) : null}
        </View>
      </ScrollView>

      {canCloseProblem(p) ? (
        <View style={{ paddingHorizontal: space.screenX, paddingVertical: space.md, borderTopWidth: 1, borderTopColor: T.divider }}>
          <Button label="Every action is done · Close problem" onPress={onClose} h={56} style={{ borderRadius: radius.button }} />
        </View>
      ) : null}
    </View>
  );
}
