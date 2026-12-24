import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Word = { surah: number; ayah: number; word: number; print: string };
const key = (s: number, a: number, w: number) => `${s}:${a}:${w}`;
// Identify the lexical word by its written base letters, independently of
// the small printed reading sign and the sourced transmitter choice.
function isSirat(s: string): boolean {
  const base = [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
  return /[صس]ر(?:ا)?ط/u.test(base);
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

it("finds every written sirat form and checks the sourced transmitter split", () => {
  const entry = SELECTED_USUL.find(x => x.id === "sirat")!;
  expect(entry.lines).toEqual([108, 109]);
  expect(entry.bazzi).toEqual(["sad"]); expect(entry.qunbul).toEqual(["sin"]);
  const corpora = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"].map(words);
  const bazzi = new Map(corpora[0]!.filter(x => isSirat(x.print)).map(x => [key(x.surah, x.ayah, x.word), x]));
  const qunbul = new Map(corpora[1]!.filter(x => isSirat(x.print)).map(x => [key(x.surah, x.ayah, x.word), x]));
  const hafs = new Map(corpora[2]!.filter(x => isSirat(x.print)).map(x => [key(x.surah, x.ayah, x.word), x]));
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const matchedQ = new Set<string>(), matchedH = new Set<string>();
  const pairs: number[][] = [];
  for (const [surahText, rows] of Object.entries(inventory.pairs["qunbul-hafs"]!)) {
    const surah = Number(surahText);
    for (const [qa, qw, ha, hw] of rows) {
      const qkey = key(surah, qa!, qw!), hkey = key(surah, ha!, hw!);
      const q = qunbul.get(qkey);
      if (!q) continue;
      const b = bazzi.get(qkey), h = hafs.get(hkey);
      expect(b).toBeDefined(); expect(h).toBeDefined();
      expect(q.print).toContain("ۜ");
      expect(b!.print).not.toContain("ۜ");
      expect(q.print.replace(/ۜ/gu, "")).toBe(h!.print);
      matchedQ.add(qkey); matchedH.add(hkey);
      pairs.push([surah, qa!, qw!, ha!, hw!]);
    }
  }
  expect(matchedQ.size).toBe(qunbul.size);
  expect(matchedH.size).toBe(hafs.size);
  expect(bazzi.size).toBe(qunbul.size);
  expect(pairs.length).toBeGreaterThan(0);
  console.log(`Qunbul–Hafs: ${pairs.length} source-identified sirat word pairs`);
  if (process.env.IBN_KATHIR_WRITE_SIRAT_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/sirat-sites.json", JSON.stringify({ entry: "sirat", lines: [108, 109],
      fields: ["surah", "qunbulAyah", "qunbulWord", "hafsAyah", "hafsWord"], pairs }) + "\n");
  }
}, 180000);
