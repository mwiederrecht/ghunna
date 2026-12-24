import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Word = { surah: number; ayah: number; word: number; print: string };
const ref = (x: Word) => `${x.surah}:${x.ayah}:${x.word}`;
const key = (s: number, a: number, w: number) => `${s}:${a}:${w}`;
function base(s: string) {
  return [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
}
// These particles have a lexical long vowel; no printed length mark selects a site.
function selectedParticle(s: string, following?: string) {
  // Idhan abadan in al-Kahf is the tanwined adverb, not conditional idha.
  if (base(s) === "اذا" && following && base(following) === "ابدا") return false;
  return /^(?:و|ف)?(?:لا|اذا|هذا|لما|بما|مما|كما|فيما|قالوا|موسى|عيسى|كلما|انما)$/u.test(base(s));
}
function initialQat(s: string) { return /^[أإ]/u.test(s.normalize("NFC")); }
function comparable(s: string) {
  const letters = base(s).replace(/[ءـ]/gu, "").replace(/ى/gu, "ي");
  // The editions also spell Ibrahim with and without a written ya.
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

it("checks additional lexical long-vowel words before a written qat hamza", () => {
  expect(selectedParticle("اذا", "ابدا")).toBe(false);
  expect(selectedParticle("اذا", "اراد")).toBe(true);
  const entry = SELECTED_USUL.find(x => x.id === "munfasil")!;
  expect(entry.lines).toEqual([168, 169, 170]);
  expect(entry.bazzi).toEqual(["2"]); expect(entry.qunbul).toEqual(["2"]);
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(words), hafs = new Map(corpora[2]!.map(x => [ref(x), x]));
  const nextHafs = new Map(corpora[2]!.slice(0, -1).map((x, i) => [ref(x), corpora[2]![i + 1]!]));
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const pairsByEdition: Record<string, number[][]> = {}, fullyExplained: Record<string, number[][]> = {}, otherDifferences: Record<string, number[][]> = {}, unresolvedNeighbors: Record<string, number[][]> = {}, withoutExactPair: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const selected = new Map<string, { current: Word; next: Word }>(), all = corpora[index]!;
    for (let i = 0; i + 1 < all.length; i++) {
      const current = all[i]!, next = all[i + 1]!;
      if (current.surah === next.surah && current.ayah === next.ayah && selectedParticle(current.print, next.print) && initialQat(next.print)) selected.set(ref(current), { current, next });
    }
    const matched = new Set<string>(), pairs: number[][] = [], complete: number[][] = [], other: number[][] = [], neighbor: number[][] = [];
    for (const [surahText, rows] of Object.entries(inventory.pairs[name]!)) {
      const surah = Number(surahText);
      for (const [ta, tw, ha, hw] of rows) {
        const targetRef = key(surah, ta!, tw!), site = selected.get(targetRef);
        if (!site) continue;
        const h = hafs.get(key(surah, ha!, hw!)), hn = nextHafs.get(key(surah, ha!, hw!));
        expect(h && selectedParticle(h.print)).toBe(true);
        expect(hn?.surah).toBe(surah);
        expect(hn?.print.normalize("NFC")).toMatch(/^[أإء]/u);
        const pair = [surah, ta!, tw!, ha!, hw!, site.next.word];
        if (comparable(hn!.print) !== comparable(site.next.print)) { neighbor.push(pair); continue; }
        // A maddah mark in Hafs is corroborating evidence only. Retain every
        // pair with any further difference for independent review.
        const q = site.current.print.normalize("NFD");
        const hp = h!.print.normalize("NFD");
        expect(hp).toContain("ٓ");
        (q === hp.replace(/ٓ/gu, "") ? complete : other).push(pair);
        pairs.push(pair); matched.add(targetRef);
      }
    }
    const neighborKeys = new Set(neighbor.map(([s, a, w]) => key(s!, a!, w!)));
    const missing = [...selected].filter(([k]) => !matched.has(k) && !neighborKeys.has(k)).map(([, site]) => [site.current.surah, site.current.ayah, site.current.word]);
    expect(matched.size + neighbor.length + missing.length).toBe(selected.size);
    expect(pairs.length).toBeGreaterThan(0);
    pairsByEdition[name] = pairs; fullyExplained[name] = complete; otherDifferences[name] = other; unresolvedNeighbors[name] = neighbor; withoutExactPair[name] = missing;
    console.log(`${name}: ${pairs.length} words; ${complete.length} fully accounted, ${other.length} have further differences; ${neighbor.length} neighbors and ${missing.length} missing exact pairs need review`);
  }
  if (process.env.IBN_KATHIR_WRITE_MUNFASIL_EXTRA_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/munfasil-extra-sites.json", JSON.stringify({ entries: ["munfasil"], lines: [168, 169, 170],
      fields: ["surah", "targetAyah", "targetWord", "hafsAyah", "hafsWord", "followingTargetWord"], pairs: pairsByEdition, fullyExplained, otherDifferences, unresolvedNeighbors, withoutExactPair }) + "\n");
  }
}, 180000);
