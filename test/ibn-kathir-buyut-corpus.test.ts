import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Word = { surah: number; ayah: number; word: number; printed: string };
const key = (s: number, a: number, w: number) => `${s}:${a}:${w}`;
// Site identification uses written base letters only, not the printed vowel.
const isBuyut = (s: string) => [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c)).join("").includes("بيوت");
function words(path: string): Word[] {
  const result: Word[] = [];
  for (const row of JSON.parse(readFileSync(path, "utf8")) as Verse[]) {
    const surah = row.sura_no ?? row.sora;
    if (!surah) throw new Error("Missing surah");
    const printed = row.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")));
    printed.forEach((word, index) => result.push({ surah, ayah: row.aya_no, word: index, printed: word }));
  }
  return result;
}

it("finds every written buyut form in both Ibn Kathir prints and aligns it to Hafs", () => {
  const entry = SELECTED_FARSH.find(x => x.id === "buyut")!;
  expect(entry.lines).toEqual([503]);
  expect(entry.bazzi).toEqual(["ba-kasra"]);
  expect(entry.qunbul).toEqual(entry.bazzi);
  const files = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = files.map(words);
  const hafs = corpora[2]!.filter(x => isBuyut(x.printed));
  const hafsByKey = new Map(hafs.map(x => [key(x.surah, x.ayah, x.word), x]));
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const output: Record<string, number[][]> = {};
  const fullyExplained: Record<string, number[][]> = {};
  const otherDifferences: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const target = corpora[index]!.filter(x => isBuyut(x.printed));
    const byKey = new Map(target.map(x => [key(x.surah, x.ayah, x.word), x]));
    const matchedTarget = new Set<string>(), matchedHafs = new Set<string>();
    const pairs: number[][] = [], complete: number[][] = [], other: number[][] = [];
    for (const [surahText, rows] of Object.entries(inventory.pairs[name]!)) {
      const surah = Number(surahText);
      for (const [ta, tw, ha, hw] of rows) {
        const t = byKey.get(key(surah, ta!, tw!));
        if (!t) continue;
        const h = hafsByKey.get(key(surah, ha!, hw!));
        expect(h).toBeDefined();
        expect(t.printed).toContain("بِيُوت");
        expect(h!.printed).toContain("بُيُوت");
        const pair = [surah, ta!, tw!, ha!, hw!];
        (t.printed.replace("بِيُوت", "بُيُوت") === h!.printed ? complete : other).push(pair);
        matchedTarget.add(key(surah, ta!, tw!)); matchedHafs.add(key(surah, ha!, hw!));
        pairs.push([surah, ta!, tw!, ha!, hw!]);
      }
    }
    expect(matchedTarget.size).toBe(target.length);
    expect(matchedHafs.size).toBe(hafs.length);
    expect(target.length).toBeGreaterThan(0);
    output[name] = pairs;
    fullyExplained[name] = complete;
    otherDifferences[name] = other;
    expect(complete.length + other.length).toBe(pairs.length);
    console.log(`${name}: ${complete.length} fully accounted, ${other.length} have further printed differences`);
    console.log(`${name}: ${pairs.length} source-identified buyut word pairs`);
  }
  if (process.env.IBN_KATHIR_WRITE_BUYUT_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/buyut-sites.json", JSON.stringify({ entry: "buyut", lines: [503],
      fields: ["surah", "targetAyah", "targetWord", "hafsAyah", "hafsWord"], pairs: output, fullyExplained, otherDifferences }) + "\n");
  }
}, 180000);
