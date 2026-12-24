import { existsSync, readFileSync } from "node:fs";
import { DAGGER_ALIF, HAMZA, HAMZAT_WASL } from "../src/chars.js";
import { tokenize, type Letter } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { soundsOf } from "./shubah-sounds.js";

/** The printed texts of Ḥafṣ and Shuʿbah (King Fahd Complex), word beside
 * word. They are evidence in tests only; nothing here is an input to a rule. */
const path = (name: string) => `vendor/riwayat/kfgqpc/${name}.json`;
const SHUBAH = path("shouba/ShoubaData08"), HAFS = path("hafs/hafsData_v18");
export const corpusPresent = existsSync(SHUBAH) && existsSync(HAFS);

export interface Token {
  readonly raw: string;
  readonly letters: readonly Letter[];
  readonly sounds: string;
}
export interface Row {
  /** Sūrah, verse, and word from 0 in the text of Shuʿbah. */
  readonly surah: number;
  readonly ayah: number;
  readonly word: number;
  readonly at: string;
  readonly hafs: Token;
  readonly shubah: Token;
  readonly next?: Token;
  readonly verseEnd: boolean;
}

/** Three places where one of the files leaves out or adds a space. */
const SPACING: Record<string, RegExp> = {
  "hafs 36:22": /^(وَمَا)(لِ)/u, "hafs 37:17": /^(أَوَ)(ء)/u, "shubah 41:51": /(وَن\S*?ا)(ب)/u,
};
const STRUCTURE = /[\u06d6-\u06db\u06de\u06e9]/gu;

function read(edition: "hafs" | "shubah") {
  const rows = (JSON.parse(readFileSync(edition === "hafs" ? HAFS : SHUBAH, "utf8")) as { sura_no?: number; sora?: number; aya_no: number }[])
    .map((r) => ({ ...r, sura_no: r.sura_no ?? r.sora! }));
  const corpus = loadRiwayahCorpus(rows);
  return { rows, tokens: (surah: number, ayah: number): Token[] => {
    const join = SPACING[`${edition} ${surah}:${ayah}`];
    const text = corpus.get(surah, ayah)!, spaced = join ? text.replace(join, "$1 $2") : text;
    if (join && spaced === text) throw new Error("the spacing has changed");
    return tokenize(spaced, { profile: "kfgqpc" }).words.map((w) => {
      // In faddāraʾtum (2:72) the text of Ḥafṣ writes the hamzah on a small alif.
      const letters = w.letters.filter((l, i) => !(l.base === DAGGER_ALIF && w.letters[i + 1]?.base === HAMZA && !w.letters[i + 1]!.vowel && w.letters[1]?.base === HAMZAT_WASL && w.letters[i + 1]!.sukun));
      return { raw: [...spaced].slice(w.start, w.end).join("").replace(STRUCTURE, ""), letters, sounds: soundsOf(letters) };
    });
  } };
}

let cached: Row[] | undefined;
/** Both texts count the verses as the Kūfans do, so words pair by place. */
export function rows(): readonly Row[] {
  if (cached) return cached;
  const hafs = read("hafs"), shubah = read("shubah");
  if (hafs.rows.length !== 6236 || shubah.rows.length !== 6236) throw new Error("the corpus is not complete");
  cached = shubah.rows.flatMap(({ sura_no: surah, aya_no: ayah }) => {
    const h = hafs.tokens(surah, ayah), s = shubah.tokens(surah, ayah);
    if (h.length !== s.length) throw new Error(`the texts cannot be paired at ${surah}:${ayah}`);
    return s.map((token, word): Row => ({ surah, ayah, word, at: `${surah}:${ayah}:${word}`, hafs: h[word]!, shubah: token, ...(s[word + 1] ? { next: s[word + 1]! } : {}), verseEnd: word === s.length - 1 }));
  });
  return cached;
}
