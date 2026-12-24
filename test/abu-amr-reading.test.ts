import { describe, expect, it } from "vitest";
import { soundedWords } from "../src/riwayat/abu-amr/stream.js";
import { derive } from "./abu-amr-derivation.js";
import { breathe, corpusPresent, readingOf, verses } from "./abu-amr-harness.js";

/** The words of the core against the outcome of the tables, which the proof
 * compares with the printed texts. What the core reads through its own steps
 * must sound the same in every word of both transmitters. */
const EXPLAINED: Record<string, string> = {
  // The transcription of the tables writes the alif of ana, or a second alif, as heard.
  "ʾana/ʾanā": "ana before a connecting hamza", "waʾana/waʾanā": "ana before a connecting hamza", "faddāraʾtum/faddārāʾtum": "one alif",
  "ʿaynsīnqāf/ʿsq": "names of the letters",
  // A merger inside the word, which the tables leave to the general rules.
  "basaṭtta/basaṭta": "ta into ta", "farraṭttum/farraṭtum": "ta into ta", "ʾaḥaṭttu/ʾaḥaṭtu": "ta into ta", "farraṭttu/farraṭtu": "ta into ta",
  // Two like letters written apart: the transcription of the print counts both and the doubling sign.
  "yudrikkumu/yudrikkkumu": "kaf into kaf", "yuwajjihhu/yuwajjihhhu": "ha into ha", "yukrihhunna/yukrihhhunna": "ha into ha", "biʾayyikumu/biʾayyyikumu": "one ya is a seat",
  "ʾaw/ʾā": "the still waw is written without a sign before its like",
  "lūlǣ/llūlǣ": "tanwin into lam", "waʾanlawi/waʾallawi": "nun into lam", "ʾallan/ʾanlan": "nun into lam",
  // The last words of three surahs stand at a pause, where the link is lost and nothing merges.
  "rabbahu/rabbahū": "pause", "yarahu/yarahū": "pause", "lkitābi/lkitāb": "pause", "lʾalbābi/lʾalbāb": "pause",
};
const CONNECTED_IBDAL = /^(?:ā|ī|ū)(?:t|ḏ)/u; // iʾti after a word: the vowel before decides, the script keeps that of the start

describe.skipIf(!corpusPresent)("the reading of the core, word by word", () => {
  it.each(["duri", "susi"] as const)("%s", { timeout: 120_000 }, async (who) => {
    const heard = new Map<string, string>(), unread: string[] = [];
    for (const { sura_no: s, aya_no: a } of verses[who]) {
      if (a % 40 === 0) await breathe();
      const reading = readingOf(who, s, a, who === "susi" ? { greatMergerVowel: "sukun" } : {});
      for (const w of soundedWords(reading)) heard.set(`${s}:${a}:${w.index}`, w.text);
      for (const i of reading.items) if (i.kind === "unresolved") unread.push(`${s}:${a}:${i.origin.word}`);
    }
    expect(unread).toEqual([]);
    const left: string[] = [], seen = new Set<string>();
    let same = 0;
    for (const { row, options } of derive(who).words) {
      if (!/[aiuāīū]/u.test(options[0]!) && row.duri[0]!.at[2] === 0) continue; // the letters that open a surah
      const mine = row[who].map((t) => heard.get(t.at.join(":")) ?? "?").join(""), theirs = options[0]!.replace(/ /gu, ""), pair = `${mine}/${theirs}`;
      if (mine === theirs) { same++; continue; }
      if (pair in EXPLAINED) { seen.add(pair); continue; }
      if (who === "susi" && CONNECTED_IBDAL.test(mine) && mine.slice(1) === theirs.slice(1)) continue;
      left.push(`${row[who][0]!.at.join(":")} ${pair}`);
    }
    expect(left).toEqual([]);
    expect(same).toBeGreaterThan(77_300);
    expect(seen.size).toBeGreaterThan(8);
  });
});
