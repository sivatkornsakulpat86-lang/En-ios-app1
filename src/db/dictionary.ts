import type { SQLiteDatabase } from 'expo-sqlite';
export type Entry = { word: string; ipa: string; meanings: string[]; synonyms: string[]; antonyms: string[]; forms: string[]; rhymes: string[]; examples: string[]; translations: string[] };
const LISTS = ['meanings', 'synonyms', 'antonyms', 'forms', 'examples', 'translations'] as const;

export async function init(db: SQLiteDatabase) {
  await db.execAsync('CREATE TABLE IF NOT EXISTS cache(word TEXT PRIMARY KEY, data TEXT); CREATE TABLE IF NOT EXISTS saved(word TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS days(day TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS lists(name TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS list_words(list TEXT, word TEXT, PRIMARY KEY(list,word));');
}
export async function suggest(db: SQLiteDatabase, q: string) {
  const t = q.trim().replace(/"/g, '""');
  if (t.length < 2) return [];
  try {
    const rows = await db.getAllAsync<{ word: string }>('SELECT word FROM words WHERE words MATCH ? ORDER BY length(word) LIMIT 30', `"${t}"*`);
    return rows.map(r => r.word);
  } catch { return []; }
}
async function get(url: string) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 5000);
  try { const r = await fetch(url, { signal: ctl.signal }); return r.ok ? await r.json() : null; }
  catch { return null; }
  finally { clearTimeout(timer); }
}
export async function lookup(db: SQLiteDatabase, word: string): Promise<Entry> {
  const hit = await db.getFirstAsync<{ data: string }>('SELECT data FROM cache WHERE word=?', word);
  if (hit) return JSON.parse(hit.data);
  const e: Entry = { word, ipa: '', meanings: [], synonyms: [], antonyms: [], forms: [], rhymes: [], examples: [], translations: [] };
  for (const row of await db.getAllAsync<{ pos: string; data: string }>('SELECT pos,data FROM entries WHERE word=?', word)) {
    const d = JSON.parse(row.data);
    e.ipa ||= d.ipa;
    for (const k of LISTS) e[k].push(...(k === 'meanings' ? d[k].map((m: string) => `${row.pos}: ${m}`) : d[k]));
  }
  const q = encodeURIComponent(word);
  const dm = (rel: string) => get(`https://api.datamuse.com/words?rel_${rel}=${q}&max=20`);
  const [dict, syn, ant, rhy] = await Promise.all([get(`https://api.dictionaryapi.dev/api/v2/entries/en/${q}`), dm('syn'), dm('ant'), dm('rhy')]);
  for (const d of dict ?? []) {
    e.ipa ||= d.phonetic ?? '';
    if (!e.meanings.length) for (const m of d.meanings) for (const def of m.definitions.slice(0, 3)) {
      e.meanings.push(`${m.partOfSpeech}: ${def.definition}`);
      if (def.example) e.examples.push(def.example);
    }
  }
  e.synonyms.push(...(syn ?? []).map((x: any) => x.word));
  e.antonyms.push(...(ant ?? []).map((x: any) => x.word));
  e.rhymes = (rhy ?? []).map((x: any) => x.word);
  for (const k of [...LISTS, 'rhymes' as const]) e[k] = [...new Set(e[k])];
  if (dict && syn && ant && rhy) await db.runAsync('INSERT OR REPLACE INTO cache VALUES(?,?)', word, JSON.stringify(e));
  return e;
}
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export async function markToday(db: SQLiteDatabase) { await db.runAsync('INSERT OR IGNORE INTO days VALUES(?)', key(new Date())); }
export async function streak(db: SQLiteDatabase) {
  const have = new Set((await db.getAllAsync<{ day: string }>('SELECT day FROM days')).map(r => r.day));
  const d = new Date();
  if (!have.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (have.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
