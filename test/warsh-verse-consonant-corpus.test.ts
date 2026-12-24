import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows) : undefined;

it.skipIf(!corpus)("preserves small consonant mergers and clear pronunciations across every verse join", async () => {
  const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const, maliyahHa: "idgham" as const };
  const rules = new Set(["idgham-mithlayn", "idgham-riwayah", "izhar-riwayah"]);
  const failures: string[] = [];
  let checked = 0;
  for (const [i, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
    if (i % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
    const text = corpus!.get(surah, ayah)!, following = corpus!.get(surah, ayah + 1) ?? corpus!.get(surah + 1, 1);
    if (!following) continue;
    const word = tokenize(text, { profile: "kfgqpc" }).words.at(-1)!;
    const first = tokenize(following, { profile: "kfgqpc" }).words[0]!.letters[0]!;
    const offset = [...text].length + 1;
    const combined = annotate(`${text} ${following}`, { riwayah, verseRef: { surah, ayah } });
    const contacts = combined.filter(a => rules.has(a.rule) && a.range[0] >= word.start && a.range[0] < word.end && a.range[1] >= offset + first.end);
    if (!contacts.length) continue;
    const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
    const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
    for (const contact of contacts) {
      checked++;
      if (!joined.annotations.some(a => a.rule === contact.rule && a.range[0] === contact.range[0] && a.idghamFamily === contact.idghamFamily) && failures.length < 30)
        failures.push(`${surah}:${ayah} missing ${contact.rule}`);
      if (stopped.annotations.some(a => a.rule === contact.rule && a.range[0] === contact.range[0] && a.waqfDependent) && failures.length < 30)
        failures.push(`${surah}:${ayah} stop ${contact.rule}`);
    }
  }
  console.log(`Checked ${checked} small-consonant contacts against continuous text`);
  expect(checked).toBeGreaterThan(0);
  expect(failures).toEqual([]);
}, 600000);
