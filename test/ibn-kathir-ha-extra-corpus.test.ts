import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Word = { surah: number; ayah: number; word: number; print: string };
const key = (s: number, a: number, w: number) => `${s}:${a}:${w}`;
const ref = (x: Word) => key(x.surah, x.ayah, x.word);
function base(s: string): string {
  return [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
}
// These are fixed prepositions with a pronominal ha after a sakin. The site
// selector does not use the print's linking vowel or any tajwid sign.
function isSelectedHa(s: string): boolean {
  return /^(?:و|ف)?(?:فيه|منه|عنه|عليه|اليه|لديه)$/u.test(base(s));
}
// Initial non-wasl consonants other than waw and fa are moving sounds.
// Waw, fa and qat hamza are checked in the separate inventories.
const startsMoving = (s: string) => /^[بتثجحخدذرزسشصضطظعغقكلمنهي]/u.test(base(s));
const sharedException = (current: string, next: string) => base(current) === "فيه" && base(next) === "مهانا";
const comparableLetters = (s: string) => base(s).replace(/[ء]/gu, "").replace(/ى/gu, "ي");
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

it("anchors selected pronominal ha after a sakin before other initial consonants", () => {
  const ha = SELECTED_USUL.find(x => x.id === "ha-kinaya-before-moving")!;
  expect(ha.lines).toEqual([158, 159]);
  expect(ha.bazzi).toEqual(["ha-with-sila"]); expect(ha.qunbul).toEqual(ha.bazzi);
  const files = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = files.map(words);
  for (const corpus of corpora) {
    const site = corpus.find(x => x.surah === 25 && x.ayah === 69 && x.word === 6)!;
    const next = corpus.find(x => x.surah === 25 && x.ayah === 69 && x.word === 7)!;
    expect(sharedException(site.print, next.print)).toBe(true);
    expect(site.print).toBe("فِيهِۦ");
  }
  const hafs = new Map(corpora[2]!.map(x => [ref(x), x]));
  const hafsNext = new Map(corpora[2]!.slice(0, -1).map((x, i) => [ref(x), corpora[2]![i + 1]!]));
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const output: Record<string, number[][]> = {};
  const fullyExplained: Record<string, number[][]> = {};
  const otherDifferences: Record<string, number[][]> = {};
  const unresolvedNeighbors: Record<string, number[][]> = {};
  const withoutExactPair: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const all = corpora[index]!, selected = new Map<string, { current: Word; next: Word }>();
    for (let i = 0; i + 1 < all.length; i++) {
      const current = all[i]!, next = all[i + 1]!;
      if (current.surah === next.surah && current.ayah === next.ayah && isSelectedHa(current.print) && startsMoving(next.print) && !sharedException(current.print, next.print)) selected.set(ref(current), { current, next });
    }
    const matched = new Set<string>(), pairs: number[][] = [], complete: number[][] = [], other: number[][] = [], neighbor: number[][] = [];
    for (const [surahText, rows] of Object.entries(inventory.pairs[name]!)) {
      const surah = Number(surahText);
      for (const [ta, tw, haAyah, haWord] of rows) {
        const targetRef = key(surah, ta!, tw!), site = selected.get(targetRef);
        if (!site) continue;
        const h = hafs.get(key(surah, haAyah!, haWord!)), next = hafsNext.get(key(surah, haAyah!, haWord!));
        expect(h && isSelectedHa(h.print)).toBe(true);
        expect(next?.surah).toBe(surah);
        if (!next || !startsMoving(next.print) || comparableLetters(next.print) !== comparableLetters(site.next.print)) {
          neighbor.push([surah, ta!, tw!, haAyah!, haWord!, site.next.word]);
          continue;
        }
        expect(site.current.print).toMatch(/ه[ُِ][ۦۥ]/u);
        expect(h!.print).not.toMatch(/ه[ُِ][ۦۥ]/u);
        const pair = [surah, ta!, tw!, haAyah!, haWord!, site.next.word];
        (site.current.print.replace(/[ۦۥ]/gu, "") === h!.print ? complete : other).push(pair);
        matched.add(targetRef);
        pairs.push([surah, ta!, tw!, haAyah!, haWord!, site.next.word]);
      }
    }
    const neighborKeys = new Set(neighbor.map(([s, a, w]) => key(s!, a!, w!)));
    const missing = [...selected].filter(([k]) => !matched.has(k) && !neighborKeys.has(k)).map(([, site]) => [site.current.surah, site.current.ayah, site.current.word]);
    expect(matched.size + neighbor.length + missing.length).toBe(selected.size);
    expect(selected.size).toBeGreaterThan(0);
    output[name] = pairs;
    fullyExplained[name] = complete;
    otherDifferences[name] = other;
    unresolvedNeighbors[name] = neighbor; withoutExactPair[name] = missing;
    expect(complete.length + other.length).toBe(pairs.length);
    console.log(`${name}: ${complete.length} fully accounted, ${other.length} have further printed differences`);
    console.log(`${name}: ${pairs.length} selected ha joins, ${neighbor.length} neighbors and ${missing.length} missing exact pairs need review`);
  }
  if (process.env.IBN_KATHIR_WRITE_HA_EXTRA_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/ha-extra-sites.json", JSON.stringify({ entries: ["ha-kinaya-before-moving"], lines: [158, 159],
      fields: ["surah", "targetAyah", "targetWord", "hafsAyah", "hafsWord", "followingTargetWord"], pairs: output, fullyExplained, otherDifferences, unresolvedNeighbors, withoutExactPair, sharedException: { surah: 25, ayah: 69, word: 6, lines: [158, 159] } }) + "\n");
  }
}, 180000);
