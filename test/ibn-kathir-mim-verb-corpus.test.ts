import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { REVIEWED_QUNBUL_HAFS_ARAF } from "../src/riwayat/ibn-kathir/reviewed-hafs-alignments.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Word = { surah: number; ayah: number; word: number; print: string };
const ref = (x: Word) => `${x.surah}:${x.ayah}:${x.word}`;
// Fixed verb-stem spellings with plural suffixes; some spellings are also
// nouns. Lexical letters, not printed linking or vowel signs, select sites.
function isSelectedPronoun(s: string, _preceding?: string): boolean {
  const letters = [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
  return /^(?:و|ف)?(?:ل|س)?(?:ي|ت|ن|ا)?(?:خلق|رزق|جعل|كتب|علم|كذب|قتل|نصر|عبد|نذر|غفر|سمع|حفظ|اتبع|عذب|اهلك|اغرق|هدى|نجى|انجى|اختار|ارسل|اظهر|حكم|انعم|امن|ملك|ظلم|زكى|دعا|امر|اتا|انزل|بعث|قدر|فصل|وعد|توفى|رحم|بشر)(?:كم|هم)$/u.test(letters);
}
function startsMoving(s: string): boolean {
  // A written initial consonant or qat hamza starts with a moving sound;
  // exclude bare alif and wasl, whose connected realization needs context.
  return /^[بتثجحخدذرزسشصضطظعغفقكلمنهويأإءؤئ]/u.test(s.normalize("NFC"));
}
function comparableLetters(s: string): string {
  // The printed hamza seat in a-imma can use dotless or dotted yeh.
  const letters = [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u0621\u06e5-\u06e8]/u.test(c)).join("").replace(/[ـ]/gu, "").replace(/ى/gu, "ي");
  return letters === "ابرهيم" ? "ابرهم" : letters;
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

it("anchors selected plural object suffixes on verb stems before moving sounds", () => {
  const mim = SELECTED_USUL.find(x => x.id === "mim-jam-moving")!;
  expect(mim.lines).toEqual([111]);
  expect(mim.bazzi).toEqual(["mim-damma-with-waw"]);
  expect(mim.qunbul).toEqual(mim.bazzi);
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(words);
  const hafs = new Map(corpora[2]!.map(x => [ref(x), x]));
  const hafsFollowing = new Map(corpora[2]!.slice(0, -1).map((x, i) => [ref(x), corpora[2]![i + 1]!]));
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const output: Record<string, number[][]> = {};
  const fullyExplained: Record<string, number[][]> = {};
  const otherDifferences: Record<string, number[][]> = {};
  const unresolvedNeighbors: Record<string, number[][]> = {};
  const withoutExactPair: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const all = corpora[index]!;
    const selected = new Map<string, { current: Word; next: Word }>();
    for (let i = 0; i + 1 < all.length; i++) {
      const current = all[i]!, next = all[i + 1]!;
      // This audit covers within-verse joins only, never a stop.
      const previous = i > 0 && all[i - 1]!.surah === current.surah ? all[i - 1]!.print : undefined;
      if (current.surah === next.surah && current.ayah === next.ayah && isSelectedPronoun(current.print, previous) && startsMoving(next.print)) {
        selected.set(ref(current), { current, next });
      }
    }
    const matched = new Set<string>();
    const pairs: number[][] = [], complete: number[][] = [], other: number[][] = [], neighbor: number[][] = [];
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
        if (!hNext || !startsMoving(hNext.print) || comparableLetters(hNext.print) !== comparableLetters(site.next.print)) {
          neighbor.push([surah, ta!, tw!, ha!, hw!, site.next.word]);
          continue;
        }
        expect(site.current.print).toContain("مُۥ");
        expect(h!.print).not.toContain("مُۥ");
        const pair = [surah, ta!, tw!, ha!, hw!, site.next.word];
        (site.current.print.replace(/مُۥ/gu, "مۡ") === h!.print ? complete : other).push(pair);
        matched.add(targetRef);
        pairs.push([surah, ta!, tw!, ha!, hw!, site.next.word]);
      }
    }
    const neighborKeys = new Set(neighbor.map(([s, a, w]) => key(s!, a!, w!)));
    const missing = [...selected].filter(([k]) => !matched.has(k) && !neighborKeys.has(k)).map(([, site]) => [site.current.surah, site.current.ayah, site.current.word]);
    expect(matched.size + neighbor.length + missing.length).toBe(selected.size);
    // This selected word has a different initial consonant in Hafs, so the
    // structural ledger carries it as a sourced gap rather than an exact pair.
    expect(missing).toEqual([[7, 186, 6]]);
    const gap = REVIEWED_QUNBUL_HAFS_ARAF.find(x => x.entry === "taqulu-yulhidun-nadharuhum")!;
    expect(SELECTED_FARSH.find(x => x.id === gap.entry)?.lines).toEqual([708, 709]);
    expect([gap.qunbul.ayah, gap.qunbul.word, gap.hafs.ayah, gap.hafs.word]).toEqual([186, 6, 186, 6]);
    const gapTarget = selected.get(key(7, 186, 6))!.current.print;
    const gapHafs = hafs.get(key(7, 186, 6))!.print;
    expect(gapTarget).toBe("وَنَذَرُهُمُۥ"); expect(gapHafs).toBe("وَيَذَرُهُمۡ");
    expect(gapTarget.replace("وَنَ", "وَيَ").replace(/مُۥ/gu, "مۡ")).toBe(gapHafs);
    expect(selected.size).toBeGreaterThan(0);
    output[name] = pairs;
    fullyExplained[name] = complete;
    otherDifferences[name] = other;
    unresolvedNeighbors[name] = neighbor;
    withoutExactPair[name] = missing;
    expect(complete.length + other.length).toBe(pairs.length);
    console.log(`${name}: ${complete.length} fully accounted, ${other.length} have further printed differences`);
    console.log(`${name}: ${neighbor.length} following-word correspondences remain for review`);
    console.log(`${name}: ${missing.length} non-exact word pair checked against its cited structural gap`);
    console.log(`${name}: ${pairs.length} selected verb–object joins`);
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_VERB_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-verb-sites.json", JSON.stringify({ entries: ["mim-jam-moving"], lines: [111],
      fields: ["surah", "targetAyah", "targetWord", "hafsAyah", "hafsWord", "followingTargetWord"], pairs: output, fullyExplained, otherDifferences, unresolvedNeighbors, withoutExactPair,
      resolvedGap: { surah: 7, targetAyah: 186, targetWord: 6, hafsAyah: 186, hafsWord: 6, entries: ["mim-jam-moving", "taqulu-yulhidun-nadharuhum"], lines: [111, 708, 709] } }) + "\n");
  }
}, 180000);

function key(surah: number, ayah: number, word: number) { return `${surah}:${ayah}:${word}`; }
