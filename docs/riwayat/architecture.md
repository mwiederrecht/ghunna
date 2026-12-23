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
exceptions are supplied through `ReadingExceptions`; printed outcome signs
are not rule inputs. Opening-letter names are expanded separately.
`mergedInto` and `mergedFrom` preserve the source partners of a merger; an
origin tagged `following` uses offsets in the following text, never offsets
in the current verse.

`runModes` constructs concrete continuation and stop readings. For `both`, it
merges those results and preserves different details as mode-specific contexts.
Current rule modules cover ordinary nūn/tanwīn and mīm, ghunnah, common
mergers, qalqalah, istiʿlāʾ, article and divine-name lām, waṣl, silence,
basic rāʾ, opening letters and some madd and stop causes.
They do not yet cover all exceptions or interactions. Madd annotations supply
counts; the original Ḥafṣ engine generally omits them, so comparisons must
show that difference explicitly rather than assume equal metadata.

The current Tanzil audit covers 6,236 verses and a stop after every word, with
no explicitly unresolved positions and no change after outcome hints are
removed. The continue/stop comparison classifies all observed span differences;
its source-backed categories include dropped hāʾ ṣilah at a stop, two ṣād/sīn
sites, divine-name lām after a linking kasrah, and alternative hāʾ stop
approaches. These checks do not establish complete phonetic accuracy or prove
that the unimplemented recitation-specific passes are present.

`withHaKinayah` and `withMimJam` are optional reading transforms followed by
their respective annotation passes. They require a recitation-supplied lexical
classifier; neither guesses pronoun membership from a written linking sign.
The transforms must run before nasal, madd and stop-performance passes. They
preserve alternative names when supplied, but complete lexical tables are
not yet implemented.
The caller may provide `followingText` and `precedingText` for connected
verses. They are resolved separately and attached as neighboring readings:
current annotations retain current-verse ranges. Stops and sakt block the
relevant junctions. A profile can provide `readFollowing` and `readPreceding`
when each neighboring verse needs a separate source alignment. Nūn, tanwīn,
mīm, mergers, qalqalah, madd and the divine name can use this context; a
corpus audit checks range locality, stops and eligible final nasals. This does
not establish every linking vowel, lexical pronoun, cross-sūrah join or
recitation-specific exception.

`withCrossHamzas`, `withInWordHamzas` and `withInclinations` accept cited
tables. The Qālūn folder currently supplies partial policies for general
hamzah patterns, bi-s-sūʾi illā, al-tawrāh, hār and anā; exceptional words and the full farsh
remain open. `qalunReading` deliberately marks words unresolved if its
independent alignment cannot establish an ordinary reading. It is not yet a
production Qālūn profile. `special-mergers.ts` applies sourced positional
choices before the merger pass; Qālūn's initial table covers yalhath dhālika
and irkab maʿanā in its own verse and word count.

`farsh.ts` indexes entries either by `(surah, ayah, word)` in the selected
recitation's own count or by a hint-free vocalized word key. Entries carry
poem lines, named readings and a parameter choice; the first reading is the
default. Recitation-specific orthographic variants require separate keys.
`tools/riwayat/reading-audit.ts` checks source coverage and reports unresolved
events; `tools/riwayat/compare-shared.ts` compares rule/range/count multisets
with `annotateVerse` in continuation and stop modes. Neither report proves
phonetic accuracy on its own.

## Adding a recitation

The following is a wiring sketch, not a complete recitation implementation.
The caller must supply and validate the correct text, resolver tables, all
needed passes, farsh and cross-verse context before registering the result.

```ts
import type { TokenizedVerse } from "../../tokenizer.js";
import type { AnnotateOptions } from "../../engine.js";
import { resolveReading } from "./resolve-reading.js";
import { nasalAnalysis } from "./nasal.js";
import { ghunnah } from "./ghunnah.js";
import { istilaa } from "./istila.js";
import { indexFarsh, type FarshEntry } from "./farsh.js";
import type { ReadingExceptions } from "./reading-exceptions.js";
import { annotateWithProfile } from "./core.js";

// Replace these with sourced data for the selected recitation.
declare const exceptions: ReadingExceptions;
declare const entries: readonly FarshEntry[];
const findFarsh = indexFarsh(entries);

export function prototype(verse: TokenizedVerse, opts: AnnotateOptions) {
  return annotateWithProfile(verse, opts, {
    inputProfile: "tanzil", // Select the input profile actually supplied.
    read: (text, input) => resolveReading(text, input, exceptions),
    passes: [istilaa, (reading) => {
      const nasal = nasalAnalysis(reading);
      return [...nasal.annotations, ...ghunnah(reading, nasal.mergedTargets)];
    }], // Add the other validated passes and findFarsh at each word.
  });
}
```

Add focused positive, near-miss, stop and start tests, then run corpus
invariants and a rule-by-rule comparison. Treat printed signs as external
evidence only. Report unsupported cases and source disagreements explicitly.
