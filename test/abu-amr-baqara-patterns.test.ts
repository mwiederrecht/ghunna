import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Found = { surah: number; ayah: number; index: number; marks: string };
type Kind = "buyut" | "turjau-al-umur" | "la-tudarru-walidatun" | "qadaruhu-both" | "fayudaaifahu-baqara-hadid" | "ghurfatan";
const specs: readonly { id: Kind; surahs: readonly number[] | null; count: number | null; focal: string }[] = [
  { id: "buyut", surahs: null, count: null, focal: "ب" },
  { id: "turjau-al-umur", surahs: null, count: null, focal: "ت" },
  { id: "la-tudarru-walidatun", surahs: [2], count: 1, focal: "ر" },
  { id: "qadaruhu-both", surahs: [2], count: 2, focal: "د" },
  { id: "fayudaaifahu-baqara-hadid", surahs: [2, 57], count: 2, focal: "ف" },
  { id: "ghurfatan", surahs: [2], count: 1, focal: "غ" },
];
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function matches(id: Kind, word: string, next: string): boolean {
  const bare = (s: string) => s.replace(/[اأإءٱ]/gu, "");
  switch (id) {
    case "buyut": return word.includes("بيوت");
    case "turjau-al-umur": return word.endsWith("ترجع") && bare(next) === "لمور";
    case "la-tudarru-walidatun": return word.startsWith("تض") && word.endsWith("ر") && bare(next).startsWith("ولد");
    case "qadaruhu-both": return word === "قدره";
    case "fayudaaifahu-baqara-hadid": return word.startsWith("فيض") && bare(word).endsWith("عفه") && next.startsWith("له");
    case "ghurfatan": return word === "غرفة";
  }
}
function find(rows: Row[], spec: typeof specs[number]): Found[] {
  const out: Found[] = [];
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    if (spec.surahs && !spec.surahs.includes(surah)) continue;
    const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    const key = (i: number) => words[i]?.map(letter => letter.base).join("").replace(/ٱ/gu, "ا") ?? "";
    for (let i = 0; i < words.length; i++) if (matches(spec.id, key(i), key(i + 1))) {
      const candidates = words[i]!.filter(letter => letter.base === spec.focal);
      // The fāʾ at the end of yuḍāʿifahu, not its prefixed fa, carries the case vowel.
      const focal = spec.id === "fayudaaifahu-baqara-hadid" ? candidates.at(-1)
        : spec.id === "buyut" ? words[i]![key(i).indexOf("بيوت")] : candidates[0];
      expect(focal, `${spec.id}: focal letter`).toBeDefined();
      out.push({ surah, ayah: row.aya_no, index: i, marks: focal!.marks });
    }
  }
  return out;
}
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks named source patterns and their edition-specific references", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
  const audit = specs.map(spec => {
    const source = SELECTED_USUL.find(entry => entry.id === spec.id);
    expect(source).toBeDefined();
    const refs = Object.fromEntries((Object.keys(paths) as (keyof typeof paths)[]).map(edition => {
      const found = find(editions[edition], spec);
      if (spec.count === null) expect(found.length, `${spec.id}/${edition}`).toBeGreaterThan(0);
      else expect(found, `${spec.id}/${edition}`).toHaveLength(spec.count);
      for (const [i, item] of found.entries()) {
        if (spec.id === "qadaruhu-both" && edition !== "hafs") {
          expect(/[\u0652\u06e1]/u.test(item.marks), `${spec.id}/${edition}/${i}`).toBe(true);
          continue;
        }
        const mark = spec.id === "buyut" || spec.id === "turjau-al-umur" ? "\u064f"
          : spec.id === "la-tudarru-walidatun" || spec.id === "fayudaaifahu-baqara-hadid" ? (edition === "hafs" ? "\u064e" : "\u064f")
          : spec.id === "qadaruhu-both" ? "\u064e"
          : edition === "hafs" ? "\u064f" : "\u064e";
        expect(item.marks.includes(mark), `${spec.id}/${edition}/${i}`).toBe(true);
      }
      return [edition, found.map(({ surah, ayah, index }) => ({ surah, ayah, index }))];
    }));
    return { id: spec.id, lines: source!.lines, refs };
  });
  if (process.env.ABU_AMR_WRITE_BAQARA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/baqara-patterns-audit.json", JSON.stringify({
    status: "Source-named patterns; printed vocalization is external evidence, not a rule input. Generic lexical matches need independent exhaustiveness review.",
    source: "al-Shatibiyyah 503–518 with al-Wafi", audit,
  }) + "\n");
});
