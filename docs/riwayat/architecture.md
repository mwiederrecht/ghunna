# Shared recitation core

The shared reader is **experimental and incomplete**. Qālūn is registered as an
experimental profile, and Ḥafṣ continues to use its existing engine. A reading
can contain `unresolved` events; some fresh-start vowels, cross-verse
junctions, merger realizations and rule families are not yet established.

## Data flow

`tokenize` retains original half-open codepoint ranges. `readingInput` makes a
hint-free stream of positions and boundaries. `boundariesFor` adds stops and
utterance starts; a stop makes the following word a start. `resolveReading`
turns that stream into `Reading` events (`phonology.ts`): consonants, short and
long vowels, hamzah, tanwīn, waṣl, omitted positions and explicit uncertainty.
Each sound carries its word index, letter index and source range. Lexical
exceptions are supplied through `ReadingExceptions`. Ordinary outcome hints
and printed zero signs are not rule inputs. `readingInput` clears the zeros;
the Ḥafṣ carrier policy derives their effects from lexical forms and, for
the two *qawārīrā* words, their neighboring words. The Qālūn reader uses its
own partial carrier policies. Opening-letter names are expanded separately.
The base reader still represents small wāw/yāʾ characters as positions.
Qālūn's `prepareHaLinks` makes a written hāʾ link a silent placeholder until
the lexical and junction policies derive its sound. A potentially linking
final hāʾ whose lexical identity is unknown is an explicit `ha-lexeme`
event; known root hāʾs and joins before waṣl are handled separately. The
Qālūn hāʾ-link removal audit checks all 2,153 printed links in 1,547 verses
without changing the resulting sounds. The Ḥafṣ reader and mīm-link handling
still need a full audit with link characters
removed. The core is therefore not yet proven independent of every printed
recitation sign.
`mergedInto` and `mergedFrom` preserve the source partners of a merger; an
origin tagged `following` uses offsets in the following text, never offsets
in the current verse. Long vowels identify their carrier where it is known;
an omitted waṣl records its possible fresh-start vowel so a junction can
select the recitation's helping vowel. In an incomplete ṭāʾ–tāʾ merger,
`Merger.retainedQuality` and the following consonant's `retainedQualities`
record the retained iṭbāq (Ghayth al-Nafʿ, at *basaṭta* and *aḥaṭtu*).
Article classification is lexical and does not require the printed sukūn or
assimilation shaddah; it excludes the root lām of identified Form VIII verbs.
`wasl-verb-vowel.ts` holds the shared, currently incomplete list of original
and temporary ḍammah stems used to determine a verb's fresh-start vowel;
recitations can supply their own policy for forms outside it.

`runModes` constructs concrete continuation and stop readings. For `both`, it
merges those results and preserves different details as mode-specific contexts.
Current rule modules cover ordinary nūn/tanwīn and mīm, ghunnah, common
mergers, qalqalah, istiʿlāʾ, article and divine-name lām, waṣl, silence,
basic rāʾ, opening letters and some madd and stop causes.
They do not yet cover all exceptions or interactions. Madd annotations supply
counts; the original Ḥafṣ engine generally omits them, so comparisons must
show that difference explicitly rather than assume equal metadata.

The current Tanzil audit covers 6,236 verses and a stop after every word, with
no explicitly unresolved positions and no change after ordinary outcome hints
or printed zero signs are removed. The external zero-evidence audit classifies
all 4,054 printed silence marks independently, and records seven additional
unmarked *anā* alifs before waṣl. The continue/stop comparison checks 90,353
readings including a stop after every word and classifies observed span differences;
its source-backed categories include dropped hāʾ ṣilah at a stop, two ṣād/sīn
sites, divine-name lām after a linking kasrah, and alternative hāʾ stop
approaches, a sounded alif maqṣūrah at some stops, and a sun-article lām
coalesced with the lexical lām in words such as *al-layl*. The legacy engine also labels the root lām of *yuḍlilhu* as an
article; this is recorded separately. These checks do not establish complete phonetic accuracy or prove
that the unimplemented recitation-specific passes are present.

`withFeminineOpenTaStop` applies the recitation's `feminineOpenTaStop` choice
to the sourced open-tāʾ feminine families, including *raḥmat*, *niʿmat*,
*imraʾat*, *sunnat* and *baqiyyat*. Qālūn and the default
Ḥafṣ profile retain tāʾ; a profile that transmits hāʾ can select it before stop
performance is resolved. That hāʾ realization is present in `Reading`; the
public rule catalog does not yet have a distinct label for it.
`hafsSalasilStop` records the two Ḥafṣ stops on *salāsilā* in preferred order;
Qālūn instead has tanwīn in connection and ʿiwaḍ at a stop at that word and
both *qawārīrā* sites. `linking-sakin.ts` identifies several intrinsic sākin
particles whose written connecting vowel is dropped when stopping. The
classifier is not yet a complete morphological inventory.

`withHaKinayah` and `withMimJam` are optional reading transforms followed by
their respective annotation passes. They require a recitation-supplied lexical
classifier; neither guesses pronoun membership from a written linking sign.
The transforms must run before nasal, madd and stop-performance passes. They
preserve alternative names when supplied, but complete lexical tables are
not yet implemented. `isFunctionWordPronominalHa` independently identifies
common prepositional and particle suffixes, leaving root-final hāʾ outside
that table untouched. `PRONOMINAL_MIM` recognizes the common plural suffixes
from their sounds and excludes dual endings and moving root-final mīm.
The caller may provide `followingText` and `precedingText` for connected
verses. They are resolved separately and attached as neighboring readings:
current annotations retain current-verse ranges. Stops and sakt block the
relevant junctions. `SharedAnnotateOptions` also accepts `alignedFollowingWords`
and `alignedPrecedingWords`; the corresponding alignment is passed only to
that neighbor's reader. A profile can instead supply `readFollowing` and
`readPreceding`. Nūn, tanwīn,
mīm, mergers, qalqalah, madd and the divine name can use this context; a
corpus audit checks range locality, stops and eligible final nasals. This does
not establish every linking vowel, lexical pronoun, cross-sūrah join or
recitation-specific exception. The Āl ʿImrān opening junction supplies the
two lengths of mīm and its helping fatḥah before the divine name.

`withCrossHamzas`, `withInWordHamzas` and `withInclinations` accept cited
tables. The Qālūn folder currently supplies partial policies for general
hamzah patterns, bi-s-sūʾi illā, ʿādan al-ūlā, al-tawrāh, hār, anā,
selected hāʾ words, reduced vowels and yāʾ readings. Exceptional words and
the full farsh remain open. `qalunReading` marks words unresolved if its
independent alignment cannot establish an ordinary reading or a final hāʾ
could link but its lexical identity is unknown. `qalun/engine.ts`
composes the currently implemented transforms and `sharedRulePasses`; the
registered profile remains experimental while unresolved words remain.
`annotateVerse` supplies the selected corpus's aligned neighboring words to the
shared entry point, so connected verse boundaries can be read in both directions.
Ordinary aligned-word reconstruction lives in `qalun/align-word.ts`; the
reader composes it with separately indexed, source-cited word tables.
`special-mergers.ts` applies sourced positional
choices before the merger pass; Qālūn's initial table covers yalhath dhālika
and irkab maʿanā in its own verse and word count.

The selected scope is al-Shāṭibiyyah through Abū Nashīṭ. Al-Wāfī on line 111
gives Qālūn both plural-mīm connection and sukūn; Ibn Barrī's *al-Durar*,
line 48, describes sukūn. The code follows the requested Shāṭibiyyah reading;
the reason for the difference in scope between those descriptions has not
been established here. Ibn Barrī line 55 also explicitly gives the
demonstrative hāʾ of *hādhihi* its connection before a moving sound, and
lines 96–97 corroborate the special *bi-s-sūʾi illā* readings.

`farsh.ts` indexes entries either by `(surah, ayah, word)` in the selected
recitation's own count or by a hint-free vocalized word key. Entries carry
poem lines, named readings and a parameter choice; the first reading is the
default. A resolver can retain selected and available named lexical readings
in `Reading.farshReadings`, including a source range and poem lines, without
inventing a tajwīd rule id for an ordinary word change. Recitation-specific
orthographic variants require separate keys. `farshWordKey` ignores initial
shaddah, which may merely mark a merger from the preceding word; internal
doubling remains part of the key. Qālūn's positional tables are
pre-indexed by its own `(surah, ayah)` in `qalun/word-index.ts`, including
multiple entries for one verse. Its cited-word reader explicitly uses
`QALUN_READING_EXCEPTIONS`, so it cannot inherit Ḥafṣ-only lexical imālah,
hamzah or consonant substitutions from the default reader.
`withYaat` changes the resolved sound from a cited policy, and
`lexicalRules` renders its named choices; reduced-vowel choices remain in the
reading where the public annotation catalog lacks a dedicated rule id.
`tools/riwayat/reading-audit.ts` checks source coverage and reports unresolved
events; `tools/riwayat/compare-shared.ts` compares rule/range/count multisets
with `annotateVerse` in continuation and stop modes. Neither report proves
phonetic accuracy on its own. The Qālūn alignment and madd-evidence audits
report remaining unresolved words and compare derived causes with printed
marks only after deriving the reading.

When the independent implementations are proven equivalent, candidates to
move out of the Warsh engine are the general naql transform, reusable
orthographic and stem classifiers, stop and opening-letter mechanics, and
rule-family policies for madd, inclination and lām/rāʾ. Warsh-specific
exceptions, source locations and permissible alternatives should remain in
Warsh tables. No Warsh code is changed by this package.

## Adding a recitation

The following is a wiring sketch, not a complete recitation implementation.
The caller must supply and validate the correct text, resolver tables, all
needed passes, farsh and cross-verse context before registering the result.

```ts
import type { TokenizedVerse } from "../../tokenizer.js";
import type { AnnotateOptions } from "../../engine.js";
import { annotateWithProfile, sharedRulePasses } from "./core.js";
import { resolveReading } from "./resolve-reading.js";
import type { MergerPair } from "./mergers.js";
import { farshWordKey, indexFarsh, type FarshEntry } from "./farsh.js";
import type { Reading } from "./phonology.js";
import type { ReadingExceptions } from "./reading-exceptions.js";

// Supply source-checked policies, entries, and a lexical sound transform.
declare const exceptions: ReadingExceptions;
declare const entries: readonly FarshEntry[];
declare const pairs: readonly MergerPair[];
declare function applyFarsh(reading: Reading,
  sites: readonly { word: number; entry: FarshEntry }[],
  options: AnnotateOptions): Reading;
const findFarsh = indexFarsh(entries);

export function prototype(verse: TokenizedVerse, opts: AnnotateOptions) {
  if (!opts.verseRef) throw new Error("This profile needs its own verse reference");
  const { surah, ayah } = opts.verseRef;
  const sites = verse.words.flatMap((word) =>
    findFarsh({ surah, ayah, word: word.index, key: farshWordKey(word) })
      .map((entry) => ({ word: word.index, entry })));
  return annotateWithProfile(verse, opts, {
    inputProfile: "tanzil", // Select the supplied text's encoding.
    read: (text, input, options) =>
      applyFarsh(resolveReading(text, input, exceptions), sites, options),
    passes: sharedRulePasses(pairs), // Add validated recitation-specific passes.
  });
}
```

Add focused positive, near-miss, stop and start tests, then run corpus
invariants and a rule-by-rule comparison. Treat printed signs as external
evidence only. Report unsupported cases and source disagreements explicitly.
