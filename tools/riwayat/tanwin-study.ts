/** Development study: derive candidate vocalized word forms from the
 * independently supplied Tanzil text; KFGQPC small mīm is used only for the
 * coverage comparison, never to construct the candidate list. */
import { readFileSync, writeFileSync } from "node:fs";
import { BEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { hasExplicitArticle, tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
const candidates = new Set<string>();
const lines = readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n");
let previousSurah = "", previousWords: ReturnType<typeof tokenize>["words"] = [];
for (const line of lines) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  const { words } = tokenize(parts[2]!);
  // At a continuous verse boundary, the last tanwīn of one verse can meet
  // the bāʾ at the beginning of the next. Never cross a sūrah boundary here.
  const previous = previousSurah === parts[0] ? previousWords.at(-1) : undefined;
  if (previous && words[0]?.letters[0]?.base === BEH) {
    const tanwin = previous.letters.find((l) => l.tanwin !== null)?.tanwin;
    if (tanwin) candidates.add(`${tanwinSkeleton(previous)}:${tanwin}`);
  }
  previousSurah = parts[0]!;
  previousWords = words;
  for (let i = 0; i + 1 < words.length; i++) {
    const word = words[i]!;
    if (words[i + 1]!.letters[0]?.base !== BEH) continue;
    const tanwin = word.letters.find((l) => l.tanwin !== null)?.tanwin;
    if (tanwin) candidates.add(`${tanwinSkeleton(word)}:${tanwin}`);
  }
}
// Tanzil can spell initial hamzah plus a long alif as two letters where the
// KFGQPC profile spells their carrier as one alif plus a dagger alif. The
// latter is removed by tanwinSkeleton. Restrict the alias to āyah: a general
// alias would confuse the connecting-hamzah imperative iʾti with āyāt.
for (const candidate of [...candidates]) {
  if (candidate.startsWith("ااية:")) candidates.add(candidate.slice(1));
}
// Other exact aliases where this profile omits the written carrier but keeps
// the long vowel as a dagger alif; keep these individual to avoid homographs.
for (const [source, alias] of [["لازب:kasr", "لزب:kasr"], ["فناظرة:damm", "فنظرة:damm"], ["االهة:fath", "الهة:fath"]] as const) {
  if (candidates.has(source)) candidates.add(alias);
}
if (process.argv.includes("--write")) {
  const values = [...candidates].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/tanwin-iqlab-lexicon.ts", `/** Vocalized word-form candidates derived from the bundled Tanzil Ḥafṣ text;\n * see tools/riwayat/tanwin-study.ts. No KFGQPC hint determines this list. */\nexport const TANWIN_IQLAB_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
const rows: Array<{ sura_no: number; aya_no: number }> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
const corpus = loadRiwayahCorpus(rows);
let covered = 0, falsePositive = 0, missed = 0;
const falseExamples: string[] = [], missedExamples: string[] = [];
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!;
  const { words } = tokenize(text, { profile: "kfgqpc" });
  for (let i = 0; i + 1 < words.length; i++) {
    const word = words[i]!;
    const last = word.letters.at(-1)!;
    if (words[i + 1]!.letters[0]?.base !== BEH || !last.vowel || last.tanwin) continue;
    const v = last.vowel === "fatha" ? "fath" : last.vowel === "damma" ? "damm" : "kasr";
    const predicted = !hasExplicitArticle(word) && candidates.has(`${tanwinSkeleton(word)}:${v}`);
    const marked = last.hints.includes(0x06e2); // evaluation only
    if (predicted && marked) covered++;
    if (predicted && !marked) { falsePositive++; if (falseExamples.length < 5) falseExamples.push(`${row.sura_no}:${row.aya_no} ${tanwinSkeleton(word)}:${v}`); }
    if (!predicted && marked) { missed++; if (missedExamples.length < 20) missedExamples.push(`${row.sura_no}:${row.aya_no} ${tanwinSkeleton(word)}:${v}`); }
  }
}
console.log(JSON.stringify({ candidateForms: candidates.size, covered, falsePositive, missed, falseExamples, missedExamples }, null, 2));
