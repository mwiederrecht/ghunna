import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows) : undefined;
const family = new Set(["idgham-bighunnah", "idgham-bila-ghunnah", "ikhfa-haqiqi", "iqlab", "izhar-halqi", "idgham-shafawi", "ikhfa-shafawi", "izhar-shafawi"]);

it.skipIf(!corpus)("keeps incoming consonant rules when a stop follows the first word throughout the corpus", async () => {
  const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
  let checked = 0;
  const failures: string[] = [];
  for (const [i, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
    if (i % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
    if (surah === 1 && ayah === 1) continue;
    const options = { corpus: corpus!, riwayah, ...(ayah === 1 ? { previousSurahWasl: true } : {}) };
    const normal = annotateVerse(surah, ayah, options);
    const first = tokenize(normal.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
    const incoming = normal.annotations.filter(a => a.range[0] === first.start && family.has(a.rule) && a.derivation.startsWith("At the start of this verse:"));
    if (!incoming.length) continue;
    const stopped = annotateVerse(surah, ayah, { ...options, stopAt: 0 });
    for (const annotation of incoming) {
      checked++;
      if (!stopped.annotations.some(a => a.rule === annotation.rule && a.range[0] === first.start && a.derivation === annotation.derivation) && failures.length < 30)
        failures.push(`${surah}:${ayah} ${annotation.rule}`);
    }
  }
  console.log(`Checked ${checked} incoming first-letter rules against stopAt: 0`);
  expect(checked).toBeGreaterThan(500);
  expect(failures).toEqual([]);
}, 600000);

it.skipIf(!corpus)("agrees with the preceding verse for source-projected initial naql under both kitābiyah choices", async () => {
  let checked = 0;
  const failures: string[] = [];
  for (const kitabiyahHa of ["sukun", "naql"] as const) {
    const riwayah = { ...WARSH_AZRAQ, kitabiyahHa, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    for (const [i, row] of rows.entries()) {
      if (i % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const { sura_no: surah, aya_no: ayah } = row;
      if (i === 0) continue;
      const options = { corpus: corpus!, riwayah, ...(ayah === 1 ? { previousSurahWasl: true } : {}) };
      const current = annotateVerse(surah, ayah, options);
      const first = tokenize(current.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
      const projected = current.annotations.filter(a => a.rule === "naql" && a.range[0] === first.start &&
        (a.derivation.startsWith("At the start of this verse:") || a.derivation.includes("preceding verse") || a.derivation.includes("aligned source form")));
      if (!projected.length) continue;
      const previousRow = rows[i - 1]!;
      const prior = annotateVerse(previousRow.sura_no, previousRow.aya_no, { corpus: corpus!, riwayah });
      const last = tokenize(prior.text, { profile: "kfgqpc" }).words.at(-1)!;
      checked++;
      if (!prior.annotations.some(a => a.rule === "naql" && a.range[0] >= last.start && a.range[0] < last.end) && failures.length < 30)
        failures.push(`${surah}:${ayah} ${kitabiyahHa}`);
    }
  }
  console.log(`Checked ${checked} initial naql projections against the preceding word`);
  expect(checked).toBeGreaterThan(100);
  expect(failures).toEqual([]);
}, 600000);
