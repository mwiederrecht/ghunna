import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;

it.skipIf(!corpus)("rejects an untransmitted first-alif count", () => {
  expect(() => annotateVerse(10, 91, { riwayah: { ...WARSH_AZRAQ, alanIbdalLength: 3 as never }, corpus: corpus! }))
    .toThrow(/alanIbdalLength must be 2, 4 or 6/);
});

it.skipIf(!corpus)("rejects four on the first alif with six on the second even without al-Qāḍī's pairing", () => {
  // Ghayth al-nafʿ, Yūnus pp. 293–294: on the obligatory-badal
  // analysis the first alif's four counts pair with two or four, not six.
  for (const ayah of [51, 91]) {
    const base = { ...WARSH_AZRAQ, stricterTahrirat: false, maddBadal: 6 as const, alanBadal: "three-lengths" as const };
    expect(() => annotateVerse(10, ayah, { corpus: corpus!, riwayah: { ...base, alanIbdalLength: 4 } })).toThrow(/Ghayth|Nashr/);
    const allowed = annotateVerse(10, ayah, { corpus: corpus!, riwayah: { ...base, alanIbdalLength: 6 } });
    const first = allowed.annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193));
    expect(first?.wajh?.options).not.toContain("ibdal-4");
    expect(first?.wajh?.options).not.toContain("ibdal-2");
    const shortSecond = annotateVerse(10, ayah, { corpus: corpus!, riwayah: { ...base, alanBadal: "qasr-only", alanIbdalLength: 4 } });
    const second = shortSecond.annotations.find(a => a.rule === "madd-badal" && a.citation.lines.includes(193));
    expect(second?.wajh?.options).not.toContain("three-lengths: 6 ḥarakāt");
  }
});

it.skipIf(!corpus)("does not expose a longer second vowel with a short first vowel", () => {
  // Ghayth pp. 293–294: in connection the two-count replacement pairs
  // only with a short second vowel, even without the general pairing table.
  for (const ayah of [51, 91]) {
    const second = ([4, 6] as const).map(maddBadal => annotateVerse(10, ayah, { corpus: corpus!, riwayah: {
      ...WARSH_AZRAQ, stricterTahrirat: false, alanIbdalLength: 2, alanBadal: "qasr-only", maddBadal,
    } }).annotations.find(a => a.rule === "madd-badal" && a.citation.lines.includes(193))!);
    expect(second[0]!.wajh?.options).toEqual(["qasr-only: 2 ḥarakāt"]);
    expect(second[1]).toEqual(second[0]);
    if (ayah === 91) {
      const at = (maddBadal: 4 | 6) => annotateVerse(10, ayah, { corpus: corpus!, riwayah: {
        ...WARSH_AZRAQ, stricterTahrirat: false, alanIbdalLength: 2, maddBadal,
      } }).annotations;
      expect(at(4)).toEqual(at(6));
    }
    for (const changed of [{ alanIbdalLength: 6 as const }, { interrogativeWasl: "tashil" as const }]) {
      const alternative = annotateVerse(10, ayah, { corpus: corpus!, riwayah: {
        ...WARSH_AZRAQ, stricterTahrirat: false, maddBadal: 6, ...changed,
      } }).annotations.find(a => a.rule === "madd-badal" && a.citation.lines.includes(193))!;
      expect(alternative.wajh?.options).toEqual(["qasr-only: 2 ḥarakāt", "three-lengths: 6 ḥarakāt"]);
    }
  }
});

it.skipIf(!corpus)("filters the first alif against the second and a preceding badal", () => {
  // Ghayth, Yūnus pp. 293–296; al-Nashr I:357–358.
  for (const [maddBadal, expected] of [
    [4, ["ibdal-4", "ibdal-6", "tashil"]],
    [6, ["ibdal-6", "tashil"]],
  ] as const) {
    const riwayah = { ...WARSH_AZRAQ, maddBadal, alanBadal: "three-lengths" as const, alanIbdalLength: 6 as const };
    const first = annotateVerse(10, 91, { riwayah, corpus: corpus! }).annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193));
    expect(first?.wajh?.options).toEqual(expected);
  }
  const riwayah = { ...WARSH_AZRAQ, maddBadal: 2 as const, dhawatAlYa: "fath" as const };
  const first = annotateVerse(10, 51, { riwayah, corpus: corpus! }).annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193));
  expect(first?.wajh?.options).toEqual(["ibdal-2", "ibdal-6", "tashil"]);
});

it.skipIf(!corpus)("flags the unresolved stopped pair after a six-count preceding badal", () => {
  // Ghayth p. 292 names two stopped readings, but not which two here.
  const base = annotateVerse(10, 51, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6 }, corpus: corpus! });
  const first = base.annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193))!;
  const word = tokenize(base.text, { profile: "kfgqpc" }).words.find(w => w.start <= first.range[0] && first.range[0] < w.end)!;
  const stopped = annotateVerse(10, 51, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, alanIbdalLength: 4 }, corpus: corpus!, stopAt: word.index });
  const flagged = stopped.annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193));
  expect(flagged?.wajh?.selected).toBe("ibdal-4");
  expect(flagged?.confidence).toBe("flagged");
  expect(flagged?.derivation).toContain("Ghayth");
});

it.skipIf(!corpus)("flags the connected combination disputed in Ghayth", () => {
  // Ghayth p. 294: al-Ṣafāqusī permits short āman-tum, long first alif,
  // short second alif; his teacher rejects it.
  const riwayah = { ...WARSH_AZRAQ, maddBadal: 2 as const, dhawatAlYa: "fath" as const, alanIbdalLength: 6 as const };
  const first = annotateVerse(10, 51, { riwayah, corpus: corpus! }).annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193));
  expect(first?.confidence).toBe("flagged");
  expect(first?.derivation).toContain("teacher forbids");
});

it.skipIf(!corpus)("offers only badal lengths compatible with a later four-count first alif", () => {
  // Ghayth, Yūnus pp. 294–296. Only the middle group of āman-tum
  // permits four on the first alif. A pause at bihi separates the groups.
  const riwayah = { ...WARSH_AZRAQ, alanIbdalLength: 4 as const };
  const earlier = (stopAt?: number) => annotateVerse(10,51,{ corpus:corpus!,riwayah,
    ...(stopAt === undefined ? {} : { stopAt }) }).annotations.find(a =>
      a.rule === "madd-badal" && !a.citation.lines.includes(193))!;
  expect(earlier().wajh).toEqual({ selected:"4 ḥarakāt", options:["4 ḥarakāt"] });
  expect(earlier(5).wajh).toEqual({ selected:"4 ḥarakāt", options:["4 ḥarakāt","6 ḥarakāt"] });
  expect(() => annotateVerse(10,51,{ corpus:corpus!, riwayah:{...riwayah,maddBadal:6} })).toThrow(/maddBadal/);
});

it.skipIf(!corpus)("distinguishes al-Budūr's medium, long, short reading from Ghayth's objection", () => {
  // Al-Budūr, Yūnus, case 3 explicitly allows this one. Ghayth
  // pp. 295–296 lists it among the additions refused by his teacher.
  const riwayah = { ...WARSH_AZRAQ, alanIbdalLength: 6 as const };
  for (const [ayah,stopAt] of [[51,undefined],[51,5],[91,undefined]] as const) {
    const first = annotateVerse(10,ayah,{ corpus:corpus!,riwayah,...(stopAt === undefined ? {} : { stopAt }) })
      .annotations.find(a=>a.rule==="hamzatayn-kalima"&&a.citation.lines.includes(193))!;
    if(ayah===51 && stopAt===undefined) {
      expect(first.confidence).toBe("flagged");
      expect(first.derivation).toContain("al-Budūr");
      expect(first.derivation).toContain("Ghayth");
    } else expect(first.confidence).toBe("certain");
  }
});
