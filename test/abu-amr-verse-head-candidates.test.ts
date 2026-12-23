import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, BASE_LETTERS, YEH_HAMZA } from "../src/chars.js";
import type { Letter as TokenLetter, Word } from "../src/tokenizer.js";
import { inclination } from "../src/riwayat/abu-amr/inclination.js";
import { INCLINED_VERSE_END_SURAHS } from "../src/riwayat/abu-amr/selected-usul.js";
import { REVIEWED_IWAD_VERSE_HEADS, REVIEWED_PLURAL_WAW_HEAD } from "../src/riwayat/abu-amr/verse-head-morphology.js";
import { alignmentLedger, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";

const path = "vendor/riwayat/kfgqpc/doori/DooriData_v09.json";
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const susiPath = "vendor/riwayat/kfgqpc/soosi/SoosiData09.json";
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Ref = { surah: number; ayah: number; index: number };
type Head = Ref & { classification: string; hafsSupport?: Ref; susiSupport?: Ref; sourceLines?: number[]; sources?: string[]; grammar?: string; sourceId?: string };
const tanwin = /[\u064b\u064c\u064d\u0656\u0657\u065e]/u;
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
const refKey = (ref: Ref) => `${ref.surah}:${ref.ayah}:${ref.index}`;
function referenced(rows: Row[], surah: number): ReferencedWord[] {
  const out: ReferencedWord[] = [];
  for (const row of rows.filter(item => (item.sura_no ?? item.sora) === surah)) {
    let index = 0;
    for (const spelling of row.aya_text.split(/[\s\u00a0]+/u)) {
      const tokenLetters: TokenLetter[] = [];
      let pos = 0;
      const add = (base: number) => tokenLetters.push({ base, start: pos, end: pos + 1, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null, ortho: [], hints: [] });
      for (const ch of spelling) {
        const cp = ch.codePointAt(0)!;
        if (cp === 0x0622) { add(ALEF_HAMZA_ABOVE); add(ALEF); }
        else if (cp === 0x066e) add(YEH_HAMZA);
        else if (BASE_LETTERS.has(cp)) add(cp);
        pos++;
      }
      if (!tokenLetters.length) continue;
      const word: Word = { letters: tokenLetters, start: 0, end: pos, index };
      out.push({ surah, ayah: row.aya_no, index: index++, word });
    }
  }
  return out;
}

describe("eleven-surah verse heads: provisional lexical candidates", () => {
  it.skipIf(!existsSync(path) || !existsSync(hafsPath) || !existsSync(susiPath))("keeps ambiguous written endings for morphological review", () => {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const hafsRows = JSON.parse(readFileSync(hafsPath, "utf8")) as Row[];
    const susiRows = JSON.parse(readFileSync(susiPath, "utf8")) as Row[];
    const hafsWords = new Map<string, Letter[]>();
    for (const row of hafsRows) {
      const surah = row.sura_no ?? row.sora!;
      if (!(INCLINED_VERSE_END_SURAHS as readonly number[]).includes(surah)) continue;
      row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length).forEach((word, index) =>
        hafsWords.set(refKey({ surah, ayah: row.aya_no, index }), word));
    }
    const exactHafs = new Map<string, Ref>();
    const exactSusi = new Map<string, Ref>();
    for (const surah of INCLINED_VERSE_END_SURAHS)
      for (const aligned of alignmentLedger(referenced(rows, surah), referenced(hafsRows, surah)))
        if (aligned.kind === "match" && aligned.strength === "exact")
          exactHafs.set(refKey(aligned.target), { surah, ayah: aligned.source.ayah, index: aligned.source.index });
    for (const surah of INCLINED_VERSE_END_SURAHS)
      for (const aligned of alignmentLedger(referenced(rows, surah), referenced(susiRows, surah)))
        if (aligned.kind === "match" && aligned.strength === "exact")
          exactSusi.set(refKey(aligned.target), { surah, ayah: aligned.source.ayah, index: aligned.source.index });
    const heads: Head[] = [];
    const iwadByRef = new Map(REVIEWED_IWAD_VERSE_HEADS.map(item => [refKey({ surah: item.ref[0], ayah: item.ref[1], index: item.ref[2] }), item]));
    const pluralWawRef = refKey({ surah: REVIEWED_PLURAL_WAW_HEAD.ref[0], ayah: REVIEWED_PLURAL_WAW_HEAD.ref[1], index: REVIEWED_PLURAL_WAW_HEAD.ref[2] });
    for (const row of rows) {
      const surah = row.sura_no ?? row.sora!;
      if (!(INCLINED_VERSE_END_SURAHS as readonly number[]).includes(surah)) continue;
      const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
      const lastWord = words.at(-1)!, last = lastWord.at(-1)!;
      const previous = lastWord.at(-2);
      let classification: string | null = null;
      if (last.base === "ا" || last.base === "ى") {
        if (!previous || tanwin.test(last.marks) || tanwin.test(previous.marks)) classification = "unclassified-stop-morphology";
        else if (!previous.marks.includes("\u064e")) classification = "unclassified-preceding-vowel";
        else {
          const afterRa = previous.base === "ر";
          const reading = inclination({ transmitter: "duri", lexicalCase: "eleven-surah-verse-end", connected: false,
            following: "unknown", alifAfterRa: afterRa, alifIsTanwinReplacement: false, followingIsJalala: false });
          expect(reading.kind).toBe("reading");
          if (reading.kind !== "reading") throw new Error("source-named head not classified");
          expect(reading.options[0]!.quality).toBe(afterRa ? "imala" : "taqlil");
          classification = afterRa ? "candidate-imala" : "candidate-taqlil";
        }
      } else if (last.marks.includes("\u0670")) classification = "unclassified-final-small-alif";
      if (classification) {
        const ref = { surah, ayah: row.aya_no, index: words.length - 1 };
        const stem = lastWord.map(letter => letter.base).join("").replace(/ى/gu, "ي");
        const reviewedIwad = iwadByRef.get(refKey(ref));
        if (reviewedIwad) {
          // The fixed grammatical identity and verse reference select the
          // source rule. Printed tanwin is checked only afterward as evidence.
          expect(last.base).toBe("ا");
          expect(tanwin.test(last.marks) || !!previous && tanwin.test(previous.marks)).toBe(true);
          expect(inclination({ transmitter: "duri", lexicalCase: "eleven-surah-verse-end", connected: false,
            following: "unknown", alifAfterRa: false, alifIsTanwinReplacement: true, followingIsJalala: false }).kind).toBe("not-covered");
          const susiSupport = exactSusi.get(refKey(ref));
          expect(susiSupport, reviewedIwad.id).toBeDefined();
          heads.push({ ...ref, classification: "context-reviewed-tanwin-replacement-excluded", sourceId: reviewedIwad.id, grammar: reviewedIwad.grammar, ...(susiSupport ? { susiSupport } : {}),
            sourceLines: [306, 307, 308], sources: ["al-Wafi on 306–308", "al-Budur al-Zahira on the inclined verse heads of Ta Ha, al-Maarij, al-Naziat and Abasa"] });
          continue;
        }
        if (refKey(ref) === pluralWawRef) {
          expect(last.base).toBe("ا");
          expect(previous?.base).toBe("و");
          const susiSupport = exactSusi.get(refKey(ref));
          expect(susiSupport).toBeDefined();
          heads.push({ ...ref, classification: REVIEWED_PLURAL_WAW_HEAD.classification, sourceId: REVIEWED_PLURAL_WAW_HEAD.id, ...(susiSupport ? { susiSupport } : {}),
            sourceLines: [168, 169, 170], sources: [REVIEWED_PLURAL_WAW_HEAD.source] });
          continue;
        }
        // Al-Wafi explicitly identifies these Abu Amr readings, resolving
        // the morphology that prevented a simple Hafs correspondence.
        if (classification === "unclassified-final-small-alif" &&
            ((surah === 20 && row.aya_no === 11 && stem === "طوي") || (surah === 75 && row.aya_no === 36 && stem === "تمني"))) {
          const lines = stem === "طوي" ? [306, 307, 308, 316, 317, 872, 873] : [306, 307, 308, 316, 317, 1092];
          const reading = inclination({ transmitter: "duri", lexicalCase: "eleven-surah-verse-end", connected: false,
            following: "unknown", alifAfterRa: false, alifIsTanwinReplacement: false, followingIsJalala: false });
          expect(reading.kind === "reading" && reading.options[0]?.quality).toBe("taqlil");
          heads.push({ ...ref, classification: "source-named-original-alif-taqlil", sourceLines: lines });
          continue;
        }
        // Al-Wafi 337–338 expressly names these original-alif words before
        // tanwin. Do not generalize the classification to other endings:
        // their alif could instead be the replacement added at a stop.
        if (classification === "unclassified-stop-morphology") {
          const named = ["هدي", "مسمي", "مولي", "مصلي", "مفتري", "مصفي", "ضحي", "سوي", "سدي", "قري", "غزي"];
          if (named.some(item => stem === item || stem === "و" + item || stem === "ف" + item)) {
            const afterRa = previous?.base === "ر";
            const reading = inclination({ transmitter: "duri", lexicalCase: "eleven-surah-verse-end", connected: false,
              following: "unknown", alifAfterRa: afterRa, alifIsTanwinReplacement: false, alifFollowedByTanwin: true, followingIsJalala: false });
            expect(reading.kind).toBe("reading");
            if (reading.kind !== "reading") throw new Error("source-named original alif not classified");
            const quality = afterRa ? "imala" : "taqlil";
            expect(reading.options[0]!.quality).toBe(quality);
            heads.push({ ...ref, classification: `source-named-original-alif-${quality}`, sourceLines: [337, 338], sources: ["al-Wafi on 337–338", "al-Nashr vol. 2 p. 73"] });
            continue;
          }
          // These are the six concrete iwaḍ examples in al-Wafi 306–308;
          // other tanwin spellings remain open rather than being inferred.
          const replacement = ["همس", "ضنك", "نسف", "علم", "ظلم", "عزم"];
          const beforeAlif = last.base === "ا" ? stem.slice(0, -1) : "";
          if (replacement.some(item => beforeAlif === item || beforeAlif === "و" + item || beforeAlif === "ف" + item)) {
            expect(inclination({ transmitter: "duri", lexicalCase: "eleven-surah-verse-end", connected: false,
              following: "unknown", alifAfterRa: false, alifIsTanwinReplacement: true, followingIsJalala: false }).kind).toBe("not-covered");
            heads.push({ ...ref, classification: "source-named-tanwin-replacement-excluded", sourceLines: [306, 307, 308] });
            continue;
          }
        }
        const support = exactHafs.get(refKey(ref));
        if (support && ["unclassified-final-small-alif", "unclassified-preceding-vowel"].includes(classification)) {
          const hWord = hafsWords.get(refKey(support)), hLast = hWord?.at(-1), hPrev = hWord?.at(-2);
          // Only a direct exact lexical correspondence and an unambiguous
          // Hafs alif with preceding fatha can supply a candidate. Earlier
          // source-driven farsh may still change Abu Amr's morphology, so
          // these remain candidates, not proven target sounds.
          if (hLast && hPrev && ["ا", "ى"].includes(hLast.base) && hPrev.marks.includes("\u064e") &&
              !tanwin.test(hLast.marks) && !tanwin.test(hPrev.marks) && !/[\u0654\u0655]/u.test(hLast.marks) &&
              !/[\u0654\u0655]/u.test(last.marks)) {
            classification = hPrev.base === "ر" ? "hafs-supported-candidate-imala" : "hafs-supported-candidate-taqlil";
            heads.push({ ...ref, classification, hafsSupport: support });
            continue;
          }
        }
        heads.push({ ...ref, classification });
      }
    }
    expect(heads.some(head => head.classification === "candidate-taqlil")).toBe(true);
    expect(heads.some(head => head.classification.startsWith("source-named-original-alif-"))).toBe(true);
    expect(heads.filter(head => head.classification === "context-reviewed-tanwin-replacement-excluded")).toHaveLength(REVIEWED_IWAD_VERSE_HEADS.length);
    expect(heads.filter(head => head.classification === "silent-plural-alif")).toHaveLength(1);
    const counts: Record<string, number> = {};
    for (const head of heads) counts[head.classification] = (counts[head.classification] ?? 0) + 1;
    if (process.env.ABU_AMR_WRITE_HEAD_CANDIDATES === "1") writeFileSync("src/riwayat/abu-amr/verse-head-candidates.json", JSON.stringify({
      status: "Partial written-alif candidates, not a complete verse-head census. Hafs-supported cases still need source-driven Abu Amr morphology; tanwin, small alif, omitted alif and lexical exceptions remain open.",
      source: "al-Shatibiyyah 306–308 and 316–317 with al-Wafi", counts, heads,
    }) + "\n");
  });
});
