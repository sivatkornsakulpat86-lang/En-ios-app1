#!/usr/bin/env python3
"""Adds WordNet entries missing from the database. Usage: add_wordnet.py [assets/dictionary.db]"""
import json, sqlite3, sys
import nltk
nltk.download("wordnet", quiet=True)
from nltk.corpus import wordnet as wn
db = sqlite3.connect(sys.argv[1] if len(sys.argv) > 1 else "assets/dictionary.db")
POS = {"n": "noun", "v": "verb", "a": "adj", "s": "adj", "r": "adv"}
text = lambda lemma: lemma.name().replace("_", " ")
rows = {}
for s in wn.all_synsets():
    for l in s.lemmas():
        d = rows.setdefault((text(l), POS[s.pos()]), {k: [] for k in ("meanings", "examples", "synonyms", "antonyms", "forms", "translations")})
        d["meanings"].append(s.definition())
        d["examples"] += s.examples()
        d["synonyms"] += [text(x) for x in s.lemmas() if x.name() != l.name()]
        d["antonyms"] += [text(x) for x in l.antonyms()]
        d["forms"] += [text(x) for x in l.derivationally_related_forms()]
have = set(db.execute("SELECT word,pos FROM entries"))
for (word, pos), d in rows.items():
    if (word, pos) in have: continue
    data = {k: list(dict.fromkeys(v))[:8] for k, v in d.items()}
    db.execute("INSERT INTO entries VALUES(?,?,?)", (word, pos, json.dumps({**data, "ipa": ""})))
db.execute("DELETE FROM words")
db.execute("INSERT INTO words SELECT DISTINCT word FROM entries")
db.commit()
