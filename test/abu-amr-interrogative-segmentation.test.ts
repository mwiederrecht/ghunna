import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { sakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";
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
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("identifies split interrogative prefixes without certifying the rest of the reading", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
  const audit = JSON.parse(readFileSync("src/riwayat/abu-amr/segmentation-candidates.json", "utf8")) as { candidates: Candidate[] };
  const word = (edition: keyof typeof paths, ref: Ref) => {
    const row = editions[edition].find(item => (item.sura_no ?? item.sora) === ref.surah && item.aya_no === ref.ayah);
    expect(row).toBeDefined();
    return row!.aya_text.split(/\s+/u).filter(item => /[\u0621-\u064a]/u.test(item))[ref.index]!;
  };
  const reviewed: { duri: Ref; susi: Ref[]; lines: number[] }[] = [];
  for (const candidate of audit.candidates) {
    if (candidate.overlap !== "unique" || candidate.target.length !== 1 || candidate.source.length < 2) continue;
    const prefix = word("susi", candidate.source[0]!);
    const combined = word("duri", candidate.target[0]!);
    if (key(prefix) !== "او" || !key(combined).startsWith("او") || !initialAwMoves(prefix) || !initialAwMoves(combined)) continue;
    // Only the moving initial hamza and the split are analyzed here. The
    // following word may have a separate reading that still needs review.
    expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: false, precedingVowel: "a", classification: "ordinary", secondOfTwoHamzasInOneWord: false }).treatment).toBe("not-applicable");
    reviewed.push({ duri: candidate.target[0]!, susi: candidate.source, lines: [216, 217] });
  }
  expect(reviewed.length).toBeGreaterThan(0);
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
    status: "The moving interrogative prefix and three named word splits are identified; complete sound readings are not certified by this audit.",
    source: "al-Shatibiyyah 216–217, 416, 773–774 and 944 with al-Wafi; edition-specific spacing is external evidence",
    counts: { totalCandidates: audit.candidates.length, reviewedPrefix: reviewed.length, named: named.length }, reviewed, named,
  }) + "\n");
});
