import { existsSync, readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { DURI_ABU_AMR, SUSI, type RiwayahParams } from "../src/riwayah.js";
import { annotateDuri, annotateSusi } from "../src/riwayat/abu-amr/engine.js";
import type { SharedAnnotateOptions, VerseReadings } from "../src/riwayat/common/core.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import type { Reading } from "../src/riwayat/common/phonology.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { tokenize } from "../src/tokenizer.js";
import type { Transmitter } from "../src/riwayat/abu-amr/word-readings.js";

/** The sounds behind the entries: the reading that the core makes of a verse
 * before it names the rules, with the same neighbours as `annotateVerse`. */
const path = (name: string) => `vendor/riwayat/kfgqpc/${name}.json`;
const FILES = { duri: path("doori/DooriData_v09"), susi: path("soosi/SoosiData09") };
export const corpusPresent = Object.values(FILES).every((f) => existsSync(f));
const load = (file: string) => JSON.parse(readFileSync(file, "utf8")) as { sura_no: number; aya_no: number }[];
export const verses = corpusPresent ? { duri: load(FILES.duri), susi: load(FILES.susi) } : { duri: [], susi: [] };
export const corpora = corpusPresent ? { duri: loadRiwayahCorpus(verses.duri), susi: loadRiwayahCorpus(verses.susi) } : undefined;
export const PARAMS = { duri: DURI_ABU_AMR, susi: SUSI };
const tanzil = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
}));

export function readingOf(who: Transmitter, surah: number, ayah: number, change: Partial<RiwayahParams> = {}, opts: Pick<SharedAnnotateOptions, "stopAt" | "startFresh"> & { mode?: "continue" | "stop" } = {}): Reading {
  const corpus = corpora![who], text = corpus.get(surah, ayah)!, next = corpus.get(surah, ayah + 1), previous = corpus.get(surah, ayah - 1);
  const aligned = (a: number) => alignedTanzilWords(corpus, tanzil, surah, a, true)!, mode = opts.mode ?? "continue", readings: VerseReadings = {};
  (who === "duri" ? annotateDuri : annotateSusi)(tokenize(text, { profile: "kfgqpc" }), { ...opts, mode, readings, riwayah: { ...PARAMS[who], ...change },
    verseRef: { surah, ayah }, alignedSourceWords: aligned(ayah),
    ...(next ? { followingText: next, alignedFollowingWords: aligned(ayah + 1) } : surah < 114 ? { nextSurah: surah + 1 } : {}),
    ...(previous ? { precedingText: previous, alignedPrecedingWords: aligned(ayah - 1) } : {}) });
  return readings[mode]!;
}

/** Long loops give way to the runner now and then, or it takes them for dead. */
export const breathe = (): Promise<void> => new Promise((next) => setImmediate(next));
