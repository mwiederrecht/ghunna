import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Found = { surah: number; ayah: number; index: number; marks: string };
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
const named = [
  { id: "tassa-aluna-bihi", surahs: [4], count: 1, letter: "س", test: (word: string, next: string) => word.replace(/[اأإء]/gu, "").endsWith("تسلون") && next.startsWith("به") },
  { id: "yusi-baha-aw-dayn", surahs: [4], count: 2, letter: "ص", test: (word: string, next: string) => word.startsWith("يوص") && !word.endsWith("ن") && next.startsWith("بها") },
  { id: "mubayyinatin-plural", surahs: [24, 65], count: 3, letter: "ي", test: (word: string, _next: string) => word.startsWith("مبين") && word.replace(/ا/gu, "").endsWith("ت") },
  { id: "wa-ahalla-lakum", surahs: [4], count: 1, letter: "ح", test: (word: string, next: string) => word.endsWith("احل") && next.startsWith("لكم") },
] as const;
function find(rows: Row[], spec: typeof named[number]): Found[] {
  const out: Found[] = [];
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    if (!(spec.surahs as readonly number[]).includes(surah)) continue;
    const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    const key = (i: number) => words[i]?.map(letter => letter.base).join("").replace(/ٱ/gu, "ا") ?? "";
    for (let i = 0; i < words.length; i++) if (spec.test(key(i), key(i + 1))) {
      const focal = words[i]!.find(letter => letter.base === spec.letter);
      expect(focal, `${spec.id}: focal letter`).toBeDefined();
      out.push({ surah, ayah: row.aya_no, index: i, marks: focal!.marks });
    }
  }
  return out;
}
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks four source-described Nisa patterns in all editions", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
  const audit = named.map(spec => {
    const source = SELECTED_USUL.find(entry => entry.id === spec.id);
    expect(source).toBeDefined();
    const refs = Object.fromEntries((Object.keys(paths) as (keyof typeof paths)[]).map(edition => {
      const found = find(editions[edition], spec);
      expect(found, `${spec.id}/${edition}`).toHaveLength(spec.count);
      for (const [i, item] of found.entries()) {
        const mark = spec.id === "tassa-aluna-bihi" ? (edition === "hafs" ? "" : "\u0651")
          : spec.id === "yusi-baha-aw-dayn" ? (edition === "hafs" && i === 1 ? "\u064e" : "\u0650")
          : spec.id === "mubayyinatin-plural" ? (edition === "hafs" ? "\u0650" : "\u064e")
          : (edition === "hafs" ? "\u0650" : "\u064e");
        if (mark) expect(item.marks.includes(mark), `${spec.id}/${edition}/${i}`).toBe(true);
        else expect(item.marks.includes("\u0651"), `${spec.id}/${edition}/${i}`).toBe(false);
      }
      return [edition, found.map(({ surah, ayah, index }) => ({ surah, ayah, index }))];
    }));
    return { id: spec.id, lines: source!.lines, refs };
  });
  if (process.env.ABU_AMR_WRITE_NISA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/nisa-patterns-audit.json", JSON.stringify({
    status: "Source-named patterns; printed vocalization is external evidence, not a rule input.", source: "al-Shatibiyyah 587, 589, 595 and 597 with al-Wafi", audit,
  }) + "\n");
});
