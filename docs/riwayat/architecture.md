# Shared recitation core

`annotateVerse(surah, ayah, { corpus, riwayah: QALUN })` uses the supplied
Madanī verse division. Qālūn is experimental. Ḥafṣ and Warsh keep their own
passes. A caller can choose `mode`, `startFresh`, a zero-based `stopAt` word
and the recitation's named parameters. A rule range is half-open in Unicode
codepoints of the returned text. Never index that text with another
edition's offsets.

## Reading contract

1. Tokenize each verse with its recitation's input profile. `boundariesFor`
   makes a stop and the following start inseparable. `readingInput` keeps
   lexical spelling, letter indices and original ranges. A reader establishes
   underlying vowels, silent carriers and lexical shaddah independently of
   treatment marks. `alignedSourceWords` can contain holes. Explicit
   `WordSpan.letterPairs` map a target word and letter to a source word and
   letter across divisions. Only fully paired target words are projected.
2. Apply word readings before resolving the junction. Use a `FarshEntry`
   with a nonempty list of poem lines, a parameter, and preferred reading
   first. Use `indexFarsh` for lexical keys or positions and `WordTableIndex`
   for positional resolvers. Qālūn's `fixed-readings.ts` groups forms with
   the same reading, and `word-tables.ts` indexes them once. A missing
   reading is an explicit `unresolved` event that blocks lookahead.
3. `resolveReading` emits a `Reading` of consonants, vowels, hamzahs, waṣl,
   tanwīn, omitted positions and boundaries. More than one sound can share
   an origin. `ReadingPass` transforms these immutable streams. The profile
   chooses the order of links, stops, changed hamzahs, inclinations and
   mergers. Use `withGreatMergers` before `withMergerPartners` to assimilate
   moving consonants under a reader's policy. The deleted vowel remains an
   omitted event. A hāʾ policy can set `linkAfterSakin` for Ibn Kathīr.
4. `annotateWithProfile` prepares neighbors with their own alignments and
   references. External partners have `source: "following"` or `"preceding"`.
   A changed second hamzah belongs to the receiving verse. Each `RulePass`
   emits only local ranges. `sharedRulePasses` supplies the ordinary families.
   Add the corresponding output pass when adding a selectable treatment.
5. `both` merges the two concrete runs. Unequal details at one range get
   `contexts`, and a rule unique to one run gets `appliesIn`. The verse API
   retains only its last tokenized verse per corpus and its two readings,
   keyed by context and parameters. An explicit alignment group bypasses
   this cache.

At a normal Qālūn sūrah boundary the verse ends in the stop form by
default. Pass `basmalah: { text, afterSurah, afterBasmalah }` to select
stop/stop, stop/join or join/join. The middle text and following verse each
have their own annotations. Before Barāʾah choose `beforeBaraa` from
`waqf`, `sakt` and `wasl`. For incoming direct waṣl use
`previousSurahWasl: true` on verse one.

## Adding a profile

This example wires an existing lexical reader, pair table, hāʾ policy and
parameters into the shared engine. The example leaves additional passes to
the reader's module.

```ts
import type { TokenizedVerse } from "../../tokenizer.js";
import { annotateWithProfile, sharedRulePasses,
  type SharedAnnotateOptions, type SharedProfile } from "../common/core.js";
import { withHaKinayah, haKinayahRules } from "../common/ha-kinayah.js";
import { withMergerPartners } from "../common/merger-reading.js";
import { stopPerformance } from "../common/stop-performance.js";
import { lexicalRules } from "../common/lexical-readings.js";
import { read, pairs, haPolicy, params } from "./reading.js";

const profile: SharedProfile = {
  inputProfile: "kfgqpc",
  read,
  transforms: [
    reading => withHaKinayah(reading, haPolicy),
    stopPerformance,
    (reading, choice) => withMergerPartners(reading, pairs, choice),
  ],
  passes: [
    ...sharedRulePasses(pairs),
    haKinayahRules,
    lexicalRules,
  ],
};

export function annotateReader(verse: TokenizedVerse,
  options: SharedAnnotateOptions = {}) {
  const riwayah = options.riwayah ?? params;
  if (riwayah.id !== params.id) throw new RangeError("Unexpected reader");
  return annotateWithProfile(verse, { ...options, riwayah }, profile);
}
```

Register the pass in `riwayat/registry.ts` and expose its parameters through
the package entry points. Test through the verse API as well as the reader.
`tools/riwayat/compare-shared.ts` compares the shared Ḥafṣ profile with
the production engine. `qalun-reading-audit.ts --all-stops --list` checks
coverage, origin ranges and independence from printed zeros at corpus scale.
