# Abu Amr through al-Duri and al-Susi

What the two transmitters read by al-Shatibiyyah, as tables and pure
functions. Part 1, these tables and rules with their proof, is settled. Part 2
connects them to the shared core. Nothing reads a sign of a printed mushaf to
choose a rule.

## The parts

| Subject | Module | Lines |
| --- | --- | --- |
| Words of the farsh, in the order of the poem | `farsh.ts` | 445 to 1120 |
| Single words of the general chapters | `general-words.ts` | 108 to 232, 454, 485, 536, 751, 789 to 793, 965 |
| Added yas and what a stop does to them | `ya-zaida.ts` | 420 to 441 |
| Possessive ya, open or still | `ya-idafa.ts` | 387 to 419 |
| The great merger: the rule, and its places | `great-idgham.ts`, `great-idgham-sites.ts` | 116 to 157, 602 |
| Mergers of still letters | `small-idgham.ts` | 255 to 285 |
| Inclination: the rule, and which word falls under it | `inclination.ts`, `inclined-words.ts` | 291 to 338, 546, 646 to 649, 775 |
| Opening letters | `opening-inclination.ts` | 738 to 741 |
| Two hamzas, single hamza, al-la'i | `two-hamzas.ts`, `sakin-hamza.ts`, `allai.ts` | 183 to 225, 965 |
| Lengths and which may go together | `madd.ts` | 168 to 170, 208 |
| Pronoun ha, plural mim, two still letters that meet | `ha-kinaya.ts`, `mim-jam.ts`, `joined-sukuns.ts` | 113 to 115, 158 to 167, 495 to 497 |
| Stops | `script-stop.ts`, `stop-performance.ts` | 365 to 386 |
| Between two surahs | `surah-boundaries.ts` | 100 to 107 |

`word-readings.ts` has the shape of a table row. A row names Hafs, al-Duri
and al-Susi in vocalised Arabic, its lines, and its places in the Basran
count with words counted from 0. The preferred reading stands first. A row
for places goes before a row for a word, and that before a row for a stem.
`sounds.ts` turns a word into plain sounds. Tables and rules compare sounds,
so a seat of the hamza or another sign for tanwin never counts as a reading.

## How it is proved

`test/abu-amr-proof.test.ts` starts from the Hafs text of the King Fahd
Complex and applies only these tables and rules. The outcome is compared with
the printed texts of al-Duri and al-Susi, word by word, vowels, doubling,
inclination and changed hamzas included. `test/abu-amr-text.ts` pairs the
three texts by their consonants without a list of places. For al-Duri nothing
is left over. For al-Susi three words are left, where the print goes against
the sources: 7:143 *ilayka qala*, 14:37 *mina n-nas*, 36:27 *ghafara li*
(numbers of the Kufan count). Every row must be met in the text.

`test/abu-amr-merger-census.test.ts` compares the places of the great merger
with the count that Ghayth al-Naf gives for each surah, and by letter with
al-Nashr I 280 to 295. The corpus files are not in the repository. Fetch them
with `npm run riwayat:fetch`. Without them these tests are skipped.

## Preferences that hang on a source outside the poem

- *a'unabbi'ukum*, *a'unzila*, *a'ulqiya* (200): without the separating alif
  first. Al-Taysir has only this (al-Nashr I 374 to 375).
- *al-la'i* (965, 966): the still ya first, then the softened hamza. Al-Taysir
  has only the ya (al-Nashr I 404).
- The ra before a still letter, *nara llah* (335), for al-Susi: inclined
  first. Al-Dani read it so and gives nothing else in al-Taysir (al-Nashr II 77).
- *fa-bashshir ibad* (439), for al-Susi: without ya first, as al-Wafi rules
  after al-Nashr II 189. The poem and al-Taysir give an open ya in connection
  and a still one at a stop. Both are in the table.
- *bari'kum* and *ya'murkum* (454, 455), for al-Duri: still letter first, as
  the poem has it. Al-Ghayth says practice puts the shortened vowel first in
  *bari'kum*.
- *la'i ya'isna* (131): kept apart first. Al-Wafi has both.
- Before a merger, after a still consonant (156, 157): the shortened vowel
  first, as the poem prefers. The full merger is the older school.

## For the connection to the core

1. Text. The base is the text of al-Duri, with `inputProfile: "kfgqpc"`, the
   Basran verse count (6217 verses) and an alignment to Hafs where shared
   tables need one. For al-Susi read the underlying word from al-Duri, or undo
   his printed mergers first: his text leaves out the vowels that merge.
2. Words. Place rows fit `indexFarsh`: `at` is surah, verse and word of the
   text of al-Duri. A `"word"` or `"stem"` row needs a key by sound, not by
   spelling. A row with several forms needs a parameter. These are the
   choices: `yardahu` (al-Duri), `bari'kum`, `ya'murkum` and its family
   (al-Duri), `ni'imma`, `akramani` and `ahanani`, `al-la'i`, the three words
   with a second hamza on damma, `bushraya`, `ta'manna`, `fa-bashshir ibad`
   (al-Susi), the still ra before lam (280, al-Duri), stop on `ataniya`,
   munfasil 2 or 4 (al-Duri) with the ha of `ha-antum`
   (`haAntumMaddPairs`), a joined surah.
3. Order of the links: word readings; the hamza of `sakin-hamza.ts` for
   al-Susi; the great merger; then small mergers, two hamzas, inclination.
   The merger looks at the sound after the hamza has changed (*rasu shayban*),
   and inclination stays although the kasra is lost (154).
4. `withGreatMergers` takes a policy per pair. `greatIdghamSites` needs whole
   words and the next word, since the named words decide (122 to 153). It also
   needs to know that a silent letter is written between the two (*ana*). Its
   sites carry the paired options of length, rawm and ishmam. Do not multiply
   the lists. Mim before ba is hidden, not merged.
5. New output: a merger of a moving letter with ishmam or rawm, taqlil beside
   imalah, a shortened vowel (ikhtilas), a dropped first hamza with its two
   lengths (208), a softened hamza after the separating alif.
6. A verse end can join: 47 mergers of al-Susi and two changed hamzas lie across
   two verses, and two mergers meet a basmala (13 and 14).

## Open

- Repeating al-Tawbah from its end: stop is settled, pause and joining are
  not (102, 105 to 107). `surahJoin` returns them as unresolved.
- Al-Nashr counts 14 pairs of ta, 139 of mim and 70 of nun without a list. The
  rule and al-Ghayth give 13, 140 and 71.
