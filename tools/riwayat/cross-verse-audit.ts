/** Cross-verse range and stop invariants over every intra-sūrah junction. */
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { tokenize } from "../../src/tokenizer.js";
import { annotateShared } from "../../src/riwayat/common/core.js";
import { HAFS_SHATIBIYYAH } from "../../src/riwayah.js";
import { MEEM, NOON } from "../../src/chars.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { resolveReading } from "../../src/riwayat/common/resolve-reading.js";
import { nextConsonant } from "../../src/riwayat/common/reading-rules.js";

const verses = CORPUS_LINES.split("\n").filter(Boolean).map((row) => {
  const [surah, ayah, ...text] = row.split("|");
  return { surah: Number(surah), ayah: Number(ayah), text: text.join("|") };
});
const began = Date.now(), categories = new Map<string, number>();
let junctions = 0, changed = 0, nasalEndings = 0;
const nasal = new Set(["izhar-halqi", "idgham-bighunnah", "idgham-bila-ghunnah", "iqlab", "ikhfa-haqiqi", "izhar-mutlaq", "izhar-shafawi", "ikhfa-shafawi", "idgham-shafawi"]);
function read(text: string) { const tokens = tokenize(text); return resolveReading(text, readingInput(tokens, boundariesFor(tokens, {}, "continue"))); }
for (let i = 0; i + 1 < verses.length; i++) {
  const verse = verses[i]!, following = verses[i + 1]!;
  if (verse.surah !== following.surah) continue;
  const tokens = tokenize(verse.text), ref = { surah: verse.surah, ayah: verse.ayah };
  const linked = annotateShared(tokens, { verseRef: ref, followingText: following.text });
  const unlinked = annotateShared(tokens, { verseRef: ref });
  const stopped = annotateShared(tokens, { verseRef: ref, followingText: following.text, mode: "stop" });
  const plainStop = annotateShared(tokens, { verseRef: ref, mode: "stop" });
  if (JSON.stringify(stopped) !== JSON.stringify(plainStop)) throw new Error(`Stop changed at ${ref.surah}:${ref.ayah}`);
  const size = [...verse.text].length;
  if (linked.some((a) => a.range[0] < 0 || a.range[0] >= a.range[1] || a.range[1] > size)) throw new Error(`Nonlocal range at ${ref.surah}:${ref.ayah}`);
  const sakt = HAFS_SHATIBIYYAH.saktSites.filter((site) => site.surah === verse.surah && site.ayah === verse.ayah).map((site) => site.afterWord);
  const reading = { ...read(verse.text), following: read(following.text), saktAfterWord: new Set(sakt) };
  let last = reading.items.length - 1;
  while (last >= 0 && ["verse-boundary", "word-boundary", "omitted"].includes(reading.items[last]!.kind)) last--;
  const end = reading.items[last], next = nextConsonant(reading, last);
  if (end && next && !next.crossedWasl && !next.crossedSakt && (end.kind === "tanwin" ||
      end.kind === "consonant" && !end.opening && end.sakin && !end.geminated && (end.base === NOON || end.base === MEEM))) {
    const matches = linked.filter((a) => nasal.has(a.rule) && a.range[0] === end.origin.range[0] && a.range[1] === end.origin.range[1]);
    if (matches.length !== 1) throw new Error(`Expected one cross-verse nasal rule at ${ref.surah}:${ref.ayah}; got ${matches.length}`);
    nasalEndings++;
  }
  const key = (a: (typeof linked)[number]) => `${a.rule}:${a.range.join(":")}:${a.counts ?? ""}`;
  const old = new Set(unlinked.map(key));
  const added = linked.filter((a) => !old.has(key(a)));
  if (added.length) changed++;
  for (const annotation of added) categories.set(annotation.rule, (categories.get(annotation.rule) ?? 0) + 1);
  junctions++;
}
console.log(JSON.stringify({ junctions, nasalEndings, changed, categories: Object.fromEntries(categories), elapsedMs: Date.now() - began }, null, 2));
