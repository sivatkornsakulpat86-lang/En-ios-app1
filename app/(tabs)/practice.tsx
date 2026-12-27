import { Crossword } from '../../src/components/Crossword';
import { Describe, SentenceBuilder } from '../../src/components/games';
import { BANK } from '../../src/data/words';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useLayoutEffect, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Card, Chips, Press, Row, Screen, T } from '../../src/components/ui';
import { markToday, streak } from '../../src/db/dictionary';
import { spring, useColors } from '../../src/theme/appleTokens';

const DECK = BANK;

export default function Practice() {
  const db = useSQLiteContext();
  const c = useColors();
  const [mode, setMode] = useState('Flashcards');
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [pick, setPick] = useState('');
  const [days, setDays] = useState(0);
  const x = useSharedValue(0);
  const card = DECK[i % DECK.length];
  const refresh = () => streak(db).then(setDays);
  useEffect(() => { refresh(); }, []);
  useLayoutEffect(() => { x.value = 0; }, [i]);

  const done = () => markToday(db).then(refresh);
  const next = () => { setI(n => n + 1); setFlipped(false); setPick(''); };
  const swiped = () => { done(); next(); };
  const pan = Gesture.Pan().activeOffsetX([-10, 10]).failOffsetY([-12, 12])
    .onStart(() => { cancelAnimation(x); })
    .onChange(e => { x.value += e.changeX; })
    .onEnd(e => {
      if (Math.abs(x.value + e.velocityX * 0.2) > 140) {
        x.value = withTiming(Math.sign(x.value || e.velocityX) * 600, { duration: 180 }, ok => { if (ok) scheduleOnRN(swiped); });
      } else x.value = withSpring(0, { ...spring, velocity: e.velocityX });
    });
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const options = [0, 1, 2, 3].map(k => DECK[(i + k * 3) % DECK.length].word).sort();

  return (
    <Screen title="Practice">
      <T tone="ink2">{days === 1 ? '1 day streak' : `${days} day streak`}</T>
      <Chips items={['Flashcards', 'Fill in the blank', 'Sentence builder', 'Describe', 'Crossword']} value={mode} onChange={m => { setMode(m); setPick(''); }} />
      {mode === 'Flashcards' ? <>
        <GestureDetector gesture={pan}>
          <Animated.View style={moving}>
            <Press onPress={() => setFlipped(f => !f)} style={{ backgroundColor: c.card, borderRadius: 20, minHeight: 260, padding: 24, alignItems: 'center', justifyContent: 'center' }}>
              <T v={flipped ? 'title' : 'large'} style={{ textAlign: 'center' }}>{flipped ? card.def : card.word}</T>
            </Press>
          </Animated.View>
        </GestureDetector>
        <T v="note" tone="ink2">Tap to flip. Swipe for the next card.</T>
        <Press onPress={swiped}><T tone="tint">Next card</T></Press>
      </> : mode === 'Fill in the blank' ? <View style={{ gap: 12 }}>
        <T v="title">{card.line}</T>
        <Card>{options.map(o => <Row key={o} title={o} detail={pick === o ? (o === card.word ? 'Correct' : 'Not quite, try again') : undefined} onSelect={w => { setPick(w); if (w === card.word) done(); }} />)}</Card>
        {pick === card.word && <Press onPress={next}><T tone="tint">Next sentence</T></Press>}
      </View> : mode === 'Sentence builder' ? <SentenceBuilder onWin={done} /> : mode === 'Describe' ? <Describe onWin={done} /> : <Crossword onWin={done} />}
    </Screen>
  );
}
