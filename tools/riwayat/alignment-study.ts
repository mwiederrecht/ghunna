/** Exploratory word alignment; output is reference-only and not corpus text. */
import { readFileSync } from "node:fs";
import { tokenize, type Word } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignWords } from "../../src/riwayat/common/word-alignment.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
type RefWord = { surah: number; ayah: number; index: number; word: Word };
const target = new Map<number, RefWord[]>(), source = new Map<number, RefWord[]>();
for (let surah = 1; surah <= 114; surah++) for (let ayah = 1; ; ayah++) {
  const text = corpus.get(surah, ayah); if (!text) break;
  const list = target.get(surah) ?? []; for (const word of tokenize(text, { profile: "kfgqpc" }).words) list.push({ surah, ayah, index: word.index, word }); target.set(surah, list);
}
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const [s,a,text] = line.split("|"); if (!s || !a || !text) continue;
  const surah = +s, ayah = +a, list = source.get(surah) ?? []; for (const word of tokenize(text).words) list.push({ surah, ayah, index: word.index, word }); source.set(surah, list);
}
const counts: Record<string,number> = { exact: 0, weak: 0, unmatched: 0 }, examples: string[] = [];
const queries = new Set(["2:195:يكن", "3:15:قل", "7:193:ام", "11:69:تخف", "5:50:تتبع", "2:259:اجعل", "29:45:اتل"]);
for (let surah = 1; surah <= 114; surah++) {
  const a = target.get(surah) ?? [], b = source.get(surah) ?? [];
  const alignment = alignWords(a.map(x => x.word), b.map(x => x.word));
  for (let i = 0; i < a.length; i++) {
    const match = alignment[i]; counts[match?.strength ?? "unmatched"]!++;
    const w = a[i]!, query = `${surah}:${w.ayah}:${tanwinSkeleton(w.word)}`;
    if (queries.has(query)) {
      const peer = match && b[match.sourceIndex];
      examples.push(`${query} → ${peer ? `${peer.surah}:${peer.ayah}:${peer.index} ${tanwinSkeleton(peer.word)} ${match!.strength}` : "unmatched"}`);
    }
  }
  await new Promise<void>(resolve => setImmediate(resolve));
}
console.log(JSON.stringify({ counts, examples }, null, 2));
