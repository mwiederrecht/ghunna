# Ibn Kathīr through al-Bazzī and Qunbul

Tables and rules for the two transmitters as al-Shāṭibiyyah transmits them,
with al-Wāfī as its commentary. `engine.ts` runs them on the shared core; the
options and open points are in `docs/riwayat/ibn-kathir.md`. Every entry carries `poemLines`. Where a way has alternatives the preferred
one stands first, and a comment names the source of the preference.

## What each module offers

- `lexical.ts`: `lexicalForm(word)`, the form of every key and value. It drops
  sukūn, madd, waqf and link signs, so a print's treatment cannot reach a rule.
- `farsh-table.ts`, `farsh.ts`: `farshReading(reader, site, hafsForm)` returns
  the word readings. A ruling names its sites or, with `everywhere`, a
  pattern for a word wherever it occurs. Rows where Ibn Kathīr agrees with
  Ḥafṣ are kept for their poem line.
- `pronouns.ts`: the link of hāʾ and plural mīm from the word and the sound
  after it. `joined-sakins.ts`: the ḍammah of 495.
- `hamzas-in-word.ts`, `hamzas-across.ts`, `allai.ts`: two hamzahs, and
  al-lāʾī. A way includes its lengths.
- `doubled-ta.ts`: al-Bazzī's thirty-one places and what precedes them.
- `ya-idafa.ts`, `ya-zawaid.ts`: possessive and added yāʾs.
- `stops.ts`: `lexicalStop`, the rulings of 365–386 and 794, and `STOP_FORMS`
  for words that end differently in connection and at a stop.
- `lengths.ts`: lengths, `stoppedLengths`, and `PAIRINGS`, the choices that
  belong together. `usul.ts`: the chapters that need no function.
- `takbir.ts`: a choice of the session, never a label on a verse.
- `alignment.ts`, `print-slips.ts`: the prints beside the Ḥafṣ print.

## How the core uses them

Sites are Kūfan `surah:verse:word`, the word counted from zero.

- `verses.ts`: `kufanSite` finds the site of a word in the Meccan count.
- `letters.ts`: `place` puts the letters of a reading on the printed letters.
- `reading.ts`: the word rule. Word reading, then yāʾs, stop, doubled tāʾ and
  the hamzahs that a word reading changes.
- `junctions.ts`, `hamzas.ts`: links, mergers, stops and two hamzahs, as
  policies and passes of the core.
- `options.ts`: each option, its ways for each transmitter, and the reason a
  way is refused. `explanations.ts`: the texts a reader sees.

Each place stands in one table, which the engine looks up. `usul.ts`,
`takbir.ts`, `pronouns.ts`, `joined-sakins.ts` and the functions of
`hamzas-in-word.ts` and `hamzas-across.ts` are the rules written a second way,
from the word form alone. The tests hold the two against each other.

## Proof

`test/ibn-kathir-corpus.test.ts` predicts each word of both prints from the
Ḥafṣ word and these tables, and compares the links, yāʾs, doubled tāʾs and
the signs that remain. The numbers it expects are those of the poem and of
al-Nashr. `print-slips.ts` lists the places where a print differs in writing
and the six where it contradicts the poem. It needs the KFGQPC files, which
are fetched and never committed. `test/ibn-kathir-tables.test.ts` runs without
them.

## Where the sources differ

- 28:27 hātaynni and 41:29 alladhaynni: al-Wāfī has six and four counts,
  Ghayth al-Nafʿ adds two and calls it the way of the majority.
- 65:4 with the sākin yāʾ: al-Wāfī accepts a clear and a merged yāʾ,
  al-Budūr only the clear one.
- The long vowel before al-Bazzī's omitted hamzah: al-Wāfī prefers two counts,
  al-Taysīr four.
