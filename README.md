# ghunna

Ghunna (غُنّة) is the nasal resonance central to tajweed; the library is named for it.

Documentation: [ghunna.com](https://ghunna.com)

Ask for a verse, get its tajweed rules: **derived, not looked up**.

```ts
import { annotateVerse } from "ghunna";

const { text, annotations } = annotateVerse(36, 52);

// each annotation:
// {
//   rule: "iqlab",
//   name: { arabic: "الإقلاب", transliteration: "iqlāb", english: "conversion to mīm" },
//   range: [24, 29],                       // codepoint range into `text`
//   trigger: { letters: "نۢ", description: "conversion to mīm" },
//   derivation: "nūn sākinah/tanwīn followed by ب → the nūn is converted to a concealed mīm with ghunnah",
//   citation: { text: "tuhfah", lines: [13] },   // line 13 of Tuḥfat al-Aṭfāl
//   waqfDependent: false,
//   confidence: "certain",
// }
```

A pure-TypeScript derivation engine for classical tajweed: **Ḥafṣ ʿan ʿĀṣim** by
al-Shāṭibiyyah, with the Qurʾān text included, and seven more transmitters for
which [you supply the text](#recitations). Zero runtime dependencies; identical in browser
and Node; ESM + CJS.

## Why this library is different

**1. It derives every rule from letter and diacritic context alone.** The
Uthmani encoding embeds pronunciation *hints* (the small mīm at iqlāb sites,
the maddah on long madds). This engine never reads them; they are used only to
*test* it. The rules are implemented **as written** in the two canonical
teaching poems, cited down to the line:

- *Tuḥfat al-Aṭfāl* (al-Jamzūrī, 1198 AH): `docs/sources/tuhfah.md`
- *al-Muqaddimah al-Jazariyyah* (Ibn al-Jazarī, d. 833 AH): `docs/sources/jazariyyah.md`

**2. It models stopping (waqf).** Some rules exist only
at a pause (madd ʿāriḍ lil-sukūn, qalqalah kubrā, madd ʿiwaḍ); others die
across one (idghām, madd munfaṣil). Precomputed tajweed datasets bake in one
pause assumption; this engine makes it a parameter:

```ts
annotateVerse(1, 7, { mode: "stop" });          // waqf at verse end
annotateVerse(2, 255, { mode: "both" });        // annotations labelled appliesIn: "wasl" | "waqf"
annotateVerse(36, 52, { stopAt: 5 });           // recitation-tutor: stop after word 5
annotateVerse(1, 2, { startFresh: true });      // starting here: hamzat al-waṣl start-vowel derived
```

**3. It is compared with an independent dataset, and the
disagreements are catalogued, not hidden.** The engine's output is compared
over all 6,236 verses against
[cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed) (CC-BY 4.0,
derived from the Dar al-Maarifah tajweed muṣḥaf):

| | continuation mode | stop mode (oracle's pause frame) |
|---|---|---|
| agreement over mapped categories | **99.78 %** | **99.80 %** |
| places where one side has a span the other lacks (whole Qur'an) | 67 | 67 |
| such spans | 122 | 122 |

Agreement means the same rule on overlapping letters; the two sides often mark a
different stretch of letters for the same rule. Every difference, those included, is
put in a group by a test on the letters of its own word (`npm run compare:rows`,
summary in [reports/differences.md](./reports/differences.md)); a difference that fits
no group fails the run. The 67 places fall into six groups in
[RESIDUE.md](./RESIDUE.md), each checked against the published tajweed literature, and
in all six the engine's label is the one the cited lines give (whether the first lām of
ٱللَّهُمَّ may also be called a sun lām is left open). 108 of the
122 spans reduce to a single defect in the dataset's
madd classifier (it branches on the hamzah's seat glyph instead of word
identity, so it misfiles هَٰٓؤُلَآءِ and يَٰٓـَٔادَمُ as muttaṣil and تَبُوٓأَ as
munfaṣil); the rest are its missing ط→ت idghām nāqiṣ (بَسَطتَ), the اللهم lām,
a ṣila-classifier undercount at 17:7, and the echo at the end of the letter name
ṣād, which it does not mark. Checking has also found faults in this engine; they
are recorded in the same file. Adopted policies on open questions are logged in
[ASSUMPTIONS.md](./ASSUMPTIONS.md).

## Recitations

| Recitation | Export | Documentation | Text it needs |
| --- | --- | --- | --- |
| Ḥafṣ ʿan ʿĀṣim (the default) | `HAFS_SHATIBIYYAH` | [SPEC](./docs/SPEC.md) | included (Tanzil) |
| Warsh ʿan Nāfiʿ, by al-Azraq | `WARSH_AZRAQ` | [warsh.md](./docs/riwayat/warsh.md), [العربية](./docs/riwayat/warsh.ar.md) | KFGQPC Warsh v10 |
| Qālūn ʿan Nāfiʿ, by Abū Nashīṭ | `QALUN` | [qalun.md](./docs/riwayat/qalun.md) | KFGQPC Qālūn v10 |
| Shuʿbah ʿan ʿĀṣim | `SHUBAH` | [shubah.md](./docs/riwayat/shubah.md) | KFGQPC Shuʿbah v08 |
| al-Bazzī ʿan Ibn Kathīr | `BAZZI` | [ibn-kathir.md](./docs/riwayat/ibn-kathir.md) | KFGQPC al-Bazzī v07 |
| Qunbul ʿan Ibn Kathīr | `QUNBUL` | [ibn-kathir.md](./docs/riwayat/ibn-kathir.md) | KFGQPC Qunbul v07 |
| al-Dūrī ʿan Abī ʿAmr | `DURI_ABU_AMR` | [abu-amr.md](./docs/riwayat/abu-amr.md) | KFGQPC al-Dūrī v09 |
| al-Sūsī ʿan Abī ʿAmr | `SUSI` | [abu-amr.md](./docs/riwayat/abu-amr.md) | KFGQPC al-Sūsī v09 |

All are read by the way of al-Shāṭibiyyah. **No qualified reader has reviewed the
output of the seven that follow Ḥafṣ.** What it was compared with is told in one
place: [status](./docs/riwayat/README.md#status).

```ts
import { readFileSync } from "node:fs";
import { annotateVerse, loadRiwayahCorpus, WARSH_AZRAQ } from "ghunna";

const corpus = loadRiwayahCorpus(readFileSync("warshData_v10.json", "utf8"));
const { text, annotations } = annotateVerse(2, 3, { riwayah: WARSH_AZRAQ, corpus });
// 21 annotations, among them madd-munfasil (counts: 6), naql, madd-badal (counts: 4), ra-tarqiq

// another transmitted way:
annotateVerse(2, 3, { riwayah: { ...WARSH_AZRAQ, maddBadal: 2, dhawatAlYa: "fath", maddArid: 2 }, corpus });
```

The KFGQPC text belongs to the King Fahd Glorious Qurʾān Printing Complex and is not
in this package. We found no licence for the text files. Where to get them, and what
is known of their terms: [the text](./docs/riwayat/README.md#the-text). Load the
whole file, in the version named above, and use the verse numbers of that edition.

## Install & use

```sh
npm install ghunna
```

```ts
// full package (bundled Qur'an text; 3.3 MB, 738 KB gzipped):
import { annotateVerse, getVerseText } from "ghunna";

// without the Qur'an text (Ḥafṣ only; 77 KB, 20 KB gzipped): bring your own Tanzil-Uthmani-encoded text
import { annotate, tokenize, RULE_META } from "ghunna/core";

annotate("مِن رَّبِّهِمْ");  // → [{ rule: "idgham-bila-ghunnah", … }]
```

Also exported: the tokenizer (letters, words, codepoint-ranged spans), the full
rule metadata table (`RULE_META`: names, citations, derivation templates), and
the riwāyah parameter sets. `HAFS_SHATIBIYYAH` includes the four transmitted sakt
sites, which the engine applies as data; they are not derivable and not read from any
hint.

`RULE_META` is the catalog of the 41 Ḥafṣ rules taken from the two poems.
`RECITATION_RULE_META` holds two labels that Ḥafṣ does not use. Every annotation, in
every recitation, carries its own name, derivation and citation.

## Input contract

- For Ḥafṣ: vocalized Uthmani Arabic in the **Tanzil Uthmani encoding** (bundled corpus
  is exactly that). For the other recitations: the KFGQPC files, through
  `loadRiwayahCorpus`. Combining-mark order is preserved; do **not** NFC-normalize.
- Unknown codepoints, marks without a base letter, or empty input **throw**
  (`TokenizeError`). This is the Qur'an; the engine never guesses silently.
  Ambiguous derivations are emitted with `confidence: "flagged"`.

## Rule coverage (Ḥafṣ, continuation + stop)

nūn sākinah & tanwīn (iẓhār ḥalqī, idghām ±ghunnah, iẓhār muṭlaq, iqlāb, ikhfāʾ)
· mīm sākinah (ikhfāʾ/idghām/iẓhār shafawī) · ghunnah mushaddadah · lām
qamariyyah/shamsiyyah (incl. لِلْـ, وَلَلـ, ءَآلـ forms; iftaʿala-verb exclusion)
· lām al-jalālah tafkhīm/tarqīq · idghām mithlayn/mutajānisayn/mutaqāribayn ·
qalqalah ṣughrā/kubrā · madd ṭabīʿī, badal, muttaṣil, munfaṣil, ʿāriḍ lil-sukūn,
līn, ʿiwaḍ, lāzim (kalimī/ḥarfī × muthaqqal/mukhaffaf, ʿayn wajhān flagged) with
aqwā-al-maddayn precedence · fawātiḥ letter-name model incl. cross-name
assimilation · hamzat al-waṣl (silent in flow; start-vowel rules when starting)
· orthographic silence · sakt · imālah at 11:41, tashīl at 41:44.

## What no outside data checks

The dataset above has no label for these rules, so the figures say nothing about them.
They rest on the cited lines and on this package's own tests:

- iẓhār (ḥalqī, muṭlaq, shafawī), lām qamariyyah, idghām mithlayn
- the lām of the Name, heavy and light
- heavy and light letters: istiʿlāʾ, the rāʾ (tafkhīm, tarqīq, takrīr), ḍād beside ẓāʾ
- the inclined vowel at 11:41 (imālah) and the softened hamzah at 41:44 (tashīl)
- rawm, ishmām, madd ʿiwaḍ, tāʾ maftūḥah at a stop, sakt
- which vowel a connecting hamzah starts with (the dataset marks only the hamzah)
- how natural madd is read on letters the script writes in full, and at word ends
- assimilation between the names of the opening letters
- a stop anywhere except at the end of a verse

For these the dataset has one label where the engine has several, so only the shared
label is compared: the four kinds of madd lāzim, ʿāriḍ and līn, badal and ṭabīʿī,
qalqalah ṣughrā and kubrā.

## Known limits (Ḥafṣ)

- The long a in the Name (ٱللَّه) is not written in the text and gets no madd label,
  joined or stopped on.
- Tāʾ marbūṭah is read as hāʾ at a stop; no label says so.
- The doubled or still mīm inside the names of the opening letters (as in الٓمٓ) gets
  no label of its own beyond the madd.
- The labels at 11:41 and 41:44 cite al-Shāṭibiyyah and are not in `RULE_META`, which
  holds the 41 rules drawn from the two poems above.
- A call sees one verse, so what joining it to the next verse does is not labelled.
- Where two ways of reading a word are transmitted the engine gives one: al-ism (49:11),
  ātāni at a stop (27:36), the optional silence at 69:28, rawm beside ishmām at 12:11.
- The note on the open tāʾ covers the nouns that al-Jazariyyah lists. Ghayābat (12:10,
  12:15) is not among them and has no note, though it has one in Shuʿbah.

The other recitations: [the limits they share](./docs/riwayat/README.md#limits-that-all-seven-share),
and the limits of each on its own page.

## Project documents

- [docs/riwayat](./docs/riwayat/README.md): the seven other recitations, their status,
  text, limits and sources
- [docs/SPEC.md](./docs/SPEC.md): the rule specification with poem-line
  citations (the scholar-facing artifact; test-enforced sync with the engine)
- [ASSUMPTIONS.md](./ASSUMPTIONS.md): every adopted policy on an open question
- [RESIDUE.md](./RESIDUE.md): all 67 places of disagreement, each examined
  against the published literature, and the faults found in the engine itself

## Data & licenses

- Engine code: MIT.
- Qur'an text: [Tanzil](https://tanzil.net) Uthmani (carried intact, per Tanzil
  terms; attribution embedded in the corpus module).
- Ground truth (test-time only, not shipped):
  [cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed), CC-BY 4.0.
- Text of the other recitations: King Fahd Glorious Qurʾān Printing Complex. Not
  included and not relicensed; [what is known of its terms](./docs/riwayat/README.md#the-text).
- Poem texts (in the repository, not in the package): *Tuḥfat al-Aṭfāl* and
  *al-Jazariyyah* from Arabic Wikisource (CC BY-SA); lines of *al-Shāṭibiyyah*, a poem in
  the public domain. The books behind the seven recitations are
  [listed with their status](./docs/riwayat/README.md#sources).

## Status

Ḥafṣ is compared with an independent dataset, as told above. The seven other
recitations are compared with a separate derivation made from the books, which was
also made by an AI. [Details](./docs/riwayat/README.md#status).
