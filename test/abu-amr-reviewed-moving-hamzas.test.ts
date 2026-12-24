import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { REVIEWED_MOVING_HAMZAS } from "../src/riwayat/abu-amr/reviewed-moving-hamzas.js";
import { sakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/[ـ\u06e5\u06e6]/gu, "");
const matches = (ref: Ref, tuple: readonly number[]) => ref.surah === tuple[0] && ref.ayah === tuple[1] && ref.index === tuple[2];

it.skipIf(paths.some(path => !existsSync(path)))("checks source-identified moving and excepted imperative hamzas", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as { unresolved: { duriHafs: { weak: { duri: Ref; hafs: Ref }[] } } };
  const words = (edition: number, ref: readonly number[]) => {
    const row = editions[edition]!.find(item => (item.sura_no ?? item.sora) === ref[0] && item.aya_no === ref[1]);
    expect(row).toBeDefined();
    return row!.aya_text.trim().split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
  };
  expect(REVIEWED_MOVING_HAMZAS).toHaveLength(11);
  for (const site of REVIEWED_MOVING_HAMZAS) {
    expect(raw.unresolved.duriHafs.weak.some(row => matches(row.duri, site.duri) && matches(row.hafs, site.hafs)), site.id).toBe(true);
    const [dRaw, sRaw, hRaw] = [words(0, site.duri), words(1, site.susi), words(2, site.hafs)];
    const [d, s, h] = [dRaw.map(key), sRaw.map(key), hRaw.map(key)];
    const di = site.duri[2], si = site.susi[2], hi = site.hafs[2];
    expect(d[di], site.id).toBe(s[si]);
    expect(d[di], site.id).toBe(h[hi]);
    expect(dRaw[di]!.normalize("NFD"), site.id).toMatch(/[\u0654\u0655\u0621]/u);
    if (di > 0 && hi > 0) expect(d[di - 1], site.id).toBe(h[hi - 1]);
    const offset = site.afterOffset ?? 1;
    expect(d[di + offset], site.id).toBe(h[hi + offset]);
    const isImperative = site.lexicalCase === "imperative-sukun";
    expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: isImperative, precedingVowel: "i", classification: isImperative ? "imperative-final-sukun" : "ordinary", secondOfTwoHamzasInOneWord: false }).treatment, site.id).toBe(isImperative ? "retain" : "not-applicable");
  }
});
