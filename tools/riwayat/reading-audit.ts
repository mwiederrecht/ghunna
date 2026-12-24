/** Whole Tanzil corpus audit of the shared resolver; prints counts, not text. */
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { resolveReading } from "../../src/riwayat/common/resolve-reading.js";

const reasons = new Map<string, number>();
const examples = new Map<string, string[]>();
const stems = new Map<string, number>();
const started = Date.now();
let verses = 0, words = 0, reads = 0;
let hintInvariantVerses = 0, zeroInvariantVerses = 0;
const zeroDependentExamples: string[] = [];
const outcomeMarks = new Set([0x0653, 0x06e2, 0x06ed, 0x06ea, 0x06ec, 0x06eb, 0x06dc, 0x06e3]);
function signature(reading: ReturnType<typeof resolveReading>): string {
  const origin = (o: { word: number; letter: number }) => ({ word: o.word, letter: o.letter });
  return JSON.stringify(reading.items.map((item) => {
    if (!("origin" in item)) return item;
    return { ...item, origin: origin(item.origin),
      ...("mergedInto" in item && item.mergedInto ? { mergedInto: origin(item.mergedInto) } : {}),
      ...("mergedFrom" in item && item.mergedFrom ? { mergedFrom: item.mergedFrom.map(origin) } : {}),
      ...(item.kind === "vowel" && item.governingOrigin ? { governingOrigin: origin(item.governingOrigin) } : {}) };
  }));
}
for (const row of CORPUS_LINES.split("\n")) {
  if (!row) continue;
  const first = row.indexOf("|"), second = row.indexOf("|", first + 1);
  const ref = row.slice(0, second), text = row.slice(second + 1);
  const tokens = tokenize(text);
  verses++; words += tokens.words.length;
  const stripped = [...text].filter((ch) => !outcomeMarks.has(ch.codePointAt(0)!)).join("");
  const strippedTokens = tokenize(stripped);
  const originalReading = resolveReading(text, readingInput(tokens, boundariesFor(tokens, {}, "continue")));
  const strippedReading = resolveReading(stripped, readingInput(strippedTokens, boundariesFor(strippedTokens, {}, "continue")));
  if (signature(originalReading) !== signature(strippedReading)) throw new Error(`Outcome hint changed the reading at ${ref}`);
  hintInvariantVerses++;
  const withoutZeros = [...text].filter((ch) => ch.codePointAt(0) !== 0x06df && ch.codePointAt(0) !== 0x06e0).join("");
  const zeroTokens = tokenize(withoutZeros);
  const zeroReading = resolveReading(withoutZeros, readingInput(zeroTokens, boundariesFor(zeroTokens, {}, "continue")));
  if (signature(originalReading) === signature(zeroReading)) zeroInvariantVerses++;
  else if (zeroDependentExamples.length < 5) zeroDependentExamples.push(ref);
  const variants: Array<readonly ["continue" | "stop", { startFresh?: boolean; stopAt?: number }]> = [
    ["continue", {}], ["stop", {}], ["continue", { startFresh: true }],
    ...tokens.words.map((word) => ["continue", { stopAt: word.index }] as const),
  ];
  for (const [mode, opts] of variants) {
    const result = resolveReading(text, readingInput(tokens, boundariesFor(tokens, opts, mode)));
    const covered = new Set<string>();
    for (const item of result.items) {
      if (!("origin" in item)) continue;
      const { word, letter, range } = item.origin;
      const source = tokens.words[word]?.letters[letter];
      if (!source || source.start !== range[0] || source.end !== range[1]) throw new Error(`Invalid origin at ${ref}`);
      covered.add(`${word}:${letter}`);
      if (item.kind === "unresolved") {
        reasons.set(item.reason, (reasons.get(item.reason) ?? 0) + 1);
        const refs = examples.get(item.reason) ?? [];
        const where = `${ref}:${word}`;
        if (refs.length < 25 && !refs.includes(where)) refs.push(where);
        examples.set(item.reason, refs);
        const stem = tokens.words[word]!.letters.slice(0, 4).map((letter) => String.fromCodePoint(letter.base)).join("");
        stems.set(stem, (stems.get(stem) ?? 0) + 1);
      }
    }
    const expected = tokens.words.reduce((n, word) => n + word.letters.length, 0);
    if (covered.size !== expected) throw new Error(`Missing source position at ${ref}`);
    reads++;
  }
}
if (verses !== 6236) throw new Error(`Unexpected verse count ${verses}`);
console.log(JSON.stringify({ verses, words, reads, hintInvariantVerses, zeroInvariantVerses, zeroDependentExamples, elapsedMs: Date.now() - started, unresolved: Object.fromEntries(reasons), examples: Object.fromEntries(examples), stems: Object.fromEntries([...stems].sort((a, b) => b[1] - a[1]).slice(0, 25)) }, null, 2));
if (reasons.size || zeroInvariantVerses !== verses) process.exitCode = 1;
