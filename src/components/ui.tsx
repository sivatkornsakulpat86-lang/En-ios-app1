import { memo, ReactNode } from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, TextProps, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spring, type, useColors } from '../theme/appleTokens';

type Tone = 'ink' | 'ink2' | 'ink3' | 'tint' | 'ok' | 'bad';
export function T({ v = 'body', tone = 'ink', style, ...p }: TextProps & { v?: keyof typeof type; tone?: Tone }) {
  const c = useColors();
  return <Text {...p} style={[type[v], { color: c[tone] }, style]} />;
}
export function Press({ onPress, children, style }: { onPress?: () => void; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useSharedValue(1);
  const still = useReducedMotion();
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      onPressIn={() => { if (!still) s.value = withSpring(0.97, spring); }}
      onPressOut={() => { s.value = withSpring(1, spring); }}>
      <Animated.View style={[style, a]}>{children}</Animated.View>
    </Pressable>
  );
}
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  return (
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: top + 12, paddingHorizontal: 16, paddingBottom: 130, width: '100%', maxWidth: 720, alignSelf: 'center', gap: 16 }}>
      <T v="large" accessibilityRole="header">{title}</T>
      {children}
    </ScrollView>
  );
}
export function Card({ children }: { children: ReactNode }) {
  const c = useColors();
  return <View style={{ backgroundColor: c.card, borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden' }}>{children}</View>;
}
export const Row = memo(function Row({ title, detail, id, onSelect }: { title: string; detail?: string; id?: string; onSelect?: (id: string) => void }) {
  const c = useColors();
  return (
    <Pressable disabled={!onSelect} onPress={() => onSelect?.(id ?? title)}
      style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: pressed ? c.fill : c.card, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line })}>
      <T>{title}</T>
      {detail ? <T v="note" tone="ink2">{detail}</T> : null}
    </Pressable>
  );
});
export function Chips({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  const c = useColors();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
      {items.map(i => (
        <Press key={i} onPress={() => onChange(i)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, backgroundColor: i === value ? c.fill : 'transparent' }}>
          <T tone={i === value ? 'tint' : 'ink2'}>{i}</T>
        </Press>
      ))}
    </ScrollView>
  );
}
export function Field({ style, ...p }: TextInputProps) {
  const c = useColors();
  return <TextInput placeholderTextColor={c.ink2} autoCapitalize="none" autoCorrect={false} {...p} style={[type.body, { lineHeight: undefined, color: c.ink, backgroundColor: c.fill, borderRadius: 10, padding: 12 }, style]} />;
}
export function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return <Press onPress={onPress} style={{ minHeight: 44, justifyContent: 'center' }}><T tone="tint">{label}</T></Press>;
}
