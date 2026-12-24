import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const tests: { key: keyof RiwayahParams; value: string | number | boolean; rules: string[]; counted: string; expected: number }[] = [
  // The two interrogative first alifs have their own hamzah rule, not an
  // additional ordinary badal (al-Budūr, Yūnus; Ghayth pp. 289–296).
  { key: "maddBadal", value: 2, rules: ["madd-badal", "madd-lin-mahmuz", "hamzatayn-kalimatayn"], counted: "madd-badal", expected: 1775 },
  // With a short first āl-āna vowel, Ghayth pp. 293–294 allows only a
  // short second vowel; changing ordinary badal 4→6 no longer changes its
  // option list at either Yūnus site (warsh-alan-options.test.ts).
  { key: "maddBadal", value: 6, rules: ["madd-badal", "madd-lin-mahmuz", "hamzatayn-kalimatayn"], counted: "madd-badal", expected: 1773 },
  { key: "maddLinMahmuz", value: 6, rules: ["madd-lin-mahmuz"], counted: "madd-lin-mahmuz", expected: 297 },
  { key: "dhawatAlYa", value: "fath", rules: ["dhawat-al-ya", "taqlil", "fath-ra", "ra-tarqiq", "ra-tafkhim", "lam-tarqiq", "lam-taghliz"], counted: "dhawat-al-ya", expected: 1102 /* alif after rāʾ (usārā, asrā) has taqlīl alone, 314 */ },
  { key: "sawatLin", value: "tawassut", rules: ["madd-lin-mahmuz", "madd-badal", "hamzatayn-kalimatayn"], counted: "madd-lin-mahmuz", expected: 5 },
  { key: "stricterTahrirat", value: true, rules: ["madd-badal", "dhawat-al-ya", "madd-lin-mahmuz", "madd-arid-lissukun", "hamzatayn-kalimatayn", "hamzatayn-kalima", "lam-tarqiq", "ra-tafkhim"], counted: "ranges", expected: 3199 /* as above, 314 */ },
];
function keyed(annotations: readonly Annotation[]): Map<string, Annotation> {
  return new Map(annotations.map(a => [`${a.rule}:${a.range[0]}:${a.range[1]}`, a]));
}

it.skipIf(!existsSync(path))("limits each main selection to its recognized corpus sites and coupled option lists", async () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows), issues: string[] = [], counts = tests.map(() => 0);
  let sourcedInclinations = 0;
  for (const [index, row] of rows.entries()) {
    const ref = `${row.sura_no}:${row.aya_no}`;
    const base = keyed(annotateVerse(row.sura_no, row.aya_no, { riwayah: { ...WARSH_AZRAQ, stricterTahrirat: false }, corpus }).annotations);
    for (const annotation of base.values()) {
      if (annotation.rule === "madd-badal" &&
          (annotation as Annotation & { transmittedReadings?: { reading: string }[] }).transmittedReadings?.some(x => x.reading === "fath"))
        issues.push(`inclination metadata on badal: ${ref} ${annotation.range.join(":")}`);
      if (annotation.rule !== "dhawat-al-ya" || annotation.waqfDependent || !annotation.citation.lines.includes(314) || !annotation.wajh) continue;
      sourcedInclinations++;
      const transmitted = (annotation as Annotation & { transmittedReadings?: { reading: string }[] }).transmittedReadings;
      if (JSON.stringify(transmitted?.map(x => x.reading)) !== JSON.stringify(["fath", "taqlil"]))
        issues.push(`missing transmitted inclinations: ${ref} ${annotation.range.join(":")}`);
      if (JSON.stringify(annotation.wajh.options) !== JSON.stringify(["fath", "taqlil"]))
        issues.push(`incorrect unfiltered inclination options: ${ref} ${annotation.range.join(":")}`);
    }
    for (const [i, spec] of tests.entries()) {
      const riwayah = { ...WARSH_AZRAQ, stricterTahrirat: false, [spec.key]: spec.value };
      const next = keyed(annotateVerse(row.sura_no, row.aya_no, { riwayah, corpus }).annotations);
      const changedRanges = new Set<string>();
      for (const key of new Set([...base.keys(), ...next.keys()])) {
        const old = base.get(key), current = next.get(key);
        if (JSON.stringify(old) === JSON.stringify(current)) continue;
        const annotation = current ?? old!;
        changedRanges.add(annotation.range.join(":"));
        if (!spec.rules.includes(annotation.rule)) issues.push(`${spec.key}: unexpected ${ref} ${key}`);
        if (annotation.rule === spec.counted) counts[i]!++;
        // Switching al-Qāḍī's table changes compatibility metadata, not the selected reading.
        if (spec.key === "stricterTahrirat" && (!old || !current ||
            old.counts !== current.counts || old.wajh?.selected !== current.wajh?.selected))
          issues.push(`${spec.key}: selected reading changed ${ref} ${key}`);
        if (spec.key === "stricterTahrirat" && current?.rule === "dhawat-al-ya" && !current.waqfDependent && current.citation.lines.includes(314) &&
            JSON.stringify(current.wajh?.options) !== JSON.stringify(["taqlil"]))
          issues.push(`${spec.key}: incorrect filtered inclination options ${ref} ${key}`);
        // Tawassuṭ of sawʾāt narrows badal options elsewhere without changing their selected length.
        if (spec.key === "sawatLin" && annotation.rule === "madd-badal" && old && current &&
            (old.counts !== current.counts || old.wajh?.selected !== current.wajh?.selected))
          issues.push(`${spec.key}: unrelated badal changed ${ref} ${key}`);
      }
      if (spec.counted === "ranges") counts[i]! += changedRanges.size;
    }
    if (index % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(issues).toEqual([]);
  expect(sourcedInclinations).toBeGreaterThan(1000);
  for (const [i, spec] of tests.entries()) expect.soft(counts[i], `${spec.key}=${spec.value}`).toBe(spec.expected);
}, 180_000);
