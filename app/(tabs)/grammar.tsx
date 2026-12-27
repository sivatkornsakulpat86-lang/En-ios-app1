import { useState } from 'react';
import { Card, Row, Screen } from '../../src/components/ui';

const TOPICS: Record<string, [string, string][]> = {
  'Nouns, articles, pronouns': [['a or an', 'Follow the sound: a university, an hour.'], ['the', 'Use it when the listener knows which one you mean.'], ['I or me', '“Sam and I left.” “She called Sam and me.”']],
  'Capitals, punctuation, spelling': [['Capitals', 'Names, days, months, and languages.'], ['its or it’s', 'It’s means “it is” or “it has”.'], ['Comma splice', 'Join two sentences with a period or a conjunction, not only a comma.']],
  'Modifiers and word choice': [['fewer or less', 'Fewer for things you count, less for amounts.'], ['good or well', 'Good describes nouns; well usually describes actions.'], ['only', 'Place it next to the word it limits.']],
  'Twelve tenses': [['Present', 'I write · I am writing · I have written · I have been writing'], ['Past', 'I wrote · I was writing · I had written · I had been writing'], ['Future', 'I will write · I will be writing · I will have written · I will have been writing']],
  'Word groups': [['Phrase', 'Words without a subject and verb pair: “in the morning”.'], ['Clause', 'Has a subject and verb: “when she arrived”.'], ['Collocation', 'Words that usually go together: “make a decision”.']],
};

TOPICS['Nouns, articles, pronouns'].push(['Countable or not', 'Say “some advice”, not “an advice”.'], ['who or whom', 'Who does the action; whom receives it.']);
TOPICS['Capitals, punctuation, spelling'].push(['Apostrophes', 'One student’s book; two students’ books.'], ['Semicolon', 'Links two complete, closely related sentences.']);
TOPICS['Modifiers and word choice'].push(['Dangling modifier', 'Not “Walking home, the rain started.” Name who was walking.'], ['affect or effect', 'Affect is usually the verb, effect the noun.']);
TOPICS['Word groups'].push(['Idiom', 'A meaning you cannot get from the separate words.']);

export default function Grammar() {
  const [open, setOpen] = useState('');
  return (
    <Screen title="Grammar">
      {Object.entries(TOPICS).map(([name, items]) => (
        <Card key={name}>
          <Row title={name} detail={open === name ? 'Tap to close' : undefined} onSelect={n => setOpen(open === n ? '' : n)} />
          {open === name && items.map(([t, d]) => <Row key={t} title={t} detail={d} />)}
        </Card>
      ))}
    </Screen>
  );
}
