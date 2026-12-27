import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { BANK } from '../data/words';
import { useColors } from '../theme/appleTokens';
import { Action, Field, Press, T } from './ui';

type Props = { onWin: () => void };

export function SentenceBuilder({ onWin }: Props) {
  const c = useColors();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const card = BANK[i % BANK.length];
  const words = card.line.replace('___', card.word).split(' ');
  const order = useMemo(() => {
    const o = words.map((_, k) => k).sort(() => Math.random() - 0.5);
    return o.every((v, k) => v === k) ? o.reverse() : o;
  }, [i]);
  const full = picked.length === words.length;
  const right = full && picked.every((v, k) => words[v] === words[k]);
  const tile = (k: number, onPress: () => void) => (
    <Press key={k} onPress={onPress} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, backgroundColor: c.card }}><T>{words[k]}</T></Press>
  );
  const wrap = { flexDirection: 'row', flexWrap: 'wrap', gap: 8, minHeight: 52 } as const;
  return (
    <View style={{ gap: 16 }}>
      <T tone="ink2">Tap the words in order. Tap one again to remove it.</T>
      <View style={wrap}>{picked.map(k => tile(k, () => setPicked(p => p.filter(v => v !== k))))}</View>
      <View style={wrap}>{order.filter(k => !picked.includes(k)).map(k => tile(k, () => {
        const next = [...picked, k];
        setPicked(next);
        if (next.length === words.length && next.every((v, n) => words[v] === words[n])) onWin();
      }))}</View>
      {full && <T tone={right ? 'ok' : 'bad'}>{right ? 'Correct' : 'Not yet. Move some words.'}</T>}
      <Action label="Next sentence" onPress={() => { setI(i + 1); setPicked([]); }} />
    </View>
  );
}

export function Describe({ onWin }: Props) {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const card = BANK[i % BANK.length];
  const used = [card.word, ...card.avoid].filter(w => new RegExp(`\\b${w}(s|d|ed|ing)?\\b`, 'i').test(text));
  const ready = !used.length && text.trim().split(/\s+/).length >= 4;
  return (
    <View style={{ gap: 12 }}>
      <T v="large">{card.word}</T>
      <T tone="ink2">Describe it without saying: {[card.word, ...card.avoid].join(', ')}</T>
      <Field value={text} onChangeText={t => { setText(t); setDone(false); }} multiline placeholder="Write at least four words" />
      {used.length > 0 && <T tone="bad">Remove: {used.join(', ')}</T>}
      {ready && !done && <Action label="Check my description" onPress={() => { setDone(true); onWin(); }} />}
      {done && <T tone="ok">No banned words. Compare with: {card.def}</T>}
      <Action label="Next word" onPress={() => { setI(i + 1); setText(''); setDone(false); }} />
    </View>
  );
}
