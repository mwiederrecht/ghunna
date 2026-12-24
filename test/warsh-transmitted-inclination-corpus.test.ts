import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { dhawatAlYa } from "../src/riwayat/warsh/dhawat.js";
import { warshChoices } from "../src/riwayat/warsh/tahrirat.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("names both inclinations wherever the choice is open, and each can be selected", async () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows), problems: string[] = [];
  let checked = 0;
  for (const [index, row] of rows.entries()) {
    const ref = { surah: row.sura_no, ayah: row.aya_no };
    const riwayah = { ...WARSH_AZRAQ, stricterTahrirat: false };
    const tokens = tokenize(corpus.get(ref.surah, ref.ayah)!, { profile: "kfgqpc" });
    const supplied = dhawatAlYa(tokens, { riwayah, verseRef: ref }, warshChoices(riwayah));
    if (!supplied.length) continue;
    const output = ["fath", "taqlil"].map(dhawatAlYa => annotateVerse(ref.surah, ref.ayah, {
      corpus, riwayah: { ...riwayah, dhawatAlYa: dhawatAlYa as "fath" | "taqlil" },
    }).annotations);
    for (const source of supplied.filter(a => a.rule === "dhawat-al-ya" && a.wajh?.options.length === 2)) {
      checked++;
      const same = (a: typeof source) => a.rule === source.rule && a.range[0] === source.range[0] && a.range[1] === source.range[1];
      const final = output[1]!.find(same);
      const named = final?.transmittedReadings ?? [];
      const offered = new Set(output.flatMap(annotations => annotations.filter(same).flatMap(a => a.wajh?.options ?? [])));
      for (const reading of named) if (!offered.has(reading.reading))
        problems.push(`${ref.surah}:${ref.ayah}@${source.range[0]}: ${reading.reading} unavailable`);
      for (const reading of offered) if (!named.some(r => r.reading === reading))
        problems.push(`${ref.surah}:${ref.ayah}@${source.range[0]}: ${reading} unnamed`);
    }
    if (index % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(checked).toBeGreaterThan(1000);
  expect(problems).toEqual([]);
}, 180_000);
