/** Build context-based evidence from Tanzil, independently of KFGQPC signs.
 * A context is emitted only when its consonant skeleton has both initial
 * hamzah classes and that neighbouring context is unambiguous in Tanzil. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, HAMZA_FAMILY } from "../../src/chars.js";
import { tokenize, type Word } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
type Item = { surah: string; word: Word; kind: "wasl" | "qat" | undefined };
const items: Item[] = [], forms = new Map<string, Set<string>>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const [surah, , text] = line.split("|"); if (!surah || !text) continue;
  for (const word of tokenize(text).words) {
    const first = word.letters[0];
    const kind = first?.base === HAMZAT_WASL ? "wasl" : first && HAMZA_FAMILY.has(first.base) ? "qat" : undefined;
    items.push({ surah, word, kind });
    if (kind) { const key = tanwinSkeleton(word), set = forms.get(key) ?? new Set<string>(); set.add(kind); forms.set(key, set); }
  }
}
const maps = new Map<string, Set<string>>();
for (let i = 0; i < items.length; i++) {
  const item = items[i]!, key = tanwinSkeleton(item.word);
  if (!item.kind || forms.get(key)?.size !== 2) continue;
  const before = items[i-1], after = items[i+1];
  const prev = before?.surah === item.surah ? tanwinSkeleton(before.word) : "";
  const next = after?.surah === item.surah ? tanwinSkeleton(after.word) : "";
  for (const k of [`${prev}|${key}|${next}`, `${prev}|${key}|`, `|${key}|${next}`]) {
    const set = maps.get(k) ?? new Set<string>(); set.add(item.kind); maps.set(k, set);
  }
}
const entries = [...maps].filter(([, set]) => set.size === 1).sort(([a],[b]) => a.localeCompare(b)).map(([key,set]) => `  [${JSON.stringify(key)}, ${JSON.stringify([...set][0])}],`);
if (process.argv.includes("--write")) writeFileSync("src/riwayat/warsh/wasl-context-lexicon.ts", `/** Unambiguous contexts for homographs, derived from Tanzil; see tools/riwayat/wasl-context-study.ts. */\nexport const WASL_CONTEXT_FORMS: ReadonlyMap<string, "wasl" | "qat"> = new Map([\n${entries.join("\n")}\n]);\n`);
console.log(JSON.stringify({ ambiguousForms: [...forms.values()].filter(s => s.size === 2).length, contexts: entries.length }));
