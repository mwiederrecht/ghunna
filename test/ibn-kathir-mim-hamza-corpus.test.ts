import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Word = { surah: number; ayah: number; word: number; print: string };
const ref = (x: Word) => `${x.surah}:${x.ayah}:${x.word}`;
// Restricted to five unambiguous function-word pronouns and optional wa/fa.
// The printed vowel and small waw play no role in selecting these sites.
function isSelectedPronoun(s: string): boolean {
  const base = [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
  return /^(?:و|ف)?(?:لهم|بهم|منهم|عنهم|عليهم)$/u.test(base);
}
function initialQat(s: string): boolean {
  return /^[أإ]/u.test(s.normalize("NFC"));
}
function comparableLetters(s: string): string {
  // The printed hamza seat in a-imma can use dotless or dotted yeh.
  return [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u0621\u06e5-\u06e8]/u.test(c)).join("").replace(/ى/gu, "ي");
}
function words(path: string): Word[] {
  const out: Word[] = [];
  for (const row of JSON.parse(readFileSync(path, "utf8")) as Verse[]) {
    const surah = row.sura_no ?? row.sora;
    if (!surah) throw new Error("Missing surah");
    const tokens = row.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")));
    tokens.forEach((print, word) => out.push({ surah, ayah: row.aya_no, word, print }));
  }
  return out;
}

it("anchors selected unambiguous plural-mim pronouns before qat hamza", () => {
  const mim = SELECTED_USUL.find(x => x.id === "mim-jam-moving")!;
  const madd = SELECTED_USUL.find(x => x.id === "munfasil")!;
  expect(mim.lines).toEqual([111]);
  expect(mim.bazzi).toEqual(["mim-damma-with-waw"]);
  expect(mim.qunbul).toEqual(mim.bazzi);
  expect(madd.bazzi).toEqual(["2"]); expect(madd.qunbul).toEqual(["2"]);
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(words);
  const hafs = new Map(corpora[2]!.map(x => [ref(x), x]));
  const hafsFollowing = new Map(corpora[2]!.slice(0, -1).map((x, i) => [ref(x), corpora[2]![i + 1]!]));
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const output: Record<string, number[][]> = {};
  const fullyExplained: Record<string, number[][]> = {};
  const otherDifferences: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const all = corpora[index]!;
    const selected = new Map<string, { current: Word; next: Word }>();
    for (let i = 0; i + 1 < all.length; i++) {
      const current = all[i]!, next = all[i + 1]!;
      // This audit covers within-verse joins only, never a stop.
      if (current.surah === next.surah && current.ayah === next.ayah && isSelectedPronoun(current.print) && initialQat(next.print)) {
        selected.set(ref(current), { current, next });
      }
    }
    const matched = new Set<string>();
    const pairs: number[][] = [], complete: number[][] = [], other: number[][] = [];
    for (const [surahText, rows] of Object.entries(inventory.pairs[name]!)) {
      const surah = Number(surahText);
      for (const [ta, tw, ha, hw] of rows) {
        const targetRef = key(surah, ta!, tw!);
        const site = selected.get(targetRef);
        if (!site) continue;
        const h = hafs.get(key(surah, ha!, hw!));
        expect(h && isSelectedPronoun(h.print)).toBe(true);
        const hNext = hafsFollowing.get(key(surah, ha!, hw!));
        expect(hNext?.surah).toBe(surah);
        expect(hNext?.print.normalize("NFC")).toMatch(/^[أإء]/u);
        expect(comparableLetters(hNext!.print)).toBe(comparableLetters(site.next.print));
        expect(site.current.print).toContain("مُۥ");
        expect(h!.print).not.toContain("مُۥ");
        const pair = [surah, ta!, tw!, ha!, hw!, site.next.word];
        (site.current.print.replace(/مُۥٓ?/gu, "مۡ") === h!.print ? complete : other).push(pair);
        matched.add(targetRef);
        pairs.push([surah, ta!, tw!, ha!, hw!, site.next.word]);
      }
    }
    expect(matched.size).toBe(selected.size);
    expect(selected.size).toBeGreaterThan(0);
    output[name] = pairs;
    fullyExplained[name] = complete;
    otherDifferences[name] = other;
    expect(complete.length + other.length).toBe(pairs.length);
    console.log(`${name}: ${complete.length} fully accounted, ${other.length} have further printed differences`);
    console.log(`${name}: ${pairs.length} selected pronoun–hamza joins`);
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_HAMZA_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-hamza-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "munfasil"], lines: [111, 168, 169, 170],
      fields: ["surah", "targetAyah", "targetWord", "hafsAyah", "hafsWord", "followingTargetWord"], pairs: output, fullyExplained, otherDifferences }) + "\n");
  }
}, 180000);

function key(surah: number, ayah: number, word: number) { return `${surah}:${ayah}:${word}`; }
