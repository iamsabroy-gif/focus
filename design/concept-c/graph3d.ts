// Focus · Concept C 3D solution graph: layout + projection, framework-free.
// The prototype draws the "3D" with plain 2D elements: each node is projected from 3D to screen
// with perspective, sorted by depth, and sized/faded by distance. No WebGL needed, so it runs in
// React Native with absolutely positioned Views (or react-native-svg) and Reanimated for the spin.
//
// Usage (React Native sketch):
//   const rot = useSharedValue(0)  // auto-rotate: rot += 0.008 every 50 ms (0.03 on the Solved screen)
//   PanGesture: onChange(e => rot.value += e.changeX * 0.012)
//   const g = layoutProblemGraph(problem, rot.value, { cx: width / 2, cy: 110 }, theme, selectedPartId)
//   g.nodes.map(n => <Pressable style={{ position:'absolute', left:n.x-n.r, top:n.y-n.r, width:2*n.r, height:2*n.r,
//                                        borderRadius:n.r, opacity:n.opacity, zIndex:n.z }} onPress={...}/>)
//   g.lines.map(l => <View style={{ position:'absolute', left:l.x1, top:l.y1, width:l.length, height:l.width,
//                                    transform:[{ rotate: l.angleDeg + 'deg' }], transformOrigin:'left center' }}/>)
//   Orbs: a radial gradient (light at 34% 30%) -> colour -> theme.orbDark; in RN use react-native-svg RadialGradient.

import type { Problem } from './model';
import { isPartDone } from './model';
import type { Theme } from './theme';

export interface Projected { x: number; y: number; scale: number; z: number }

/** Perspective projection: rotate around Y by `rot`, tilt toward the viewer by `tilt`, focal length `f`. */
export function project(x: number, y: number, z: number, rot: number, cx: number, cy: number, tilt = 0.32, f = 420): Projected {
  const x1 = x * Math.cos(rot) + z * Math.sin(rot);
  const z1 = -x * Math.sin(rot) + z * Math.cos(rot);
  const y2 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
  const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
  const scale = f / (f - z2);
  return { x: cx + x1 * scale, y: cy + y2 * scale, scale, z: z2 };
}

export type NodeKind = 'problem' | 'part' | 'action';
export interface GraphNode {
  kind: NodeKind; id: string; label: string;
  x: number; y: number; r: number; z: number; opacity: number;
  color: string; highlight: string; selected: boolean;
}
export interface GraphLine { x1: number; y1: number; x2: number; y2: number; length: number; angleDeg: number; width: number; color: string; opacity: number }

/**
 * Problem in the centre, parts on a horizontal ring of radius R, each part's actions in a short
 * vertical column 1.55×R out from the centre. Base sizes (before perspective): problem 40, part 28, action 14 (diameters).
 * Colours: part = theme.partOrb (theme.accent when every action is done); action = accent if done,
 * alert if it has a reminder, nodeOpen otherwise.
 */
export function layoutProblemGraph(p: Problem, rot: number, at: { cx: number; cy: number; R?: number }, theme: Theme, selectedPartId?: string) {
  const R = at.R ?? 92;
  const nodes: GraphNode[] = [];
  const lines: GraphLine[] = [];
  const line = (a: Projected, b: Projected, width: number, color: string, opacity: number) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, length: Math.hypot(dx, dy), angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI, width, color, opacity });
  };
  const c0 = project(0, 0, 0, rot, at.cx, at.cy);
  const pColor = theme.probs[p.colorIndex % theme.probs.length];
  nodes.push({ kind: 'problem', id: p.id, label: p.title, x: c0.x, y: c0.y, r: 20 * c0.scale, z: c0.z, opacity: 1, color: pColor, highlight: '#FFFFFF', selected: false });

  p.parts.forEach((pt, i) => {
    const a = (i / Math.max(p.parts.length, 1)) * Math.PI * 2;
    const px = Math.cos(a) * R, pz = Math.sin(a) * R;
    const pp = project(px, 0, pz, rot, at.cx, at.cy);
    const done = isPartDone(pt);
    const depth = 0.45 + (0.55 * (pp.z + R)) / (2 * R); // far = faded
    const selected = pt.id === selectedPartId;
    line(c0, pp, selected ? 2.5 : 1.5, done ? theme.accent : theme.part, depth);
    nodes.push({ kind: 'part', id: pt.id, label: pt.name, x: pp.x, y: pp.y, r: 14 * pp.scale, z: pp.z, opacity: depth, color: done ? theme.accent : theme.partOrb, highlight: theme.partLight, selected });
    const m = pt.actions.length;
    pt.actions.forEach((ac, j) => {
      const off = (j - (m - 1) / 2) * 18 - 6;
      const ap = project(px * 1.55, off, pz * 1.55, rot, at.cx, at.cy);
      line(pp, ap, 1, ac.done ? theme.accent : theme.lineOpen, depth);
      nodes.push({ kind: 'action', id: ac.id, label: ac.text, x: ap.x, y: ap.y, r: 7 * ap.scale, z: ap.z, opacity: depth,
        color: ac.done ? theme.accent : ac.alert ? theme.alert : theme.nodeOpen, highlight: '#FFFFFF', selected: false });
    });
  });
  nodes.sort((a, b) => a.z - b.z); // draw far nodes first
  return { nodes, lines };
}

/** Home screen: open problems as orbs on a ring of radius 140; orb diameter = 34 + 6 × actions left. */
export function layoutHome(problems: Problem[], rot: number, at: { cx: number; cy: number }, remaining: (p: Problem) => number) {
  const open = problems.filter((p) => !p.closed);
  return open.map((p, i) => {
    const a = (i / Math.max(open.length, 1)) * Math.PI * 2;
    const pr = project(Math.cos(a) * 140, 0, Math.sin(a) * 140, rot, at.cx, at.cy);
    return { problem: p, x: pr.x, y: pr.y, r: ((34 + remaining(p) * 6) * pr.scale) / 2, z: pr.z, opacity: 0.55 + (0.45 * (pr.z + 140)) / 280 };
  }).sort((a, b) => a.z - b.z);
}
