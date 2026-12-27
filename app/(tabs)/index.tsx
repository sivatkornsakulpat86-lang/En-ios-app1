import { useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { FlatList, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Chips, Press, Row, T } from '../../src/components/ui';
import { Entry, lookup, suggest } from '../../src/db/dictionary';
import { type, useColors } from '../../src/theme/appleTokens';

const SECTIONS = ['Meaning', 'Synonyms', 'Forms', 'Rhymes', 'Examples', 'Translations'];

export default function Lookup() {
  const db = useSQLiteContext();
  const c = useColors();
  const { top } = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= 768;
  const params = useLocalSearchParams<{ word?: string; at?: string }>();
  const [q, setQ] = useState('');
  const [list, setList] = useState<string[]>([]);
  const [word, setWord] = useState('');
  const [entry, setEntry] = useState<Entry>();
  const [sec, setSec] = useState(SECTIONS[0]);
  const [saved, setSaved] = useState(false);

  useEffect(() => { if (params.word) setWord(params.word); }, [params.word, params.at]);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => suggest(db, q).then(r => { if (live) setList(r); }), 150);
    return () => { live = false; clearTimeout(t); };
  }, [q]);
  useEffect(() => {
    let live = true;
    setEntry(undefined);
    if (word) {
      lookup(db, word).then(e => { if (live) setEntry(e); });
      db.getFirstAsync('SELECT 1 FROM saved WHERE word=?', word).then(r => { if (live) setSaved(!!r); });
    }
    return () => { live = false; };
  }, [word]);

  const toggle = async () => {
    await db.runAsync(saved ? 'DELETE FROM saved WHERE word=?' : 'INSERT OR IGNORE INTO saved VALUES(?)', word);
    setSaved(!saved);
  };
  const rows: Record<string, string[]> = entry ? {
    Meaning: entry.meanings,
    Synonyms: [...entry.synonyms, ...entry.antonyms.map(a => `${a} (opposite)`)],
    Forms: entry.forms, Rhymes: entry.rhymes, Examples: entry.examples, Translations: entry.translations,
  } : {};

  const results = (
    <View style={{ flex: 1, gap: 12 }}>
      <T v="large">Lookup</T>
      <TextInput value={q} onChangeText={setQ} placeholder="Search any word" placeholderTextColor={c.ink2}
        autoCapitalize="none" autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing"
        onSubmitEditing={() => setWord(q.trim().toLowerCase())}
        style={[type.body, { lineHeight: undefined, color: c.ink, backgroundColor: c.fill, borderRadius: 10, padding: 12 }]} />
      <FlatList data={list} keyExtractor={w => w} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 130 }}
        renderItem={({ item }) => <Row title={item} onSelect={setWord} />} />
    </View>
  );
  const detail = (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16, paddingBottom: 130 }}>
      {!wide && <Press onPress={() => setWord('')}><T tone="tint">‹ Search</T></Press>}
      {!word ? <T tone="ink2">Choose a word to see its meaning.</T> : <>
        <T v="large" selectable>{word}</T>
        <View style={{ flexDirection: 'row', gap: 24 }}>
          <Press onPress={() => { Speech.stop(); Speech.speak(word, { language: 'en-US' }); }}><T tone="tint">Listen</T></Press>
          <Press onPress={toggle}><T tone="tint">{saved ? 'Remove from saved' : 'Save word'}</T></Press>
        </View>
        {entry?.ipa ? <T tone="ink2">{entry.ipa}</T> : null}
        <Chips items={SECTIONS} value={sec} onChange={setSec} />
        {!entry ? <T tone="ink2">Looking up…</T> : rows[sec].length ?
          <Card>{rows[sec].map(r => <Row key={r} title={r} />)}</Card> :
          <T tone="ink2">Nothing found here. Try another spelling or check your connection.</T>}
      </>}
    </ScrollView>
  );
  return (
    <View style={{ flex: 1, flexDirection: 'row', gap: 24, backgroundColor: c.bg, paddingTop: top + 12, paddingHorizontal: 16 }}>
      {wide ? <><View style={{ width: 320 }}>{results}</View>{detail}</> : word ? detail : results}
    </View>
  );
}
