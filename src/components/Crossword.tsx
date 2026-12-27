import { memo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { BANK } from '../data/words';
import { useColors } from '../theme/appleTokens';
import { Card, Field, Row, T } from './ui';

type Slot = { word: string; clue: string; row: number; col: number; down: boolean; n: number };
function build() {
  const grid = new Map<string, string>();
  const slots: Slot[] = [];
  const at = (r: number, c: number) => grid.get(`${r},${c}`);
  const fits = (w: string, r: number, c: number, down: boolean) => {
    const dr = down ? 1 : 0, dc = down ? 0 : 1;
    if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return false;
    let crosses = 0;
    for (let i = 0; i < w.length; i++) {
      const y = r + dr * i, x = c + dc * i, have = at(y, x);
      if (have) { if (have !== w[i]) return false; crosses++; }
      else if (at(y + dc, x + dr) || at(y - dc, x - dr)) return false;
    }
    return !slots.length || (crosses > 0 && crosses < w.length);
  };
  for (const item of [...BANK].sort((a, b) => b.word.length - a.word.length)) {
    if (slots.length === 7) break;
    const word = item.word.toUpperCase();
    let spot = slots.length ? undefined : { row: 0, col: 0, down: false };
    for (const p of slots) for (let i = 0; i < p.word.length && !spot; i++) for (let j = 0; j < word.length && !spot; j++) {
      if (p.word[i] !== word[j]) continue;
      const down = !p.down;
      const row = down ? p.row - j : p.row + i, col = down ? p.col + i : p.col - j;
      if (fits(word, row, col, down)) spot = { row, col, down };
    }
    if (!spot) continue;
    for (let i = 0; i < word.length; i++) grid.set(`${spot.row + (spot.down ? i : 0)},${spot.col + (spot.down ? 0 : i)}`, word[i]);
    slots.push({ ...spot, word, clue: item.def, n: 0 });
  }
  const top = Math.min(...slots.map(s => s.row)), left = Math.min(...slots.map(s => s.col));
  slots.forEach(s => { s.row -= top; s.col -= left; });
  slots.sort((a, b) => a.row - b.row || a.col - b.col);
  let n = 0;
  slots.forEach((s, i) => { const prev = slots[i - 1]; s.n = prev && prev.row === s.row && prev.col === s.col ? n : ++n; });
  const cells = new Map<string, string>();
  slots.forEach(s => [...s.word].forEach((ch, i) => cells.set(`${s.row + (s.down ? i : 0)},${s.col + (s.down ? 0 : i)}`, ch)));
  return { slots, cells, rows: Math.max(...slots.map(s => s.row + (s.down ? s.word.length : 1))), cols: Math.max(...slots.map(s => s.col + (s.down ? 1 : s.word.length))) };
}
const PUZZLE = build();
const keys = (s: Slot) => [...s.word].map((_, i) => `${s.row + (s.down ? i : 0)},${s.col + (s.down ? 0 : i)}`);

const Cell = memo(function Cell({ size, value, n, active, x, y }: { size: number; value: string; n?: number; active: boolean; x: number; y: number }) {
  const c = useColors();
  return (
    <View style={{ position: 'absolute', left: x, top: y, width: size - 2, height: size - 2, borderRadius: 4, backgroundColor: active ? c.fill : c.card, alignItems: 'center', justifyContent: 'center' }}>
      {n ? <T v="note" tone="ink2" allowFontScaling={false} style={{ position: 'absolute', top: 0, left: 2, fontSize: 8, lineHeight: 10 }}>{n}</T> : null}
      <T allowFontScaling={false}>{value}</T>
    </View>
  );
});

export function Crossword({ onWin }: { onWin: () => void }) {
  const [sel, setSel] = useState(0);
  const [draft, setDraft] = useState('');
  const [filled, setFilled] = useState<Record<string, string>>({});
  const size = Math.floor(Math.min(36, (Math.min(useWindowDimensions().width, 720) - 32) / PUZZLE.cols));
  const active = keys(PUZZLE.slots[sel]);
  const solved = [...PUZZLE.cells].every(([k, ch]) => filled[k] === ch);
  const type = (t: string) => {
    const text = t.toUpperCase();
    const next = { ...filled };
    active.forEach((k, i) => { if (i < text.length) next[k] = text[i]; else if (i < draft.length) delete next[k]; });
    setDraft(text);
    setFilled(next);
    if (!solved && [...PUZZLE.cells].every(([k, ch]) => next[k] === ch)) onWin();
  };
  return (
    <View style={{ gap: 12 }}>
      <View style={{ width: size * PUZZLE.cols, height: size * PUZZLE.rows, alignSelf: 'center' }}>
        {[...PUZZLE.cells.keys()].map(k => {
          const [r, col] = k.split(',').map(Number);
          return <Cell key={k} size={size} x={col * size} y={r * size} value={filled[k] ?? ''} active={active.includes(k)} n={PUZZLE.slots.find(s => s.row === r && s.col === col)?.n} />;
        })}
      </View>
      <Field value={draft} onChangeText={type} maxLength={PUZZLE.slots[sel].word.length} autoCapitalize="characters" placeholder={`Answer, ${PUZZLE.slots[sel].word.length} letters`} />
      {solved && <T tone="ok">Solved</T>}
      <Card>{PUZZLE.slots.map((s, i) => <Row key={s.word} title={`${s.n} ${s.down ? 'down' : 'across'}${i === sel ? ', selected' : ''}`} detail={s.clue} id={String(i)} onSelect={v => { setSel(Number(v)); setDraft(''); }} />)}</Card>
    </View>
  );
}
