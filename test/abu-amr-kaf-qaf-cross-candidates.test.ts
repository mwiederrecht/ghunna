import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { greatIdgham, type Vowel } from "../src/riwayat/abu-amr/great-idgham.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Ref = { surah: number; ayah: number; index: number };
type Word = { ref: Ref; letters: Letter[] };
const refKey = (ref: Ref) => `${ref.surah}:${ref.ayah}:${ref.index}`;
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function words(rows: Row[]): Word[] {
  return rows.flatMap(row => row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length).map((word, index) => ({
    ref: { surah: row.sura_no ?? row.sora!, ayah: row.aya_no, index }, letters: word,
  })));
}
const vowel = (letter: Letter): Exclude<Vowel, "sukun"> | null => letter.marks.includes("\u064e") ? "a" : letter.marks.includes("\u0650") ? "i" : letter.marks.includes("\u064f") ? "u" : null;
const key = (word: Word) => word.letters.map(letter => letter.base).join("").replace(/ٱ/gu, "ا");
const tanwin = /[\u064b\u064c\u064d\u0656\u0657\u065e]/u;

describe("cross-word kaf before qaf: provisional source-rule candidates", () => {
  it.skipIf(Object.values(paths).some(path => !existsSync(path)))("keeps unclassified junctions and compares only source-selected decisions", () => {
    const d = words(JSON.parse(readFileSync(paths.duri, "utf8")) as Row[]);
    const s = words(JSON.parse(readFileSync(paths.susi, "utf8")) as Row[]);
    const susiByRef = new Map(s.map((word, index) => [refKey(word.ref), { word, index }]));
    const sites: { first: Ref; second: Ref; sourceDecision: string; susiPrint: string }[] = [];
    for (let i = 0; i + 1 < d.length; i++) {
      const firstWord = d[i]!, secondWord = d[i + 1]!;
      if (firstWord.ref.surah !== secondWord.ref.surah) continue;
      const first = firstWord.letters.at(-1)!, second = secondWord.letters[0]!;
      if (first.base !== "ك" || second.base !== "ق") continue;
      const prev = firstWord.letters.at(-2);
      const a = vowel(first), b = vowel(second);
      let sourceDecision: string;
      // Al-Wāfī 139–140 names wa-tarakūka qāʾiman as a preceding-sākin exclusion.
      if (firstWord.ref.surah === 62 && key(firstWord).endsWith("تركوك") && key(secondWord).startsWith("قا")) sourceDecision = "prevented-preceding-sakin";
      else if (tanwin.test(first.marks) || first.marks.includes("\u0651")) sourceDecision = "prevented-by-tanwin-or-shadda";
      // The private reader retains the explicit Duri sukun sign on the
      // preceding sound. In yahzunka, nun is concealed before kaf; Ghayth
      // al-Nafʿ vol. 1 pp. 299 and 495 identifies it as sakin.
      else if (prev && (/[\u0652\u06e1]/u.test(prev.marks) || key(firstWord).endsWith("يحزنك"))) sourceDecision = "prevented-preceding-sakin";
      else if (!a || !b || !prev) sourceDecision = "unclassified-underlying-vowels";
      else if (vowel(prev)) {
        const result = greatIdgham({ transmitter: "susi", boundary: "between-words", connected: true, first: "ك", second: "ق", firstVowel: a, secondVowel: b,
          before: "moving", firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: "ordinary" });
        expect(result).toMatchObject({ kind: "reading", readings: ["idgham"], lines: [139, 140] });
        sourceDecision = "idgham";
      } else sourceDecision = "unclassified-preceding-sound";
      // Check the independently selected Duri word correspondence first.
      // Susi outcome signs are read only after that source decision.
      let susiPrint = "not-compared";
      if (sourceDecision === "idgham" || sourceDecision === "prevented-preceding-sakin" || sourceDecision === "prevented-by-tanwin-or-shadda") {
        const aligned = susiByRef.get(refKey(firstWord.ref));
        const next = aligned && s[aligned.index + 1];
        if (!aligned || !next || refKey(next.ref) !== refKey(secondWord.ref) || key(aligned.word) !== key(firstWord) || key(next) !== key(secondWord)) susiPrint = "unresolved-word-alignment";
        else {
          const sf = aligned.word.letters.at(-1)!, sn = next.letters[0]!;
          susiPrint = !vowel(sf) && sn.marks.includes("\u0651") ? "printed-merge" : vowel(sf) && !sn.marks.includes("\u0651") ? "printed-no-merge" : "ambiguous-print";
        }
      }
      sites.push({ first: firstWord.ref, second: secondWord.ref, sourceDecision, susiPrint });
    }
    expect(sites.length).toBeGreaterThan(0);
    expect(sites.filter(site => site.sourceDecision === "idgham").length).toBeGreaterThan(0);
    expect(sites.filter(site => site.sourceDecision === "prevented-preceding-sakin")).toHaveLength(7);
    expect(sites.find(site => site.first.surah === 7 && site.first.ayah === 143)).toMatchObject({ sourceDecision: "prevented-preceding-sakin", susiPrint: "printed-merge" });
    const counts = Object.fromEntries([...new Set(sites.map(site => site.sourceDecision))].map(label => [label, sites.filter(site => site.sourceDecision === label).length]));
    if (process.env.ABU_AMR_WRITE_CROSS_KAF_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/cross-kaf-qaf-candidates.json", JSON.stringify({
      status: "Partial candidates only, not a full site census: unclassified sounds and unresolved word alignments remain. Printed merger signs never select the source decision.",
      source: "al-Shatibiyyah 138–140 with al-Wafi; Ghayth al-Naf vol. 1 on al-Araf, Yunus and Ya-Sin, vol. 2 on al-Muzzammil", counts, sites,
    }) + "\n");
  });
});
