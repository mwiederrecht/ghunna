import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BASE_LETTERS, DAGGER_ALIF, HAMZA, HAMZA_ABOVE, HAMZA_FAMILY, HAMZAT_WASL, SMALL_WAW, SMALL_YEH, TATWEEL, YEH, YEH_HAMZA } from "../src/chars.js";
import { greatIdgham, type Vowel } from "../src/riwayat/abu-amr/great-idgham.js";
import { QAF_KAF_LEXICAL_ANALYSES } from "../src/riwayat/abu-amr/qaf-kaf-lexical.js";
import { alignmentLedger, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";
import type { Word } from "../src/tokenizer.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no: number; aya_no: number; aya_text: string };
type HafsRow = { sora: number; aya_no: number; aya_text: string };
type Letter = { base: number; vowel: Vowel | null; shadda: boolean };
type Ref = { surah: number; ayah: number; wordIndex: number; letterIndex: number };
type Candidate = { surah: number; ayah: number; wordIndex: number; strength: "exact" | "weak" | "source-variant"; source?: string };
type Site = Ref & { result: "idgham" | "preceding-sakin" | "small-idgham" | "excluded-noun" | "undecided"; reason?: string; sources?: readonly string[]; susiEvidence?: "agrees" | "differs" | "unmatched"; susiWordIndex?: number; hafsCandidate?: Candidate };

/** Small private reader for this audit. It preserves underlying vowel marks;
 * printed shaddah is used only by the separate Sūsī evidence comparison. */
function words(text: string): Letter[][] {
  const result: Letter[][] = [];
  const content = text.replace(/[\s\u00a0]+[\u0660-\u0669]+\s*$/u, "");
  for (const spelling of content.split(/[\s\u00a0]+/u)) {
    const cps = [...spelling].map(ch => ch.codePointAt(0)!);
    const letters: Letter[] = [];
    const add = (base: number) => letters.push({ base, vowel: null, shadda: false });
    for (let i = 0; i < cps.length; i++) {
      const cp = cps[i]!;
      if (cp === 0x0622) { add(ALEF_HAMZA_ABOVE); add(ALEF); continue; }
      if (cp === TATWEEL && cps[i + 1] === HAMZA_ABOVE) { add(HAMZA); i++; continue; }
      if (cp === 0x066e) { add(YEH_HAMZA); continue; }
      if (BASE_LETTERS.has(cp) || [DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(cp)) { add(cp); continue; }
      const last = letters.at(-1);
      if (!last) continue;
      if (cp === 0x064e) last.vowel = "a";
      else if (cp === 0x0650) last.vowel = "i";
      else if (cp === 0x064f) last.vowel = "u";
      else if (cp === 0x0651) last.shadda = true;
    }
    if (letters.length) result.push(letters);
  }
  return result;
}
function key(word: readonly Letter[]): string {
  return word.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map(l => String.fromCodePoint(
    l.base === HAMZAT_WASL ? ALEF : l.base === ALEF_MAKSURA ? YEH : HAMZA_FAMILY.has(l.base) ? ALEF : l.base,
  )).join("");
}
/** Adapt only base identities for the shared skeletal matcher. The zero
 * offsets and empty vowels here are audit-only and are not sound input. */
function referenced(surah: number, ayah: number, wordIndex: number, letters: readonly Letter[]): ReferencedWord {
  const word: Word = { index: wordIndex, start: 0, end: 0, letters: letters.map(l => ({
    base: l.base, start: 0, end: 0, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null, ortho: [], hints: [],
  })) };
  return { surah, ayah, index: wordIndex, word };
}

describe.skipIf(Object.values(paths).some(path => !existsSync(path)))("within-word qaf–kaf evidence census", () => {
  it("records named-rule candidates and independently compares Susi print", () => {
    const d = JSON.parse(readFileSync(paths.duri, "utf8")) as Row[];
    const s = JSON.parse(readFileSync(paths.susi, "utf8")) as Row[];
    const h = JSON.parse(readFileSync(paths.hafs, "utf8")) as HafsRow[];
    const susiByRef = new Map(s.map(row => [`${row.sura_no}:${row.aya_no}`, row]));
    const analyses = new Map(QAF_KAF_LEXICAL_ANALYSES.map(a => [`${a.surah}:${a.ayah}:${a.wordIndex}`, a]));
    const usedAnalyses = new Set<string>();
    const duriSurahs = new Map<number, ReferencedWord[]>(), hafsSurahs = new Map<number, ReferencedWord[]>();
    for (const row of d) {
      const out = duriSurahs.get(row.sura_no) ?? []; duriSurahs.set(row.sura_no, out);
      words(row.aya_text).forEach((word, index) => out.push(referenced(row.sura_no, row.aya_no, index, word)));
    }
    for (const row of h) {
      const out = hafsSurahs.get(row.sora) ?? []; hafsSurahs.set(row.sora, out);
      words(row.aya_text).forEach((word, index) => out.push(referenced(row.sora, row.aya_no, index, word)));
    }
    const hafsCandidates = new Map<string, Candidate>();
    for (let surah = 1; surah <= 114; surah++) {
      for (const row of alignmentLedger(duriSurahs.get(surah) ?? [], hafsSurahs.get(surah) ?? [])) {
        if (row.kind !== "match") continue;
        hafsCandidates.set(`${row.target.surah}:${row.target.ayah}:${row.target.index}`,
          { surah: row.source.surah, ayah: row.source.ayah, wordIndex: row.source.index, strength: row.strength });
      }
    }
    // Al-Wafi on 825 identifies the first-person/third-person difference in
    // fa-nughriqakum. Require the two neighboring words and the remaining
    // word skeleton to agree before recording the three-edition alignment.
    const duriIsraa = words(d.find(row => row.sura_no === 17 && row.aya_no === 69)!.aya_text);
    const hafsIsraa = words(h.find(row => row.sora === 17 && row.aya_no === 69)!.aya_text);
    const qafKafMim = (word: readonly Letter[]) => word.some((letter, i) => letter.base === 0x0642 && word[i + 1]?.base === 0x0643 && word[i + 2]?.base === 0x0645);
    const di = duriIsraa.findIndex(qafKafMim), hi = hafsIsraa.findIndex(qafKafMim);
    expect(di).toBeGreaterThan(0); expect(hi).toBeGreaterThan(0);
    expect(key(duriIsraa[di]!).startsWith("فن")).toBe(true);
    expect(key(hafsIsraa[hi]!).startsWith("في")).toBe(true);
    expect(key(duriIsraa[di]!).slice(2)).toBe(key(hafsIsraa[hi]!).slice(2));
    expect(key(duriIsraa[di - 1]!)).toBe(key(hafsIsraa[hi - 1]!));
    expect(key(duriIsraa[di + 1]!)).toBe(key(hafsIsraa[hi + 1]!));
    hafsCandidates.set(`17:69:${di}`, { surah: 17, ayah: 69, wordIndex: hi, strength: "source-variant", source: "al-Wafi on 825" });
    const sites: Site[] = [];
    for (const row of d) {
      const dw = words(row.aya_text);
      const sr = susiByRef.get(`${row.sura_no}:${row.aya_no}`);
      if (!sr) throw new Error("Duri/Susi verse reference missing");
      const sw = words(sr.aya_text);
      dw.forEach((word, wordIndex) => {
        for (let i = 0; i + 2 < word.length; i++) {
          if (word[i]!.base !== 0x0642 || word[i + 1]!.base !== 0x0643 || word[i + 2]!.base !== 0x0645) continue;
          const candidate = hafsCandidates.get(`${row.sura_no}:${row.aya_no}:${wordIndex}`);
          const ref: Ref & { hafsCandidate?: Candidate } = { surah: row.sura_no, ayah: row.aya_no, wordIndex, letterIndex: i, ...(candidate ? { hafsCandidate: candidate } : {}) };
          // These observations are used only after a source/sound decision.
          const evidence = (merged: boolean): Pick<Site, "susiEvidence" | "susiWordIndex"> => {
            const candidates = sw.map((w, index) => ({ word: w, index })).filter(candidate => key(candidate.word) === key(word));
            if (candidates.length !== 1) return { susiEvidence: "unmatched" };
            const w = candidates[0]!.word;
            const j = w.findIndex((l, index) => l.base === 0x0642 && w[index + 1]?.base === 0x0643 && w[index + 2]?.base === 0x0645);
            if (j < 0) return { susiEvidence: "unmatched", susiWordIndex: candidates[0]!.index };
            const showsMerged = !w[j]!.vowel && w[j + 1]!.shadda;
            const showsDistinct = !!w[j]!.vowel && !w[j + 1]!.shadda;
            return { susiEvidence: (merged ? showsMerged : showsDistinct) ? "agrees" : "differs", susiWordIndex: candidates[0]!.index };
          };
          if (i + 3 !== word.length) { sites.push({ ...ref, result: "undecided", reason: "plural-mim suffix is not established" }); continue; }
          const previous = word[i - 1];
          if (!previous) { sites.push({ ...ref, result: "undecided", reason: "no preceding sound in the word" }); continue; }
          if (!previous.vowel && [ALEF, DAGGER_ALIF].includes(previous.base)) {
            sites.push({ ...ref, result: "preceding-sakin", sources: ["al-Wafi on 132–134"], ...evidence(false) }); continue;
          }
          if (!previous.vowel || !word[i]!.vowel || !word[i + 1]!.vowel) {
            const analysis = analyses.get(`${row.sura_no}:${row.aya_no}:${wordIndex}`);
            if (!analysis) { sites.push({ ...ref, result: "undecided", reason: "underlying moving sounds are not established" }); continue; }
            usedAnalyses.add(`${row.sura_no}:${row.aya_no}:${wordIndex}`);
            const result = analysis.analysis === "preceding-sakin" ? "preceding-sakin" : analysis.analysis === "qaf-sakin-small-idgham" ? "small-idgham" : "excluded-noun";
            sites.push({ ...ref, result, reason: analysis.id, sources: analysis.sources, ...evidence(result === "small-idgham") });
            continue;
          }
          const decision = greatIdgham({ transmitter: "susi", boundary: "within-word", connected: true, first: "ق", second: "ك",
            firstVowel: word[i]!.vowel!, secondVowel: word[i + 1]!.vowel!, before: "moving", firstHasTanwin: false,
            firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: "qaf-kaf-plural-mim" });
          expect(decision).toMatchObject({ kind: "reading", readings: ["idgham"], lines: [132, 133, 134] });
          sites.push({ ...ref, result: "idgham", sources: ["al-Wafi on 132–134"], ...evidence(true) });
        }
      });
    }
    expect(sites.some(site => site.surah === 2 && site.ayah === 20 && site.result === "idgham")).toBe(true);
    expect(sites.filter(site => site.surah === 2 && site.ayah === 62 && site.result === "preceding-sakin")).toHaveLength(2);
    const count = (result: Site["result"]) => sites.filter(site => site.result === result).length;
    expect(usedAnalyses.size).toBe(QAF_KAF_LEXICAL_ANALYSES.length);
    expect(new Set(sites.filter(site => site.result === "idgham").map(site => `${site.surah}:${site.ayah}:${site.wordIndex}:${site.letterIndex}`)).size).toBe(37);
    expect(count("idgham")).toBe(37); // al-Nashr vol. 1 p. 285 explicitly counts 37.
    expect(count("undecided")).toBe(0);
    expect(count("preceding-sakin")).toBe(16);
    expect(count("small-idgham")).toBe(1);
    expect(count("excluded-noun")).toBe(2);
    const optionalDuri = words(d.find(row => row.sura_no === 66 && row.aya_no === 5)!.aya_text);
    const optionalSusi = words(s.find(row => row.sura_no === 66 && row.aya_no === 5)!.aya_text);
    const optionalWordIndex = optionalDuri.findIndex(word => word.some((letter, index) => letter.base === 0x0642 && word[index + 1]?.base === 0x0643 && word[index + 2]?.base === 0x0646));
    expect(optionalWordIndex).toBeGreaterThanOrEqual(0);
    const optionalWord = optionalDuri[optionalWordIndex]!;
    const optionalLetterIndex = optionalWord.findIndex((letter, index) => letter.base === 0x0642 && optionalWord[index + 1]?.base === 0x0643 && optionalWord[index + 2]?.base === 0x0646);
    const optional = greatIdgham({ transmitter: "susi", boundary: "within-word", connected: true, first: "ق", second: "ك", firstVowel: "a", secondVowel: "u", before: "moving", firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: "tallaqakunna" });
    expect(optional).toMatchObject({ readings: ["idgham", "izhar"], lines: [135] });
    const optionalSusiMatches = optionalSusi.map((word, index) => ({ word, index })).filter(candidate => key(candidate.word) === key(optionalWord));
    expect(optionalSusiMatches).toHaveLength(1);
    const optionalSusiWord = optionalSusiMatches[0]!.word;
    const optionalSusiLetter = optionalSusiWord.findIndex((letter, index) => letter.base === 0x0642 && optionalSusiWord[index + 1]?.base === 0x0643 && optionalSusiWord[index + 2]?.base === 0x0646);
    expect(optionalSusiLetter).toBeGreaterThanOrEqual(0);
    expect(!optionalSusiWord[optionalSusiLetter]!.vowel && optionalSusiWord[optionalSusiLetter + 1]!.shadda).toBe(true);
    const totals = { candidates: sites.length, idgham: count("idgham"), precedingSakin: count("preceding-sakin"), smallIdgham: count("small-idgham"), excludedNoun: count("excluded-noun"), undecided: count("undecided"),
      printAgrees: sites.filter(site => site.susiEvidence === "agrees").length,
      printDiffers: sites.filter(site => site.susiEvidence === "differs").length,
      printUnmatched: sites.filter(site => site.susiEvidence === "unmatched").length,
      hafsCandidates: sites.filter(site => site.hafsCandidate !== undefined).length,
      hafsWeak: sites.filter(site => site.hafsCandidate?.strength === "weak").length,
      hafsSourceVariant: sites.filter(site => site.hafsCandidate?.strength === "source-variant").length };
    expect(totals.printDiffers).toBe(0);
    expect(totals.printUnmatched).toBe(0);
    expect(totals.hafsCandidates).toBe(56);
    expect(totals.hafsSourceVariant).toBe(1);
    console.info("Within-word qaf–kaf evidence:", totals, "plus one optional site");
    const optionalHafsCandidate = hafsCandidates.get(`66:5:${optionalWordIndex}`);
    if (process.env.ABU_AMR_WRITE_QAF_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/qaf-kaf-audit.json", JSON.stringify({
      status: "Qaf-kaf-mim candidates; two noun exclusions use al-Nashr's exhaustive lexical list and are marked separately. Printed Susi signs are comparison evidence, never rule inputs. Hafs matches are skeletal candidates requiring review.",
      source: "al-Shatibiyyah 132–134, al-Wafi there, and al-Nashr vol. 1 p. 285", editions: paths,
      referenceIndex: "zero-based per verse among words with recognized base letters; letterIndex is within that word", totals, sites,
      optional: { surah: 66, ayah: 5, wordIndex: optionalWordIndex, letterIndex: optionalLetterIndex, susiWordIndex: optionalSusiMatches[0]!.index, ...(optionalHafsCandidate ? { hafsCandidate: optionalHafsCandidate } : {}), readings: ["idgham", "izhar"], sources: ["al-Wafi on 135", "al-Nashr vol. 1 p. 285"] },
    }) + "\n");
  }, 120_000);
});
