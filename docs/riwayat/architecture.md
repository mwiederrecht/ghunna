# Shared recitation core

`annotateVerse(surah, ayah, { corpus, riwayah: QALUN })` reads a verse of a
KFGQPC corpus in the recitation's own verse count. Qālūn,
Shuʿbah, al-Bazzī, Qunbul, al-Dūrī and al-Sūsī run on this core ([all pages](README.md)).
Ḥafṣ and Warsh keep their own passes. A caller can choose `mode`, `startFresh`,
a zero-based `stopAt` word and the recitation's named parameters. A range is
half-open in Unicode codepoints of the returned text. Never index that text
with another edition's offsets.

The printed signs of a muṣḥaf (maddah, small mīm, dots, zeros) are kept by the
tokenizer as `hints` and select nothing. They are outside evidence in tests.

## From text to entries

1. **Tokens.** `kfgqpc-tokenizer.ts` reads the Maghribī editions (Qālūn, Warsh)
   and the Mashriqī ones (Shuʿbah, al-Dūrī, al-Sūsī, al-Bazzī, Qunbul), whose
   sukūn, pause marks and *hamzat al-waṣl* are written differently.
2. **Alignment.** `verse-alignment.ts` pairs each word of a complete corpus, in
   any transmitted verse count, with the bundled Tanzil word. For recitations on
   this core a word too different to match is placed by its neighbours, cut or
   joined where the editions divide words differently. `lexicalPlace` gives the
   word's Kūfan `sūrah:āyah:word`, the key of tables common to all readers.
3. **Reader.** `word-reader.ts` turns each word into sounds. It asks the
   recitation's `words` rules first; the first that knows the word decides it.
   Otherwise `align-word.ts` accepts the word if it agrees with the aligned
   lexical word, apart from known spelling conventions
   (`spelling-carriers.ts`) and the recitation's `families` of changed letters.
   A word nobody establishes becomes `unresolved`, and rules do not look
   across it.
4. **Sound stream.** `resolve-reading.ts` gives consonants, vowels, hamzahs,
   *waṣl*, tanwīn, omitted letters and boundaries (`phonology.ts`). Several
   sounds can share one written origin. A stop and the following start are one
   fact (`boundaries.ts`), so any word can be stopped on or started from. At a
   stop `junction-vowel.ts` takes away a vowel that only joined the next word
   (373), also from a word read by a rule of its own, and gives *yuḥyī* back
   its yāʾ.
5. **Transforms** change the stream in the order the profile gives: links of
   hāʾ and mīm, yāʾ, stops, changed hamzahs, inclinations, mergers.
6. **Neighbours.** `core.ts` reads the verse before and after with their own
   alignment. A sound changed across the edge belongs to the verse it is in.
7. **Rule passes** read the final stream and emit entries. `both` merges the
   connected and the stopped run; entries that differ carry `contexts`.

`annotateShared` is the core with Ḥafṣ parameters. It exists only to be
compared with the finished Ḥafṣ engine.

## One label for one phenomenon

`recitation-labels.ts` is the policy for every recitation other than Ḥafṣ. It
follows Warsh's published names.

| Phenomenon | Entry |
| --- | --- |
| Ways of stopping on a final vowel | one `waqf-vowel` with `sukun`, `rawm`, `ishmam` |
| Merger of a letter into its like | `idgham-mithlayn`; plural and root mīm, `idgham-shafawi` |
| Merger into a near letter | `idgham-riwayah` with `idghamFamily` |
| Clear where another reader merges | `izhar-riwayah` |
| Vowel shortened where no merger follows | `ikhtilas` |
| Stop on an open tāʾ | `waqf-ta-maftuha`, with `ha` selected for those who change it |
| Any other stop that differs from the writing | `waqf-rasm` |
| Link of hāʾ or mīm | `sila-ha-kinayah`, `sila-mim-jam` |
| Its absence | named only where the poem names an exception or gives a choice (`qasr-ha-kinayah`; `sila-mim-jam` with `sukun` selected) |
| Possessive yāʾ | `ya-idafah` at the 212 disputed places (387–419), open or still, joined and stopped; none where all readers agree |
| Written, not heard | `silent`. No entry of its own: the seat of a dagger alif, the alif of tanwīn, a small link letter |
| End of a sūrah | `surah-boundary`; with basmalah the three ways of 107 |
| Two hamzahs | `hamzatayn-kalima`, `hamzatayn-kalimatayn`, on the hamzah that changes |
| Long vowel dropped before *waṣl* | `silent` |
| Unwritten alif of the divine Name | `madd-tabii`, at a stop `madd-arid-lissukun` |
| Merger from the end of the last verse | its merger label on the first letter; ikhfāʾ, iqlāb and iẓhār are named in the verse that ends |
| Lengths with a choice | `wajh` options written `2 ḥarakāt` and so on |

An explanation names the cause and the lengths of this place in this
recitation. `recitation-labels.ts` replaces the ranges of the Ḥafṣ catalogue.

No second ghunnah label stands where a merger already carries it. The relatives
*alladhī*, *allatī* have no article, so they have no `lam-shamsiyyah`;
*al-layl* has.

## Adding a recitation

First see what is left to read:

```sh
node --import tsx tools/riwayat/reader-gaps.ts shouba/ShoubaData08
```

With no tables the reader already establishes all but these words, and each of
them is a reading of its own that needs a source:

| Corpus | Words | Left to tables |
| --- | ---: | ---: |
| Shuʿbah | 77,431 | 491 |
| Qunbul | 77,433 | 1,002 |
| al-Bazzī | 77,432 | 1,008 |
| al-Dūrī | 77,426 | 1,112 |
| al-Sūsī | 77,468 | 2,275 |

1. Add the parameters to `riwayah.ts`.
2. Write the farsh table with `form(lines, places, letters, vowels, name)` from
   `farsh-table.ts`: the poem lines, the places in the recitation's own count,
   and one vowel sign for each letter. Words changed everywhere are a
   `WordFamily`, which returns `LetterEdit`s for the letters that differ. A
   sākin hamzah read as a madd letter is `{ index, role: "hamza-replaced" }`.
3. Words with a softened hamzah or another state are a `WordRule` returning
   `items` (use `resolveWord`). Return `positions` whenever vowels and letters
   say it all.
4. Choose transforms and policies:

| Trait | Where |
| --- | --- |
| Link after a sākin (Ibn Kathīr, 159) | `HaKinayahPolicy.linkAfterSakin` |
| Plural mīm: ways, and its vowel before *waṣl* (111–115) | `MimJamPolicy.options`, `junctionVowel` |
| Great merger (116–157) | `withGreatMergers`; the policy names letters and lines, the core gives lengths, rawm and ishmām |
| Imālah and taqlīl (291–338) | `withInclinations`; the letter before the alif and the weight of rāʾ follow |
| Doubled first letter (al-Bazzī, 526–535) | a `LetterEdit` with `shadda`, if the word is not a start; the madd before it follows |
| Openings (177, 281–283, 738–741) | `openingReading`, `withInclinations`, `noonYasin`, `noonQalam`, `saadDhikr` |
| Hamzahs of one word, of two words (183–213) | `withInWordHamzas`, `withCrossHamzas` |
| Yāʾ (387–444) | `possessiveYa(code)` as `ReaderTables.possessiveYa`, `extraYa(code, families)` among the `words`; the tables for all readers are in `ya-tables.ts` |
| Small mergers (255–285) | `MergerPair` table, `withSpecialMergers`; `clearInDispute` for a reader who keeps the disputed letters clear |
| Interrogative before the article (192–194) | `interrogativeWasl` |
| Long vowel for the second hamzah (Qunbul, 206) | the `replace-long` action of `withCrossHamzas` |
| Lengths at a stop (176, 180–181) | set `maddArid: 6, maddLinStop: 6`; the core's own default is 2, for Ḥafṣ |

5. Compose the profile and register it in `registry.ts`:

```ts
const READER: ReaderTables = { params: SHUBAH, words: [farshTable(FARSH)], families: FAMILIES,
  exceptions: PLAIN_EXCEPTIONS, haPolicy };
export const PROFILE: SharedProfile = {
  inputProfile: "kfgqpc", read: wordReader(READER),
  transforms: [(r) => withHaKinayah(r, haPolicy()), stopPerformance,
    (r, chosen) => withMergerPartners(r, PAIRS, chosen)],
  ...recitationOutput(PAIRS, [haKinayahRules, inclinationRules, lexicalRules]),
};
```

Tanwīn that only this reader has (*mawaddatan baynakum*, 953) needs a row of
its own: before bāʾ the print writes a plain vowel, so the word looks like the
aligned one. Copy `test/qalun-whole-text.test.ts` for each recitation. It finds
any nūn, tanwīn or mīm without exactly one rule, joined and stopped.

`test/riwayat-recitation-profiles.test.ts` has a small working profile for each
trait above. A table entry gives the preferred reading first.

## Checks

- `compare-hafs.ts BASELINE` compares all 31,180 records of the finished Ḥafṣ
  engine byte by byte.
- `compare-shared.ts` compares the core with Ḥafṣ parameters against that
  engine, joined and stopped; `--all-stops` stops on every word. Each
  difference is assigned to a named cause or counted as unexplained.
- `compare-warsh.ts BASELINE` compares Warsh in a given mode.
- `qalun-reading-audit.ts --all-stops --list` lists Qālūn words without a
  reading.
