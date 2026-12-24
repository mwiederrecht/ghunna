import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows) : undefined;
function project(annotations: Annotation[], mode: "wasl" | "waqf"): Annotation[] {
  return annotations.flatMap(a => {
    if (a.contexts) return [a.contexts[mode]];
    if (a.appliesIn && a.appliesIn !== mode) return [];
    const { appliesIn: _, ...rest } = a;
    return [rest];
  });
}
const canonical = (annotations: Annotation[]) => annotations.map(a => JSON.stringify(a)).sort();
describe.skipIf(!corpus)("Warsh both projects to each complete mode", () => {
  it("covers reported regressions", () => {
    for (const [surah, ayah] of [[47,25],[53,3],[79,30],[79,42],[79,43],[91,11],[20,22]]) {
      const opts = { riwayah: WARSH_AZRAQ, corpus: corpus! };
      const both = annotateVerse(surah!, ayah!, { ...opts, mode: "both" }).annotations;
      for (const [mode, context] of [["continue", "wasl"], ["stop", "waqf"]] as const) {
        expect(canonical(project(both, context)), `${surah}:${ayah} ${mode}`).toEqual(canonical(annotateVerse(surah!, ayah!, { ...opts, mode }).annotations));
      }
    }
  });
  it("preserves each mode with basmalah performances, a joined sūrah start, and the short opening mīm", () => {
    const basmalahText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
    const options = [
      ...([ ["stop", "stop"], ["stop", "join"], ["join", "join"] ] as const).map(([afterSurah, afterBasmalah]) => ({
        surah: 104, ayah: 9, opts: { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, surahBoundary: "basmalah" as const },
          basmalah: { text: basmalahText, afterSurah, afterBasmalah } },
      })),
      { surah: 5, ayah: 1, opts: { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, surahBoundary: "wasl" as const }, previousSurahWasl: true } },
      { surah: 3, ayah: 1, opts: { corpus: corpus!, riwayah: WARSH_AZRAQ, openingMimAllah: 2 as const } },
    ];
    for (const { surah, ayah, opts } of options) {
      const both = annotateVerse(surah, ayah, { ...opts, mode: "both" }).annotations;
      for (const [mode, context] of [["continue", "wasl"], ["stop", "waqf"]] as const) {
        expect(canonical(project(both, context))).toEqual(canonical(annotateVerse(surah, ayah, { ...opts, mode }).annotations));
      }
    }
  });
  const readings = [WARSH_AZRAQ,
    { ...WARSH_AZRAQ, maddBadal: 2 as const, maddLinMahmuz: 4 as const, dhawatAlYa: "fath" as const, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const },
    { ...WARSH_AZRAQ, maddBadal: 6 as const, maddLinMahmuz: 6 as const, dhawatAlYa: "taqlil" as const, surahBoundary: "basmalah" as const, beforeBaraa: "waqf" as const, doubleHamzaFath: "tashil" as const, maddArid: 2 as const, stricterTahrirat: false },
  ];
  it("rejects the disputed short stop under al-Qāḍī's stricter pairing", () => {
    expect(() => annotateVerse(2, 30, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, maddArid: 2 }, corpus: corpus!, mode: "stop" }))
      .toThrow(/stopped ʿāriḍ cannot be shorter/);
  });
  for (const [index, riwayah] of readings.entries()) it(`holds for the whole corpus with reading ${index + 1}`, async () => {
    expect(rows.length).toBe(6214);
    for (const [i, row] of rows.entries()) {
      if (i % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const { sura_no: surah, aya_no: ayah } = row;
      const opts = { riwayah, corpus: corpus! };
      const both = annotateVerse(surah, ayah, { ...opts, mode: "both" }).annotations;
      for (const [mode, context] of [["continue", "wasl"], ["stop", "waqf"]] as const) {
        const actual = canonical(project(both, context));
        const expected = canonical(annotateVerse(surah, ayah, { ...opts, mode }).annotations);
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${surah}:${ayah} ${mode} ${JSON.stringify(riwayah)}`);
      }
    }
  }, 600000);
});
