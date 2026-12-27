import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Action, Card, Chips, Field, Row, T } from './ui';

export function CustomLists({ onOpen }: { onOpen: (word: string) => void }) {
  const db = useSQLiteContext();
  const [lists, setLists] = useState<string[]>([]);
  const [list, setList] = useState('');
  const [words, setWords] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [word, setWord] = useState('');
  const [editing, setEditing] = useState(false);
  const load = useCallback(async () => {
    const all = (await db.getAllAsync<{ name: string }>('SELECT name FROM lists ORDER BY name')).map(r => r.name);
    const cur = all.includes(list) ? list : all[0] ?? '';
    setLists(all);
    setList(cur);
    setWords((await db.getAllAsync<{ word: string }>('SELECT word FROM list_words WHERE list=? ORDER BY word', cur)).map(r => r.word));
  }, [db, list]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addList = async () => {
    const n = name.trim();
    if (!n) return;
    await db.runAsync('INSERT OR IGNORE INTO lists VALUES(?)', n);
    setName('');
    setList(n);
  };
  const addWord = async () => {
    const w = word.trim().toLowerCase();
    if (!w) return;
    await db.runAsync('INSERT OR IGNORE INTO list_words VALUES(?,?)', list, w);
    setWord('');
    load();
  };
  const tap = async (w: string) => {
    if (!editing) return onOpen(w);
    await db.runAsync('DELETE FROM list_words WHERE list=? AND word=?', list, w);
    load();
  };
  const drop = async () => {
    await db.runAsync('DELETE FROM list_words WHERE list=?', list);
    await db.runAsync('DELETE FROM lists WHERE name=?', list);
    setEditing(false);
    setList('');
  };
  return (
    <View style={{ gap: 12 }}>
      <T v="title">My lists</T>
      <Field value={name} onChangeText={setName} onSubmitEditing={addList} returnKeyType="done" placeholder="New list name" />
      {lists.length > 0 && <>
        <Chips items={lists} value={list} onChange={l => { setList(l); setEditing(false); }} />
        <Field value={word} onChangeText={setWord} onSubmitEditing={addWord} returnKeyType="done" placeholder={`Add a word to ${list}`} />
        {words.length > 0 && <Card>{words.map(w => <Row key={w} title={w} detail={editing ? 'Tap to remove' : undefined} onSelect={tap} />)}</Card>}
        <Action label={editing ? 'Done' : 'Edit list'} onPress={() => setEditing(!editing)} />
        {editing && <Action label="Delete this list" onPress={drop} />}
      </>}
    </View>
  );
}
