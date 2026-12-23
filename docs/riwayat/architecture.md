# Shared recitation core contract

This describes the intended interface while the core is being built; an
interface or rule is not supported merely because it is listed here.

Available foundations are `common/boundaries.ts`, `common/modes.ts`,
`common/reading-input.ts`, `common/phonology.ts`, and `common/farsh.ts`.
The source-position stream is not yet a resolved phonological reading, and
the phonological types and pass composition do not yet implement most rule
families below. `common/istila.ts` annotates resolved elevated consonants; no
Qālūn annotation pass is registered yet.

## Input and reading

The input is a `TokenizedVerse` and a recitation parameter set. Every source
range is a half-open **codepoint** range into the original verse, including
when a letter is represented by a carrier and combining marks. A reading is an
ordered stream of sounds and word/verse boundaries. Each sound records its
origin (word and letter indices and source range); consonants, short and long
vowels, hamzah and its treatment, gemination, tanwīn, waṣl and the article
must remain distinguishable. The stream must represent uncertainty explicitly
where spelling and supplied lexical information do not determine a reading.
Printed outcome hints are evidence for tests, never rule inputs.

A reading is constructed for continuation or a stop, with an optional stop
after any word and a fresh start at the first word. A stop also makes the next
word an utterance start. Cross-verse context is explicit; missing context must
not be inferred. `both` merges independent continuation and stop results,
preserving differing explanations and choices, rather than running a third
interpretation.

`boundariesFor` constructs a concrete boundary set and rejects invalid word
indices. `runModes` invokes the supplied pass once per concrete mode;
`mergeReadings` keeps separate context details even when rule and range match.
`readingInput` strips the tokenizer's hint fields before subsequent passes.
`Sound` includes an `unresolved` variant so unknown readings are not silently
promoted to certain pronunciations.

## Passes and data

Passes consume the reading and immutable recitation data and return ordinary
`Annotation`s, retaining source ranges, citations and selected alternatives.
Context-changing treatments precede rules that depend on their sounds;
competing madd causes are resolved by strength before durations are assigned.
The intended families are nūn/tanwīn, mīm and ghunnah; qalqalah, istiʿlāʾ,
article and divine-name lām, rāʾ and small mergers; madd and stop treatments;
waṣl, hāʾ al-kināyah, mīm al-jamʿ, hamzah, yāʾ, inclination and surah joins.
Parameters and cited tables describe lengths, eligible patterns and
recitation-specific alternatives. A farsh entry identifies its location,
poem line, named alternatives (preferred first), and the parameter selecting
each; it must not silently choose an undocumented reading.

## Adding a recitation

Supply a parameter set, cited treatment and farsh tables, and a thin registered
pass using the shared reading and passes. The caller supplies the corresponding
corpus; alignment is evidence and lexical context, not an alternative source of
printed outcome signs. Add focused positive, near-miss, stop and start tests,
then run corpus invariants and compare against printed signs as external
evidence. Compare a Ḥafṣ configuration rule by rule against the existing Ḥafṣ
engine over its corpus, explaining every discrepancy; Ḥafṣ retains its own
engine. Unimplemented rules and unresolved source disagreements must be
reported explicitly rather than presented as verified readings.
