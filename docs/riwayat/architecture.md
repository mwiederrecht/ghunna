# Shared recitation core

The shared reader is **experimental and incomplete**. It is not registered for
Qālūn, and Ḥafṣ continues to use its existing engine. In particular, a reading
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
are not rule inputs. The Tanzil adapter still forwards the two printed zero
signs as `silent`; replacing those with independently sourced spelling and
lexical policies is outstanding. The Qālūn reader clears those flags and
uses its own partial carrier policies. Opening-letter names are expanded separately.
`mergedInto` and `mergedFrom` preserve the source partners of a merger; an
origin tagged `following` uses offsets in the following text, never offsets
in the current verse. Long vowels identify their carrier where it is known;
an omitted waṣl records its possible fresh-start vowel so a junction can
select the recitation's helping vowel.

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
are removed. The audit separately measures the remaining dependence on Tanzil
zero signs. The continue/stop comparison classifies all observed span differences;
its source-backed categories include dropped hāʾ ṣilah at a stop, two ṣād/sīn
sites, divine-name lām after a linking kasrah, and alternative hāʾ stop
approaches. These checks do not establish complete phonetic accuracy or prove
that the unimplemented recitation-specific passes are present.

`withFeminineOpenTaStop` applies the recitation's `feminineOpenTaStop` choice
to the currently sourced open-tāʾ feminine lexemes. Its table presently covers
*raḥmat*, *niʿmat* and *baqiyyat*, not every such word. Qālūn and the default
Ḥafṣ profile retain tāʾ; a profile that transmits hāʾ can select it before stop
performance is resolved. That hāʾ realization is present in `Reading`; the
public rule catalog does not yet have a distinct label for it.

`withHaKinayah` and `withMimJam` are optional reading transforms followed by
their respective annotation passes. They require a recitation-supplied lexical
classifier; neither guesses pronoun membership from a written linking sign.
The transforms must run before nasal, madd and stop-performance passes. They
preserve alternative names when supplied, but complete lexical tables are
not yet implemented. `PRONOMINAL_MIM` recognizes the common plural suffixes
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
the full farsh remain open. `qalunReading` deliberately marks words unresolved if its
independent alignment cannot establish an ordinary reading. It is not yet a
production Qālūn profile. `qalun/engine.ts` composes the currently implemented
transforms and `sharedRulePasses` for corpus evaluation, but remains outside
the public registry while unresolved words and neighbor inputs remain open.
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
orthographic variants require separate keys.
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
import { resolveReading } from "./resolve-reading.js";
import { sharedRulePasses } from "./core.js";
import type { MergerPair } from "./mergers.js";
import { indexFarsh, type FarshEntry } from "./farsh.js";
import type { ReadingExceptions } from "./reading-exceptions.js";
import { annotateWithProfile } from "./core.js";

// Replace these with sourced data for the selected recitation.
declare const exceptions: ReadingExceptions;
declare const entries: readonly FarshEntry[];
declare const pairs: readonly MergerPair[];
const findFarsh = indexFarsh(entries);

export function prototype(verse: TokenizedVerse, opts: AnnotateOptions) {
  return annotateWithProfile(verse, opts, {
    inputProfile: "tanzil", // Select the input profile actually supplied.
    read: (text, input) => resolveReading(text, input, exceptions),
    passes: sharedRulePasses(pairs), // Add the validated recitation passes.
  });
}
```

Add focused positive, near-miss, stop and start tests, then run corpus
invariants and a rule-by-rule comparison. Treat printed signs as external
evidence only. Report unsupported cases and source disagreements explicitly.
