import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { REVIEWED_DURI_SUSI, REVIEWED_WASL_HAMZA_PAIRS } from "../src/riwayat/abu-amr/reviewed-duri-susi.js";
import { sakinHamza, waslInitialSakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/ۥ/gu, "و").replace(/ۦ/gu, "ي");
it.skipIf(paths.some(path => !existsSync(path)))("checks sixteen source-named medial silent hamzas and their edition anchors", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as { unresolved: { duriSusi: { duriOnly: Ref[]; susiOnly: Ref[] } } };
  const words = (edition: number, [surah, ayah]: readonly [number, number, number]) => {
    const row = editions[edition]!.find(item => (item.sura_no ?? item.sora) === surah && item.aya_no === ayah);
    expect(row).toBeDefined();
    return row!.aya_text.split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
  };
  const contains = (list: Ref[], [surah, ayah, index]: readonly [number, number, number]) => list.some(ref => ref.surah === surah && ref.ayah === ayah && ref.index === index);
  const sites = REVIEWED_DURI_SUSI;
  expect(sites).toHaveLength(16);
  for (const site of sites) {
    expect(contains(raw.unresolved.duriSusi.duriOnly, site.duri)).toBe(true);
    expect(contains(raw.unresolved.duriSusi.susiOnly, site.susi)).toBe(true);
    const d = words(0, site.duri), s = words(1, site.susi), di = site.duri[2], si = site.susi[2];
    expect(key(d[di]!).replace(/ء/gu, "و")).toBe(key(s[si]!));
    expect(/[ء\u0654]/u.test(d[di]!.normalize("NFD"))).toBe(true);
    expect(/[ء\u0654]/u.test(s[si]!.normalize("NFD"))).toBe(false);
    if (di > 0) expect(key(d[di - 1]!)).toBe(key(s[si - 1]!));
    expect(key(d[di + 1]!)).toBe(key(s[si + 1]!));
    expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: "u", classification: "ordinary", secondOfTwoHamzasInOneWord: false })).toMatchObject({ treatment: "replace", replacement: "waw", lines: [216] });
    expect(sakinHamza({ transmitter: "duri", hamzaIsSakin: true, precedingVowel: "u", classification: "ordinary", secondOfTwoHamzasInOneWord: false })).toMatchObject({ treatment: "not-applicable" });
  }
  expect(REVIEWED_WASL_HAMZA_PAIRS).toHaveLength(5);
  for (const site of REVIEWED_WASL_HAMZA_PAIRS) {
    expect(contains(raw.unresolved.duriSusi.duriOnly, site.duri)).toBe(true);
    expect(contains(raw.unresolved.duriSusi.susiOnly, site.susi)).toBe(true);
    const d = words(0, site.duri), s = words(1, site.susi), di = site.duri[2], si = site.susi[2];
    expect(key(d[di - 1]!)).toBe(key(s[si - 1]!));
    expect(key(d[di + 1]!)).toBe(key(s[si + 1]!));
    expect(/[ء\u0654]/u.test(d[di]!.normalize("NFD"))).toBe(true);
    expect(/[ء\u0654]/u.test(s[si]!.normalize("NFD"))).toBe(false);
    expect(waslInitialSakinHamza({ transmitter: "duri", boundary: "connected", audiblePrecedingVowel: site.connectedVowel }).treatment).toBe("not-applicable");
    expect(waslInitialSakinHamza({ transmitter: "susi", boundary: "connected", audiblePrecedingVowel: site.connectedVowel })).toMatchObject({ treatment: "replace", replacement: { a: "alif", i: "ya", u: "waw" }[site.connectedVowel] });
    for (const transmitter of ["duri", "susi"] as const)
      expect(waslInitialSakinHamza({ transmitter, boundary: "fresh-start", audiblePrecedingVowel: "i" })).toMatchObject({ treatment: "replace", replacement: "ya", lines: [225] });
  }
});
