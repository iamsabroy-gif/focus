// Spinning pseudo-3D graph: graph3d.ts projects the nodes, one Svg draws them, and transparent
// Pressables on top keep every node tappable. Drag spins it (PanResponder, no extra libraries).
import React, { useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, View } from 'react-native';
import Svg, { Circle, Defs, Line, Path, RadialGradient, Stop } from 'react-native-svg';
import { layoutHome, layoutProblemGraph, project } from '../graph3d';
import { stats, type Problem } from '../model';
import { T, size } from '../theme';
import { Txt } from './kit';

type Props =
  | { mode: 'home'; problems: Problem[]; onPressProblem: (id: string) => void }
  | { mode: 'problem'; problem: Problem; selectedPartId?: string; onPressPart: (id: string) => void; onPressAction: (id: string) => void }
  | { mode: 'solved'; problem: Problem };

type Node = { key: string; x: number; y: number; r: number; opacity: number; color: string; highlight: string; label?: string; ring?: boolean; glow?: string; onPress?: () => void; a11y?: string };

const MAX_ACTIONS = 6; // keep the graph under ~40 nodes; the part label shows "+N" for the rest
const short = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export function Graph3D(props: Props) {
  const height = props.mode === 'home' ? size.homeGraphHeight : props.mode === 'solved' ? 330 : size.graphHeight;
  const speed = props.mode === 'solved' ? 0.03 : 0.008; // rad per 50 ms
  const [w, setW] = useState(0);
  const [rot, setRot] = useState(0.6);
  const dragging = useRef(false);
  const lastDx = useRef(0);

  useEffect(() => {
    const t = setInterval(() => { if (!dragging.current) setRot((r) => r + speed); }, 50);
    return () => clearInterval(t);
  }, [speed]);

  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderGrant: () => { dragging.current = true; lastDx.current = 0; },
    onPanResponderMove: (_, g) => { const d = g.dx - lastDx.current; lastDx.current = g.dx; setRot((r) => r + d * 0.012); },
    onPanResponderRelease: () => { dragging.current = false; },
    onPanResponderTerminate: () => { dragging.current = false; },
    onPanResponderTerminationRequest: () => false,
  })).current;

  const nodes: Node[] = [];
  const lines: { x1: number; y1: number; x2: number; y2: number; w: number; color: string; opacity: number }[] = [];
  let ring = '';

  if (w > 0 && props.mode === 'home') {
    const cx = w / 2, cy = 100;
    // dashed orbit at the same radius layoutHome uses
    ring = Array.from({ length: 64 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2, q = project(Math.cos(a) * 140, 0, Math.sin(a) * 140, rot, cx, cy);
      return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    }).join(' ') + 'Z';
    for (const o of layoutHome(props.problems, rot, { cx, cy }, (p) => { const s = stats(p); return s.total - s.done; })) {
      const color = T.probs[o.problem.colorIndex % T.probs.length];
      nodes.push({ key: o.problem.id, x: o.x, y: o.y, r: o.r, opacity: o.opacity, color, highlight: '#FFFFFF', glow: color, label: short(o.problem.title, 18), onPress: () => props.onPressProblem(o.problem.id), a11y: `Open ${o.problem.title}` });
    }
  } else if (w > 0 && props.mode !== 'home') {
    const p = props.problem;
    const trimmed: Problem = { ...p, parts: p.parts.map((pt) => ({ ...pt, name: pt.actions.length > MAX_ACTIONS ? `${pt.name} +${pt.actions.length - MAX_ACTIONS}` : pt.name, actions: pt.actions.slice(0, MAX_ACTIONS) })) };
    const solved = props.mode === 'solved';
    const g = layoutProblemGraph(trimmed, rot, { cx: w / 2, cy: solved ? 165 : height / 2 }, T, solved ? undefined : props.selectedPartId);
    for (const l of g.lines) lines.push({ x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, w: l.width, color: solved ? T.accent : l.color, opacity: l.opacity });
    for (const n of g.nodes) {
      const base = { key: n.kind + n.id, x: n.x, y: n.y, r: n.r, opacity: n.opacity, color: solved ? T.accent : n.color, highlight: n.highlight, ring: n.selected };
      if (solved) { nodes.push({ ...base, glow: T.accentGlow }); continue; }
      if (n.kind === 'problem') nodes.push({ ...base, glow: n.color });
      else if (n.kind === 'part') nodes.push({ ...base, label: n.label, onPress: () => props.onPressPart(n.id), a11y: `Select part ${n.label}` });
      else nodes.push({ ...base, onPress: () => props.onPressAction(n.id), a11y: `Open action ${n.label}` });
    }
  }

  const grads = new Map<string, Node>();
  for (const n of nodes) grads.set(gid(n), n);

  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} {...pan.panHandlers}>
      {w > 0 && (
        <Svg width={w} height={height} style={{ position: 'absolute' }}>
          <Defs>
            {[...grads].map(([id, n]) => (
              <RadialGradient key={id} id={id} cx="34%" cy="30%" fx="34%" fy="30%" r="80%">
                <Stop offset="0" stopColor={n.highlight} stopOpacity={0.95} />
                <Stop offset="0.42" stopColor={n.color} />
                <Stop offset="1" stopColor={T.orbDark} />
              </RadialGradient>
            ))}
            {[...new Set(nodes.map((n) => n.glow).filter(Boolean))].map((c) => (
              <RadialGradient key={c} id={hid(c!)} cx="50%" cy="50%" r="50%">
                <Stop offset="0.45" stopColor={c} stopOpacity={props.mode === 'solved' ? 0.5 : 0.22} />
                <Stop offset="1" stopColor={c} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          {ring ? <Path d={ring} stroke={T.dashed} strokeWidth={1.2} strokeDasharray="5 6" fill="none" /> : null}
          {lines.map((l, i) => <Line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.color} strokeWidth={l.w} strokeOpacity={l.opacity * 0.9} />)}
          {nodes.map((n) => (
            <React.Fragment key={n.key}>
              {n.glow ? <Circle cx={n.x} cy={n.y} r={n.r * 2} fill={`url(#${hid(n.glow)})`} opacity={n.opacity} /> : null}
              {n.ring ? <Circle cx={n.x} cy={n.y} r={n.r + 7} fill={T.border} opacity={0.7} /> : null}
              <Circle cx={n.x} cy={n.y} r={n.r} fill={`url(#${gid(n)})`} opacity={n.opacity} />
              {n.ring ? <Circle cx={n.x} cy={n.y} r={n.r + 1} stroke={T.ring} strokeWidth={2} fill="none" /> : null}
            </React.Fragment>
          ))}
        </Svg>
      )}
      {nodes.map((n) => n.label ? (
        <Txt key={'l' + n.key} v="micro" c={T.label} numberOfLines={1} pointerEvents="none"
          style={{ position: 'absolute', left: n.x - 80, top: n.y + n.r + 3, width: 160, textAlign: 'center', fontSize: 12, opacity: n.opacity }}>{n.label}</Txt>
      ) : null)}
      {nodes.map((n) => {
        if (!n.onPress) return null;
        const hit = Math.max(n.r, size.touch / 2);
        return <Pressable key={'p' + n.key} onPress={n.onPress} accessibilityRole="button" accessibilityLabel={n.a11y}
          style={{ position: 'absolute', left: n.x - hit, top: n.y - hit, width: hit * 2, height: hit * 2, borderRadius: hit }} />;
      })}
    </View>
  );
}

const hid = (c: string) => 'h' + c.replace(/[^a-zA-Z0-9]/g, '');
const gid = (n: Node) => 'g' + (n.color + n.highlight).replace(/[^a-zA-Z0-9]/g, '');
