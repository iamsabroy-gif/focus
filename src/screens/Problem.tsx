import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { canCloseProblem, isPartDone, stats, type Problem as P } from '../model';
import { T, radius, space } from '../theme';
import { Graph3D } from '../ui/Graph3D';
import { Button, Card, Checkbox, Chip, confirmDelete, Header, Icon, IconButton, Input, InputBar, Txt, when } from '../ui/kit';

export function Problem({ problem: p, partFormOpen, onBack, onAddPart, onSolution, onAddAction, onToggle, onOpenAction, onClose, onRename, onDelete, onRenamePart, onDeletePart }: {
  problem: P; partFormOpen?: boolean; onBack: () => void;
  onAddPart: (name: string) => string; onSolution: (partId: string, text: string) => void;
  onAddAction: (partId: string, text: string) => void; onToggle: (aid: string) => void; onOpenAction: (aid: string) => void; onClose: () => void;
  onRename: (title: string) => void; onDelete: () => void; onRenamePart: (partId: string, name: string) => void; onDeletePart: (partId: string) => void;
}) {
  const [sel, setSel] = useState<string | undefined>(p.parts[0]?.id);
  const [formOpen, setFormOpen] = useState(!!partFormOpen || p.parts.length === 0);
  const part = p.parts.find((pt) => pt.id === sel) ?? p.parts[0];
  const [editing, setEditing] = useState(false);         // problem name / delete card
  const [title, setTitle] = useState(p.title);
  const [partEdit, setPartEdit] = useState(false);       // name / delete for the selected part
  const [partName, setPartName] = useState('');
  const pickPart = (id: string) => { setSel(id); setFormOpen(false); setPartEdit(false); };
  const saveTitle = () => { onRename(title); setTitle(title.trim() || p.title); setEditing(false); };
  const savePart = () => { if (part) onRenamePart(part.id, partName); setPartEdit(false); };
  const n = (k: number, w: string) => `${k} ${w}${k === 1 ? '' : 's'}`;
  const askDeleteProblem = () => confirmDelete(`Delete "${p.title}"?`, `Its ${n(p.parts.length, 'part')} and ${n(stats(p).total, 'action')} will be deleted too, with their reminders. This can't be undone.`, onDelete);
  const askDeletePart = () => {
    if (!part) return;
    const rest = p.parts.filter((pt) => pt.id !== part.id);
    confirmDelete(`Delete part "${part.name}"?`, `Its solution and ${n(part.actions.length, 'action')} will be deleted too, with their reminders. This can't be undone.`, () => {
      onDeletePart(part.id); setPartEdit(false);
      if (rest.length) setSel(rest[0].id); else setFormOpen(true);
    });
  };
  const s = stats(p);
  const now = new Date();

  return (
    <View style={{ flex: 1 }}>
      <Header onBack={onBack} title={p.title} sub={`${p.parts.length} part${p.parts.length === 1 ? '' : 's'} · ${s.done} of ${s.total} actions done`}
        right={<IconButton icon="pencil" a11y={editing ? 'Stop editing problem' : 'Rename or delete problem'} color={editing ? T.accent : T.text}
          onPress={() => { setTitle(p.title); setEditing(!editing); }} />} />
      {editing ? (
        <View style={{ paddingHorizontal: space.screenX, paddingBottom: space.md }}>
          <Card>
            <Txt v="overline" c={T.muted} style={{ marginBottom: space.md }}>Problem name</Txt>
            <Input value={title} onChangeText={setTitle} onSubmitEditing={saveTitle} returnKeyType="done" autoFocus accessibilityLabel="Problem name" style={{ backgroundColor: T.bg }} />
            <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.md }}>
              <Button label="Delete problem" kind="outline" ink={T.alertSoft} onPress={askDeleteProblem} h={48} style={{ flex: 1 }} />
              <Button label="Save" onPress={saveTitle} h={48} style={{ flex: 1 }} />
            </View>
          </Card>
        </View>
      ) : null}
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingHorizontal: space.screenX }}>
          <Graph3D mode="problem" problem={p} selectedPartId={part?.id} onPressPart={pickPart} onPressAction={onOpenAction} />
          <Txt v="meta" c={T.faint} style={{ textAlign: 'center', marginBottom: space.md }}>Drag to spin · tap a part or an action</Txt>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingHorizontal: space.screenX }} keyboardShouldPersistTaps="handled">
          {p.parts.map((pt) => (
            <Chip key={pt.id} label={pt.name} active={!formOpen && pt.id === part?.id} dot={isPartDone(pt) ? T.accent : T.part}
              onPress={() => pickPart(pt.id)} a11y={`Part ${pt.name}${isPartDone(pt) ? ', done' : ''}`} />
          ))}
          <Chip label="+ Part" dashed active={formOpen} activeBg={T.surface} activeInk={T.accent} onPress={() => { setFormOpen(true); setPartEdit(false); }} a11y="Add a part" />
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
                {partEdit ? (
                  <View style={{ marginBottom: space.lg }}>
                    <Txt v="overline" c={T.part} style={{ marginBottom: space.md }}>Part name</Txt>
                    <Input value={partName} onChangeText={setPartName} onSubmitEditing={savePart} returnKeyType="done" autoFocus accessibilityLabel="Part name" style={{ backgroundColor: T.bg }} />
                    <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.md }}>
                      <Button label="Delete part" kind="outline" ink={T.alertSoft} onPress={askDeletePart} h={48} style={{ flex: 1 }} />
                      <Button label="Save" onPress={savePart} h={48} style={{ flex: 1 }} />
                    </View>
                  </View>
                ) : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.md }}>
                  <Txt v="overline" c={T.part} style={{ flex: 1 }} numberOfLines={1}>Solution for {part.name}</Txt>
                  <Txt v="meta" c={T.muted} style={{ fontSize: 13 }}>{part.actions.filter((a) => a.done).length}/{part.actions.length}</Txt>
                  <Pressable onPress={() => { setPartName(part.name); setPartEdit(!partEdit); }} hitSlop={12} accessibilityRole="button"
                    accessibilityLabel={partEdit ? `Stop editing part ${part.name}` : `Rename or delete part ${part.name}`} style={{ padding: 4 }}>
                    <Icon name="pencil" s={16} color={partEdit ? T.accent : T.muted} />
                  </Pressable>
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
