import { BlurView } from 'expo-blur';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spring, useColors } from '../theme/appleTokens';
import { T } from './ui';

const TABS = {
  index: ['Lookup', 'magnifyingglass'], grammar: ['Grammar', 'textformat'],
  vocabulary: ['Vocabulary', 'books.vertical'], practice: ['Practice', 'rectangle.on.rectangle'],
} as const;
type Props = { state: { index: number; routes: { key: string; name: string }[] }; navigation: any };

export function GlassTabBar({ state, navigation }: Props) {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const item = width / state.routes.length;
  const x = useSharedValue(0);
  useEffect(() => { const to = state.index * item; x.value = still ? to : withSpring(to, spring); }, [state.index, item, still]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(bottom, 12), alignItems: 'center' }}>
      <BlurView intensity={80} tint="systemChromeMaterial" style={{ width: '100%', maxWidth: 460, borderRadius: 32, overflow: 'hidden', padding: 6 }}>
        <View style={{ flexDirection: 'row' }} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
          <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, width: item, borderRadius: 26, backgroundColor: c.fill }, pill]} />
          {state.routes.map((r, i) => {
            const [label, icon] = TABS[r.name as keyof typeof TABS];
            const on = i === state.index;
            return (
              <Pressable key={r.key} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}
                onPress={() => { const e = navigation.emit({ type: 'tabPress', target: r.key, canPreventDefault: true }); if (!on && !e.defaultPrevented) navigation.navigate(r.name); }}>
                <View style={{ width: 40, height: 28, borderRadius: 14, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' }}>
                  <SymbolView name={icon} size={19} weight="regular" tintColor={on ? c.tint : c.ink2} />
                </View>
                <T v="note" tone={on ? 'tint' : 'ink2'} maxFontSizeMultiplier={1.2} style={{ fontSize: 11 }}>{label}</T>
              </Pressable>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}
