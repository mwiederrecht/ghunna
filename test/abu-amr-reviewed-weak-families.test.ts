import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { REVIEWED_WEAK_FAMILY_SITES, type WeakFamilyRef } from "../src/riwayat/abu-amr/reviewed-weak-families.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { twoHamzasBetweenWords, twoHamzasInWord } from "../src/riwayat/abu-amr/two-hamzas.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/[ـ\u06e5\u06e6]/gu, "");
const matches = (ref: Ref, [surah, ayah, index]: WeakFamilyRef) => ref.surah === surah && ref.ayah === ayah && ref.index === index;

it.skipIf(paths.some(path => !existsSync(path)))("checks source-named weak families against their edition-specific words", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as { unresolved: { duriHafs: { weak: { duri: Ref; hafs: Ref }[] } } };
  function words(edition: number, [surah, ayah]: WeakFamilyRef): string[] {
    const row = editions[edition]!.find(item => (item.sura_no ?? item.sora) === surah && item.aya_no === ayah);
    expect(row).toBeDefined();
    return row!.aya_text.trim().split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
  }
  expect(REVIEWED_WEAK_FAMILY_SITES).toHaveLength(46);
  // Al-Wafi on 199 explicitly counts these five a-imma occurrences.
  expect(REVIEWED_WEAK_FAMILY_SITES.filter(site => site.family === "aimma")).toHaveLength(5);
  for (const site of REVIEWED_WEAK_FAMILY_SITES) {
    const entry = SELECTED_FARSH.find(item => item.id === site.id);
    expect(entry?.lines).toEqual(site.lines);
    expect(entry?.reference).toEqual({ duri: site.duri.slice(0,2), susi: site.susi.slice(0,2), hafs: site.hafs.slice(0,2) });
    expect(entry?.reading.duri).toEqual(entry?.reading.susi);
    expect(raw.unresolved.duriHafs.weak.some(row => matches(row.duri, site.duri) && matches(row.hafs, site.hafs)), site.id).toBe(true);
    const [dRaw, sRaw, hRaw] = [words(0, site.duri), words(1, site.susi), words(2, site.hafs)];
    const [d, s, h] = [dRaw!.map(key), sRaw!.map(key), hRaw!.map(key)];
    const di = site.duri[2], si = site.susi[2], hi = site.hafs[2];
    expect(d![di], site.id).toBe(s![si]);
    expect(dRaw![di]!.normalize("NFD"), site.id).not.toBe(hRaw![hi]!.normalize("NFD"));
    if (di > 0 && hi > 0) expect(d![di - 1], site.id).toBe(h![hi - 1]);
    expect(d![di + 1], site.id).toBe(h![hi + 1]);
    if (site.family === "rauf") {
      expect(SELECTED_USUL.find(entry => entry.id === "rauf")?.lines).toContain(487);
      expect(h![hi]!.replace(/ء/gu, ""), site.id).toBe(d![di]);
    } else if (site.family === "zakariyya") {
      expect(SELECTED_USUL.find(entry => entry.id === "zakariyya")?.lines).toContain(553);
      expect(d![di], site.id).toBe(h![hi]! + "ء");
    } else if (site.family === "huzuan") {
      expect(SELECTED_USUL.find(entry => entry.id === "huzuan-kufuan")?.lines).toContain(460);
      expect(d![di], site.id).toBe(h![hi]);
    } else if (site.family === "aimma") {
      expect(d![di], site.id).toBe(h![hi]);
      expect(twoHamzasInWord({ secondVowel: "i", lexicalCase: "aimma" })).toMatchObject({ second: "tashil", separatorLengths: [0], lines: [199] });
    } else if (site.family === "two-hamzas-a" || site.family === "two-hamzas-i") {
      expect(h![hi], site.id).toBe(d![di]! + "ء");
      const vowel = site.family === "two-hamzas-a" ? "a" : "i";
      expect(twoHamzasBetweenWords({ transmitter: "susi", connected: true, firstVowel: vowel, secondVowel: vowel,
        firstHasPrecedingMadd: true, otherMunfasil: 2 })).toMatchObject({ kind: "same-vowel", first: "dropped", second: "pronounced" });
      expect(twoHamzasBetweenWords({ transmitter: "susi", connected: false, firstVowel: vowel, secondVowel: vowel,
        firstHasPrecedingMadd: true, otherMunfasil: 2 })).toMatchObject({ kind: "separated", first: "pronounced", second: "pronounced" });
    } else {
      if (site.family === "interrogative-i-equal") expect(d![di], site.id).toBe(h![hi]);
      else expect(h![hi], site.id).toBe(d![di]![0] + "ء" + d![di]!.slice(1));
      const secondVowel = site.family === "interrogative-u-lost" ? "u" : "i";
      expect(twoHamzasInWord({ secondVowel, lexicalCase: "ordinary" })).toMatchObject({ second: "tashil", separatorLengths: secondVowel === "u" ? [2, 0] : [2] });
    }
  }
});
