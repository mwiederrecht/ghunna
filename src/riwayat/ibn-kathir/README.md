# Ibn Kathīr through al-Bazzī and Qunbul

Tables and rules for the two transmitters as al-Shāṭibiyyah transmits them,
with al-Wāfī as its commentary. Nothing here is connected to an engine.
Every entry carries `poemLines`. Where a way has alternatives the preferred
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

## Wiring it to the core

Sites are Kūfan `surah:verse:word`, the word counted from zero. The Meccan
editions divide verses differently: align with `alignSurah` and look up by
the Ḥafṣ position. A form with a space covers two words of the text.

1. Apply `farshReading`. In connection `STOP_FORMS.joined` replaces its form
   at the sites listed there, at a stop the reader's form does.
2. Apply the yāʾ tables, then hamzahs in the word. Pass `fresh` for a start.
3. At each junction take the sound after the word before any merger, and let
   the doubled tāʾ decide first: ʿanhū ttalahhā keeps its link.
4. Resolve hamzahs across words on the results of step 1. Take a whole way.
   A stop between the words cancels it.
5. A verse end joined to the next verse is a junction like any other
   (97:4 and 26:222 receive a doubled tāʾ, 67:16 Qunbul's wāw).

The core has `poemLines` in the same shape. It needs an `everywhere` key that
is a pattern, sites in another edition's count, and `linkAfterSakin`.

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
