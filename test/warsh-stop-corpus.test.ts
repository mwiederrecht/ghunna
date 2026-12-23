import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import type { Annotation } from "../src/annotation.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("keeps remote words unchanged at every stop and agrees at verse ends", async () => {
  const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number }[];
  const corpus = loadRiwayahCorpus(rows);
  const opts = { corpus, riwayah: WARSH_AZRAQ };
  const failures: string[] = [];
  const endingCounts: Record<string, number> = {};
  let stops = 0;
  for (const [rowIndex, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
    // Let Vitest service its worker RPC while the corpus pass is running.
    if (rowIndex % 16 === 0) await new Promise<void>(resolve => setImmediate(resolve));
    const connected = annotateVerse(surah, ayah, opts);
    const words = tokenize(connected.text, { profile: "kfgqpc" }).words;
    const finalStop = annotateVerse(surah, ayah, { ...opts, mode: "stop" });
    for (const annotation of finalStop.annotations) {
      if (!["waqf-vowel", "madd-iwad", "madd-arid-lissukun"].includes(annotation.rule)) continue;
      const key = `${annotation.rule}:${annotation.confidence}`;
      endingCounts[key] = (endingCounts[key] ?? 0) + 1;
    }
    for (let index = 0; index < words.length; index++) {
      const stopped = annotateVerse(surah, ayah, { ...opts, stopAt: index });
      stops++;
      const ref = `${surah}:${ayah}:${index}`;
      if (index === words.length - 1) {
        if (JSON.stringify(stopped.annotations) !== JSON.stringify(finalStop.annotations)) failures.push(`${ref}: final stop differs`);
        continue;
      }
      const stopWord = words[index]!, freshWord = words[index + 1]!;
      const remote = (items: Annotation[]) => items.filter(a => a.range[1] <= stopWord.start || a.range[0] >= freshWord.end)
        .map(a => JSON.stringify(a)).sort();
      if (JSON.stringify(remote(stopped.annotations)) !== JSON.stringify(remote(connected.annotations))) failures.push(`${ref}: remote annotation changed`);
      const crosses = stopped.annotations.filter(a => a.range[0] < stopWord.end && a.range[1] > freshWord.start &&
        (a.rule === "naql" || a.rule === "iqlab" || a.rule.startsWith("idgham-") || a.rule === "madd-munfasil"));
      if (crosses.length) failures.push(`${ref}: ${crosses.map(a => a.rule).join(", ")} crosses the stop`);
      if (failures.length >= 20) break;
    }
    if (failures.length >= 20) break;
  }
  expect(failures).toEqual([]);
  expect(stops).toBe(77427);
  console.log("Verse-end stop annotations:", endingCounts);
}, 600_000);
