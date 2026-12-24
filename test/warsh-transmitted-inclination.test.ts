import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import type { Annotation } from "../src/annotation.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
type WithReadings = Annotation & { transmittedReadings?: { reading: string; source: { work: string; lines?: number[] }; conditions?: string }[] };

it.skipIf(!corpus)("lists both transmitted inclinations independently of the filtered choices", () => {
  for (const [s, a, rule] of [[2, 33, "dhawat-al-ya"], [8, 44, "taqlil"], [91, 13, "dhawat-al-ya"]] as const) {
    const annotation = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! }).annotations.find(x => x.rule === rule && (s !== 8 || x.citation.lines.includes(315))) as WithReadings;
    expect(annotation).toBeDefined();
    expect(annotation.transmittedReadings?.map(x => x.reading)).toEqual(["fath", "taqlil"]);
    expect(annotation.transmittedReadings?.every(x => x.source.work === "shatibiyyah" && x.source.lines?.includes(314))).toBe(true);
    if (s !== 8) {
      expect(annotation.wajh?.options).toEqual(["taqlil"]);
      expect(annotation.transmittedReadings?.map(x => x.conditions)).toEqual([
        expect.stringContaining("badal of 2 or 6"), expect.stringContaining("badal of 4 or 6"),
      ]);
    } else expect(annotation.transmittedReadings?.every(x => x.conditions?.includes("arākahum"))).toBe(true);
  }
});

it.skipIf(!corpus)("offers Ghayth's four-count first alif with a short or medium second alif", () => {
  for (const alanBadal of ["qasr-only", "three-lengths"] as const) {
    const riwayah = { ...WARSH_AZRAQ, alanIbdalLength: 4 as const, alanBadal };
    const result = annotateVerse(10, 51, { riwayah, corpus: corpus! });
    const first = result.annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193))!;
    expect(first.wajh?.selected).toBe("ibdal-4");
    expect(first.wajh?.options).toContain("ibdal-4");
    expect(first.counts).toBe(4);
  }
});
