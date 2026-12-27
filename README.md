# Lexi
## Build the unsigned IPA
1. Unzip, then push everything (including the hidden `.github` folder) to a GitHub repository on the `main` branch.
2. Open Actions. The push starts "Build unsigned IPA"; you can also use Run workflow.
3. Download the `Lexi-unsigned-ipa` artifact and unzip it to get `Lexi.ipa`.
4. Install it with Sideloadly and your Apple ID. On the device, turn on Developer Mode and trust the profile.

A free Apple ID signature lasts 7 days; sideload again to renew.

## Full dictionary
The default build holds only the two seed words and looks up others online.
For 600k+, run the workflow manually and paste the English JSONL link from https://kaikki.org/dictionary/English/
Wiktionary text is CC BY-SA: credit it in your app.
Optional WordNet: add `pip install nltk` and `python3 scripts/add_wordnet.py` after the database step.
