import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { dhawatAlYa } from "../src/riwayat/warsh/dhawat.js";
import { raAlifTaqlil } from "../src/riwayat/warsh/ra-taqlil.js";
import { warshChoices } from "../src/riwayat/warsh/tahrirat.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("preserves rule-supplied inclination evidence and exercises both named choices", async () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows), problems: string[] = [];
  let checked = 0, raChecked = 0;
  for (const [index, row] of rows.entries()) {
    const ref = { surah: row.sura_no, ayah: row.aya_no };
    const riwayah = { ...WARSH_AZRAQ, stricterTahrirat: false };
    const tokens = tokenize(corpus.get(ref.surah, ref.ayah)!, { profile: "kfgqpc" });
    const supplied = dhawatAlYa(tokens, { riwayah, verseRef: ref }, warshChoices(riwayah));
    const raSupplied = raAlifTaqlil(tokens, { riwayah, verseRef: ref }).filter(a => a.transmittedReadings);
    if (!supplied.length && !raSupplied.length) continue;
    const output = ["fath", "taqlil"].map(dhawatAlYa => annotateVerse(ref.surah, ref.ayah, {
      corpus, riwayah: { ...riwayah, dhawatAlYa: dhawatAlYa as "fath" | "taqlil" },
    }).annotations);
    for (const source of supplied.filter(a => a.rule === "dhawat-al-ya" && a.transmittedReadings)) {
      checked++;
      const same = (a: typeof source) => a.rule === source.rule && a.range[0] === source.range[0] && a.range[1] === source.range[1];
      const final = output[1]!.find(same);
      if (JSON.stringify(final?.transmittedReadings) !== JSON.stringify(source.transmittedReadings))
        problems.push(`${ref.surah}:${ref.ayah}@${source.range[0]}: rule evidence changed or lost`);
      const offered = new Set(output.flatMap(annotations => annotations.filter(same).flatMap(a => a.wajh?.options ?? [])));
      for (const reading of source.transmittedReadings!) if (!offered.has(reading.reading))
        problems.push(`${ref.surah}:${ref.ayah}@${source.range[0]}: ${reading.reading} unavailable`);
      for (const reading of offered) if (!source.transmittedReadings!.some(r => r.reading === reading))
        problems.push(`${ref.surah}:${ref.ayah}@${source.range[0]}: ${reading} unnamed`);
    }
    for (const source of raSupplied) {
      raChecked++;
      const final = output[1]!.find(a => a.rule === source.rule && a.range[0] === source.range[0] && a.range[1] === source.range[1]);
      if (JSON.stringify(final?.transmittedReadings) !== JSON.stringify(source.transmittedReadings))
        problems.push(`${ref.surah}:${ref.ayah}@${source.range[0]}: rāʾ rule evidence changed or lost`);
    }
    if (index % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(checked).toBeGreaterThan(1000);
  expect(raChecked).toBeGreaterThan(0);
  expect(problems).toEqual([]);
}, 180_000);
