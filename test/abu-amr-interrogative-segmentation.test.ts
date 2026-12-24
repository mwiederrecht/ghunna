import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { sakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";
import { INTERROGATIVE_PREFIX_IDENTITIES } from "../src/riwayat/abu-amr/interrogative-prefixes.js";
import { NAMED_SEGMENTATION_CASES } from "../src/riwayat/abu-amr/named-segmentation.js";
import { YA_IDAFA_BEFORE_OTHER_SOUND } from "../src/riwayat/abu-amr/selected-ya-idafa.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
type Candidate = { target: Ref[]; source: Ref[]; overlap: "unique" | "ambiguous" };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");
function initialAwMoves(word: string): boolean {
  const chars = [...word.normalize("NFD")];
  const alif = chars.indexOf("ا"), waw = chars.indexOf("و", alif + 1);
  if (alif < 0 || waw < 0) return false;
  let end = waw + 1;
  while (end < chars.length && !BASE_LETTERS.has(chars[end]!.codePointAt(0)!)) end++;
  return chars.slice(alif + 1, waw).includes("\u064e") && chars.slice(waw + 1, end).includes("\u064e");
}
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks source-identified interrogative prefixes against split spellings", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
  const audit = JSON.parse(readFileSync("src/riwayat/abu-amr/segmentation-candidates.json", "utf8")) as { candidates: Candidate[] };
  const word = (edition: keyof typeof paths, ref: Ref) => {
    const row = editions[edition].find(item => (item.sura_no ?? item.sora) === ref.surah && item.aya_no === ref.ayah);
    expect(row).toBeDefined();
    return row!.aya_text.split(/\s+/u).filter(item => /[\u0621-\u064a]/u.test(item))[ref.index]!;
  };
  const reviewed: { duri: Ref; susi: Ref[]; lexeme: string; lines: readonly number[]; printedFatha: { duri: boolean; susi: boolean } }[] = [];
  const stems: Record<string, string> = { "a-wa-la": "اولا", "a-wa-kullama": "اوكلما", "a-wa-man": "اومن", "a-wa-amina": "اوامن", "a-wa-laysa": "اوليس", "a-wa-abauna": "اوءاباونا", "a-wa-lam": "اولم" };
  for (const candidate of audit.candidates) {
    if (candidate.overlap !== "unique" || candidate.target.length !== 1 || candidate.source.length < 2) continue;
    const prefix = word("susi", candidate.source[0]!);
    const combined = word("duri", candidate.target[0]!);
    const target = candidate.target[0]!;
    const source = INTERROGATIVE_PREFIX_IDENTITIES.find(item => item.ref[0] === target.surah && item.ref[1] === target.ayah && item.ref[2] === target.index);
    if (!source) continue;
    // Identity and morphology select the rule; spelling and vowel signs are
    // then checked as independent evidence, never used to choose the rule.
    expect(key(prefix)).toBe("او");
    expect(key(combined)).toBe(stems[source.lexeme]);
    expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: false, precedingVowel: "a", classification: "ordinary", secondOfTwoHamzasInOneWord: false }).treatment).toBe("not-applicable");
    reviewed.push({ duri: target, susi: candidate.source, lexeme: source.lexeme, lines: source.lines, printedFatha: { duri: initialAwMoves(combined), susi: initialAwMoves(prefix) } });
  }
  expect(INTERROGATIVE_PREFIX_IDENTITIES).toHaveLength(41);
  expect(reviewed).toHaveLength(41);
  expect(reviewed.every(item => item.printedFatha.duri && item.printedFatha.susi)).toBe(true);
  const named = NAMED_SEGMENTATION_CASES.map(site => {
    const tupleRef = ([surah, ayah, index]: readonly [number, number, number]): Ref => ({ surah, ayah, index });
    const duri = site.duri.map(tupleRef), susi = site.susi.map(tupleRef);
    const equal = (a: Ref, b: Ref) => a.surah === b.surah && a.ayah === b.ayah && a.index === b.index;
    expect(audit.candidates.some(candidate => candidate.overlap === "unique" && candidate.target.length === duri.length && candidate.source.length === susi.length &&
      candidate.target.every((ref, i) => equal(ref, duri[i]!)) && candidate.source.every((ref, i) => equal(ref, susi[i]!)))).toBe(true);
    const d = duri.map(ref => key(word("duri", ref))).join(""), s = susi.map(ref => key(word("susi", ref))).join("");
    expect(d).toBe(s);
    return { id: site.id, duri, susi, lines: site.lines, context: site.context };
  });
  expect(YA_IDAFA_BEFORE_OTHER_SOUND.find(entry => entry.id === "maliya-la-ara")).toMatchObject({ lines: [416], transmitters: ["duri", "susi"], continuation: "sakin" });
  if (process.env.ABU_AMR_WRITE_INTERROGATIVE_SEGMENTATION === "1") writeFileSync("src/riwayat/abu-amr/interrogative-segmentation-audit.json", JSON.stringify({
    status: "The interrogative a-wa prefixes and three named word splits are identified; the remaining sounds are not certified by this audit. Printed vowels are comparison evidence only.",
    source: "Lexical interrogative identities and al-Shatibiyyah 216–217, 416, 692, 773–774, 789–793, 944 and 996 with al-Wafi; edition-specific spacing is external evidence",
    counts: { totalCandidates: audit.candidates.length, reviewedPrefix: reviewed.length, named: named.length }, reviewed, named,
  }) + "\n");
});
