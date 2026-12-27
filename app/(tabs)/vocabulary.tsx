import { CustomLists } from '../../src/components/CustomLists';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Card, Chips, Row, Screen, T } from '../../src/components/ui';

const LEVELS: Record<string, string[]> = {'A1': ['house', 'water', 'friend', 'food', 'family', 'school'], 'A2': ['borrow', 'quiet', 'journey', 'weather', 'invite', 'repair'], 'B1': ['improve', 'advice', 'curious', 'afford', 'manage', 'prefer'], 'B2': ['reluctant', 'thorough', 'emerge', 'sustain', 'allocate', 'ambiguous'], 'C1': ['meticulous', 'undermine', 'pragmatic', 'candid', 'lucid', 'alleviate'], 'C2': ['ephemeral', 'obfuscate', 'perspicacious', 'equivocate', 'intransigent', 'sycophant']};
const TOPICS: Record<string, string[]> = {'Daily Life': ['errand', 'commute', 'chore', 'grocery', 'appointment', 'laundry'], 'Business': ['revenue', 'invoice', 'stakeholder', 'deadline', 'negotiate', 'forecast'], 'Academic': ['hypothesis', 'synthesis', 'empirical', 'citation', 'methodology', 'thesis'], 'Idioms': ['break the ice', 'piece of cake', 'under the weather', 'hit the books', 'once in a blue moon'], 'Phrasal Verbs': ['give up', 'look after', 'put off', 'run into', 'carry on'], 'Slang': ['chill', 'ghost', 'salty', 'flex', 'lowkey'], 'Books': ['protagonist', 'foreshadowing', 'anthology', 'memoir', 'narrator', 'prologue', 'antagonist', 'epilogue', 'motif', 'allegory', 'preface', 'climax']};
const DAILY = ['serendipity', 'candid', 'resilient', 'lucid', 'ephemeral', 'tenacious', 'wistful'];
const open = (word: string) => router.navigate({ pathname: '/', params: { word, at: String(Date.now()) } });

export default function Vocabulary() {
  const db = useSQLiteContext();
  const [saved, setSaved] = useState<string[]>([]);
  const [level, setLevel] = useState('A1');
  const [topic, setTopic] = useState('Daily Life');
  useFocusEffect(useCallback(() => { db.getAllAsync<{ word: string }>('SELECT word FROM saved ORDER BY word').then(r => setSaved(r.map(x => x.word))); }, [db]));
  const list = (words: string[]) => <Card>{words.map(w => <Row key={w} title={w} onSelect={open} />)}</Card>;
  return (
    <Screen title="Vocabulary">
      <T v="title">Daily word</T>
      {list([DAILY[Math.floor(Date.now() / 86400000) % DAILY.length]])}
      <T v="title">Saved</T>
      {saved.length ? list(saved) : <T tone="ink2">Save a word in Lookup and it appears here.</T>}
      <CustomLists onOpen={open} />
      <T v="title">By level</T>
      <Chips items={Object.keys(LEVELS)} value={level} onChange={setLevel} />
      {list(LEVELS[level])}
      <T v="title">Topics</T>
      <Chips items={Object.keys(TOPICS)} value={topic} onChange={setTopic} />
      {list(TOPICS[topic])}
    </Screen>
  );
}
