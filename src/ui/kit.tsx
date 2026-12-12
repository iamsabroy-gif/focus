// Small shared building blocks for every screen, styled from theme.ts tokens.
import React from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleProp, Text, TextInput, TextInputProps, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { T, type as ty, radius, size, space } from '../theme';

const F = ty.family;
const V = {
  screenTitle: { fontFamily: F.bold, fontSize: 26, letterSpacing: -0.6 },
  title: { fontFamily: F.bold, fontSize: 22, letterSpacing: -0.4 },
  problemTitle: { fontFamily: F.bold, fontSize: 18, letterSpacing: -0.3 },
  body: { fontFamily: F.semibold, fontSize: 15 },
  bodySmall: { fontFamily: F.semibold, fontSize: 14 },
  text: { fontFamily: F.regular, fontSize: 15, lineHeight: 21 },
  meta: { fontFamily: F.regular, fontSize: 12 },
  micro: { fontFamily: F.semibold, fontSize: 11 },
  overline: { fontFamily: F.bold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

export function Txt({ v = 'body', c = T.text, style, ...rest }: TextProps & { v?: keyof typeof V; c?: string }) {
  return <Text {...rest} style={[V[v], { color: c }, style]} />;
}

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }} edges={['top', 'bottom']}>
      {/* 'padding' on Android too: the app draws edge-to-edge there, so the window no longer
          resizes for the keyboard and the input bar would sit underneath it. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {children}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const paths = {
  back: 'M15 6l-6 6 6 6',
  chev: 'M9 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  up: 'M12 19V5M6 11l6-6 6 6',
  check: 'M5 12.5l4.5 4.5L19 7',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
};
export function Icon({ name, color = T.text, s = 20 }: { name: keyof typeof paths; color?: string; s?: number }) {
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Path d={paths[name]} stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Header({ onBack, title, sub, right, titleV = 'problemTitle', titleC = T.text }: { onBack: () => void; title: string; sub?: string; right?: React.ReactNode; titleV?: keyof typeof V; titleC?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.screenX, paddingTop: space.md, paddingBottom: space.md }}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back"
        style={{ width: size.touch, height: size.touch, borderRadius: 14, backgroundColor: T.surface, borderWidth: 1, borderColor: T.border, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="back" />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Txt v={titleV} c={titleC} numberOfLines={1}>{title}</Txt>
        {sub ? <Txt v="meta" c={T.muted} style={{ fontSize: 13, marginTop: 2 }} numberOfLines={1}>{sub}</Txt> : null}
      </View>
      {right}
    </View>
  );
}

/** Square header-style button holding one icon. */
export function IconButton({ icon, onPress, a11y, color = T.text }: { icon: keyof typeof paths; onPress: () => void; a11y: string; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
      style={{ width: size.touch, height: size.touch, borderRadius: 14, backgroundColor: T.surface, borderWidth: 1, borderColor: T.border, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} color={color} s={18} />
    </Pressable>
  );
}

/** Asks before something destructive; runs onYes only if confirmed. */
export function confirmDelete(title: string, message: string, onYes: () => void) {
  if (Platform.OS === 'web') { if (globalThis.confirm?.(`${title}\n\n${message}`)) onYes(); return; }
  Alert.alert(title, message, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: onYes }]);
}

export function Card({ children, style, dashed }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; dashed?: boolean }) {
  return (
    <View style={[{ backgroundColor: dashed ? 'transparent' : T.surface, borderRadius: radius.card, borderWidth: 1, borderColor: dashed ? T.dashed : T.border, borderStyle: dashed ? 'dashed' : 'solid', padding: 15 }, style]}>
      {children}
    </View>
  );
}

type BtnKind = 'accent' | 'outline' | 'alert';
export function Button({ label, onPress, kind = 'accent', h = size.button, style, icon, a11y, ink: inkOverride }: { label?: string; onPress: () => void; kind?: BtnKind; h?: number; style?: StyleProp<ViewStyle>; icon?: keyof typeof paths; a11y?: string; ink?: string }) {
  const bg = kind === 'accent' ? T.accent : kind === 'alert' ? T.alert : 'transparent';
  const ink = inkOverride ?? (kind === 'accent' ? T.accentInk : kind === 'alert' ? T.alertInk : T.text);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y ?? label}
      style={({ pressed }) => [{ height: h, minWidth: h, borderRadius: radius.button, backgroundColor: pressed && kind === 'accent' ? T.accentHover : bg, borderWidth: kind === 'outline' ? 1 : 0, borderColor: T.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: label ? space.lg : 0 }, style]}>
      {icon ? <Icon name={icon} color={ink} /> : <Txt v="body" c={ink} numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: ty.family.bold, fontSize: h >= 54 ? 16 : 15 }}>{label}</Txt>}
    </Pressable>
  );
}

export function Chip({ label, onPress, active, activeBg = T.text, activeInk = T.bg, dot, dashed, a11y }: { label: string; onPress: () => void; active?: boolean; activeBg?: string; activeInk?: string; dot?: string; dashed?: boolean; a11y?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }} accessibilityLabel={a11y ?? label}
      style={{ minHeight: size.touch, paddingHorizontal: space.lg, borderRadius: radius.chip, backgroundColor: active ? activeBg : dashed ? 'transparent' : T.surface, borderWidth: 1, borderColor: active ? activeBg : dashed ? T.dashed : T.border, borderStyle: dashed ? 'dashed' : 'solid', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm }}>
      {dot ? <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: dot }} /> : null}
      <Txt v="body" c={active ? activeInk : dashed ? T.accent : T.chipInk}>{label}</Txt>
    </Pressable>
  );
}

export function Checkbox({ checked, onPress, label }: { checked: boolean; onPress: () => void; label: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked }} accessibilityLabel={label} hitSlop={10}
      style={{ width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size.checkbox, height: size.checkbox, borderRadius: 7, borderWidth: checked ? 0 : 2, borderColor: T.nodeOpen, backgroundColor: checked ? T.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {checked ? <Icon name="check" color={T.accentInk} s={16} /> : null}
      </View>
    </Pressable>
  );
}

export function Input({ style, ...rest }: TextInputProps) {
  return (
    <TextInput placeholderTextColor={T.faint} selectionColor={T.accent} {...rest}
      style={[{ minHeight: 48, borderRadius: radius.input, backgroundColor: T.surface, borderWidth: 1, borderColor: T.border, paddingHorizontal: space.lg, paddingVertical: 12, color: T.text, fontFamily: ty.family.regular, fontSize: 15 }, style]} />
  );
}

/** One-line input plus an action button; submits trimmed text and clears itself. */
export function InputBar({ placeholder, onSubmit, label, icon, autoFocus }: { placeholder: string; onSubmit: (text: string) => void; label?: string; icon?: 'plus' | 'up'; autoFocus?: boolean }) {
  const [text, setText] = React.useState('');
  const go = () => { const t = text.trim(); if (t) { onSubmit(t); setText(''); } };
  return (
    <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
      <Input value={text} onChangeText={setText} placeholder={placeholder} onSubmitEditing={go} returnKeyType="done" style={{ flex: 1 }} autoFocus={autoFocus} />
      <Button label={label} icon={label ? undefined : icon} onPress={go} a11y={label ?? placeholder.replace('…', '')} h={48} />
    </View>
  );
}

export { when } from './when';
