import { readFileSync } from "node:fs";
import { REVIEWED_SPANS, type SpanRef } from "../src/riwayat/abu-amr/reviewed-spans.js";
import { INTERROGATIVE_PREFIX_IDENTITIES } from "../src/riwayat/abu-amr/interrogative-prefixes.js";
import { NAMED_SEGMENTATION_CASES } from "../src/riwayat/abu-amr/named-segmentation.js";
import type { MergerWord, MergerLetter } from "../src/riwayat/abu-amr/great-idgham-census.js";
import type { Before, Vowel } from "../src/riwayat/abu-amr/great-idgham.js";

const files = { duri: "doori/DooriData_v09", susi: "soosi/SoosiData09", hafs: "hafs/hafsData_v18" };
type Raw = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Edition = keyof typeof files;
export interface Token { ref: SpanRef; text: string }
export interface Span { duri: Token[]; susi: Token[]; hafs: Token[] }

function read(edition: Edition) {
  const rows: Raw[] = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/" + files[edition] + ".json", "utf8"));
  const bySurah: Token[][] = Array.from({ length: 115 }, () => []);
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    let i = 0;
    for (const text of row.aya_text.split(/\s+/u)) if (/[ء-غف-يٮٱ]/u.test(text))
      bySurah[surah]!.push({ ref: [surah, row.aya_no, i++], text });
  }
  return bySurah;
}

/** An independent alignment. Walk all three editions by order over a whole
 * surah, using the cited lexical splits instead of similarity scores. */
export function* editions() {
  const d = read("duri"), s = read("susi"), h = read("hafs");
  const starts = new Map<string, [number, number, number]>();
  for (const x of INTERROGATIVE_PREFIX_IDENTITIES) starts.set(String(x.ref), [1, 2, 1]);
  for (const x of NAMED_SEGMENTATION_CASES) starts.set(String(x.duri[0]), [x.duri.length, x.susi.length, x.duri.length]);
  for (const x of REVIEWED_SPANS) starts.set(String(x.duri[0]), [x.duri.length, x.susi.length, x.hafs.length]);
  for (let n = 1; n <= 114; n++) {
    const a = d[n]!, b = s[n]!, c = h[n]!, spans: Span[] = [];
    let i = 0, j = 0, k = n === 1 ? 4 : 0;
    while (i < a.length) {
      const [p, q, r] = starts.get(String(a[i]!.ref)) ?? [1, 1, 1];
      spans.push({ duri: a.slice(i, i+p), susi: b.slice(j, j+q), hafs: c.slice(k, k+r) });
      i += p; j += q; k += r;
    }
    if (i !== a.length || j !== b.length || k !== c.length) throw Error("unbalanced surah " + n);
    yield { n, spans, basmala: n === 1 ? h[1]!.slice(0, 4) : [] };
  }
}

export function bases(text: string) {
  return [...text.replace(/ـٔ/gu, "ء").normalize("NFD").matchAll(/([ء-غف-يٮٱ])([^ء-غف-يٮٱ]*)/gu)].map(([, char, marks]) =>
    ({ base: /[ٕٔ]/u.test(marks!) || char === "ٮ" ? "ء" : char === "ٱ" ? "ا" : char!, marks: marks! }));
}
const vowel = (marks: string): Vowel => /َ/u.test(marks) ? "a" : /ُ/u.test(marks) ? "u" : /ِ/u.test(marks) ? "i" : "sukun";

/** Use ordinary vowels of the unmerged reading. No Sūsī result, sukūn
 * glyph, link, added shaddah on the second word or madd sign is an input. */
export function underlying({ref, text}: Token, next?: Token): MergerWord {
  const raw = bases(text), name = raw.map(l => l.base).join("");
  // A small mim can stand for tanwin before ba. Identify the indefinite
  // nouns in this environment by morphology, independent of the sign.
  // Other uses, e.g. a construct before a genitive, are not excluded.
  // Ghayth, final mudgham list, expressly rules out makul li-ilaf.
  // The two indefinite endings are also tanwin before a basmala.
  const indefiniteBeforeBa = next ? next.text.startsWith("ب") &&
    /^(?:كاتب|وسارب|قدم|ذهاب|حزب|كسراب|لازب|باب|بعذاب)$/u.test(name)
    : /^(?:مءكول|مريب)$/u.test(name);
  const letters: MergerLetter[] = [];
  for (const [i, l] of raw.entries()) {
    const prev = letters.at(-1), prevVowel = letters.at(-2)?.vowel;
    let before: Before = !prev ? "none" : prev.vowel !== "sukun" ? "moving" : "consonant-sukun";
    // Long vowels without a full carrier. In particular, David's second
    // waw and the plural ending -iyyin do not make dal or nun eligible.
    if (prev && (/ٰ/u.test(raw[i-1]!.marks) || /داود$/u.test(name) && l.base === "د" && prev.base === "و"
      || /(?:ءبرهم|النبين|الءمين)$/u.test(name) && i === raw.length - 1)) before = "long-vowel";
    if (name === "هذن" && l.base === "ن") before = "lin";
    if (prev?.vowel === "sukun") {
      if (/^[اى]$/u.test(prev.base) || prev.base === "ء" && name !== "بارءكم") before = "long-vowel";
      if (/^[يو]$/u.test(prev.base)) before = prevVowel === "a" ? "lin" : "long-vowel";
    }
    const v = vowel(l.marks);
    // Al-Wāfī 146–148. Distinguish address after a silent radical
    // from feminine nominal tāʾ and from the two imperatives.
    const personalTa = (/^(?:ءوتيت|رءيت)$/u.test(name) || l.base === "ت" && i === raw.length-1 &&
      (before === "consonant-sukun" || /ءت$/u.test(name) && name !== "ولتءت") && !/[اة]ت$/u.test(name)) && i === raw.length-1;
    letters.push({ base: l.base, before, vowel: v, personalTa, tanwin: /[ًٌٍٖٗٞ]/u.test(l.marks) ||
        (i === raw.length - 1 && (indefiniteBeforeBa)),
      doubled: i > 0 && l.marks.includes("ّ") });
  }
  // 602 is already merged in both editions. Restore the verbal ending.
  if (name === "بيت" && next?.text.startsWith("ط")) letters.at(-1)!.vowel = "a";
  // The retained added ya intervenes (423). The second output of
  // a reader must carry this even when written as a miniature ya.
  if (name === "يهدين" && ref[0] === 18 && next?.text.startsWith("ر")) letters.push({base:"ي",vowel:"sukun",before:"moving"});
  return { ref, letters, joinNext: true };
}
