export const BANK = ([
  ['reluctant', 'Not willing to do something', 'He was ___ to leave the party.', 'want willing hesitate'],
  ['thorough', 'Complete and careful', 'She did a ___ check of the report.', 'careful complete detail'],
  ['candid', 'Honest and direct', 'Thank you for being so ___ with me.', 'honest direct truth'],
  ['lucid', 'Clear and easy to understand', 'His answer was ___ and very short.', 'clear easy understand'],
  ['curious', 'Eager to know or learn', 'The ___ child asked many questions.', 'know learn wonder'],
  ['improve', 'To make or become better', 'Daily reading will ___ your vocabulary.', 'better good progress'],
  ['journey', 'Travel from one place to another', 'The ___ home took three hours.', 'trip travel go'],
  ['emerge', 'To come out or become known', 'New facts began to ___ last week.', 'appear out come'],
  ['borrow', 'To take, use and later return', 'May I ___ your pen for a minute?', 'lend take return'],
  ['resilient', 'Able to recover quickly', 'Children are often ___ after a setback.', 'recover strong bounce'],
  ['advice', 'A suggestion about what to do', 'My teacher gave me some good ___.', 'suggest help tip'],
  ['quiet', 'Making little noise', 'The library is ___ in the morning.', 'noise silent loud'],
] as const).map(([word, def, line, avoid]) => ({ word, def, line, avoid: avoid.split(' ') }));
