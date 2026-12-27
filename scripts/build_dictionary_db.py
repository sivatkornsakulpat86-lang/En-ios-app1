#!/usr/bin/env python3
"""Usage: build_dictionary_db.py INPUT.jsonl[.gz] [OUTPUT.db]"""
import gzip, json, os, sqlite3, sys
src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "assets/dictionary.db"
LANGS = {"Thai", "Spanish", "French", "German", "Japanese", "Chinese Mandarin", "Mandarin"}
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
if os.path.exists(out): os.remove(out)
db = sqlite3.connect(out)
db.executescript("CREATE TABLE entries(word TEXT,pos TEXT,data TEXT); CREATE VIRTUAL TABLE words USING fts5(word,prefix='2 3 4');")
def names(xs): return [x["word"] for x in xs if x.get("word")]
with (gzip.open if src.endswith(".gz") else open)(src, "rt", encoding="utf-8") as f:
    for line in f:
        e = json.loads(line)
        if e.get("lang_code") != "en" or "word" not in e: continue
        senses = e.get("senses", [])
        def both(key): return e.get(key, []) + [x for s in senses for x in s.get(key, [])]
        data = {
            "ipa": next((s["ipa"] for s in e.get("sounds", []) if "ipa" in s), ""),
            "meanings": [s["glosses"][-1] for s in senses if s.get("glosses")][:8],
            "examples": [x["text"] for s in senses for x in s.get("examples", []) if x.get("text")][:5],
            "synonyms": names(both("synonyms"))[:20],
            "antonyms": names(both("antonyms"))[:20],
            "forms": [x["form"] for x in e.get("forms", []) + e.get("derived", []) if x.get("form")][:12]
                     + names(e.get("derived", []))[:12],
            "translations": [f'{t["lang"]}: {t["word"]}' for t in both("translations")
                             if t.get("word") and t.get("lang") in LANGS][:12],
        }
        db.execute("INSERT INTO entries VALUES(?,?,?)", (e["word"], e.get("pos", ""), json.dumps(data, ensure_ascii=False)))
db.execute("CREATE INDEX ix_word ON entries(word)")
db.execute("INSERT INTO words SELECT DISTINCT word FROM entries")
db.commit()
print(db.execute("SELECT count(*) FROM words").fetchone()[0], "words ->", out)
