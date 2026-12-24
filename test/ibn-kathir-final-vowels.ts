import { expect } from "vitest";
import { annotateVerse, tokenize } from "../src/index.js";
import type { Word } from "../src/tokenizer.js";
import type { Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";
import { corpus, PARAMS, rest } from "./ibn-kathir-signs.js";

/** Rawm and ishmām (370–375) on every word that can end in a vowel of
 * joining: every plural mīm, and every ḍammah or kasrah before a connecting
 * hamzah. The text itself is the evidence: a borrowed vowel is met nowhere
 * but there, and the word is met with a still end; a vowel of the word's own
 * is met before moving letters too. */
const MARK = { fatha: "a", kasra: "i", damma: "u" } as const, WASL = 0x671, SMALL = [0x6e5, 0x6e6], MIM = 0x645, HEH = 0x647, TEH = 0x62a, TEH_MARBUTA = 0x629;
const spelling = (word: Word) => word.letters.map((l) => String.fromCodePoint(l.base) + (l.vowel ? MARK[l.vowel] : "") + (l.shadda ? "~" : "")).join("").replace(/^[وف]a(?=...)/u, "");
const bare = (form: string) => form.replace(/[aiu~]/gu, "");
/** Jussives and commands whose still end is met nowhere else in the text, read
 * one by one. A tāʾ after fatḥah, and a yāʾ, are not listed. */
const COMMANDS = "يشإ يفتح يفسح تعبد تزد تطرد يناد جٰهد يحادد ليحذر ذر يذكر ليتنافس يايس يايءس ٱقصص حرض ٱصنع يطع نتبع يستمع يرفع يوفق يشاقق ٱترك نهلك ليتوكل تدخل يرسل ٱدخل يتبدل مهل يدخل رتل يلعن لٰكن يهن يسكن ألو".split(" ");

/** Mīms of the root after a kāf, met only before a connecting hamzah. */
const ROOT_MIM = ["حكم", "ٱلبكم", "أحكم", "يحكم"];

export async function checkFinalVowels(reader: Transmitter): Promise<void> {
  const text = corpus(reader), all: { at: readonly [number, number, number]; word: Word; next: Word | undefined }[] = [];
  for (let surah = 1; surah <= 114; surah++) for (let ayah = 1, verse; (verse = text.get(surah, ayah)) !== undefined; ayah++) {
    const { words } = tokenize(verse, { profile: "kfgqpc" });
    words.forEach((word, i) => all.push({ at: [surah, ayah, i], word, next: words[i + 1] }));
  }
  const joins = (next: Word | undefined) => next?.letters[0]?.base === WASL, moving = new Set<string>(), still = new Set<string>();
  for (const { word, next } of all) {
    const last = word.letters.at(-1)!;
    if (last.vowel && !last.tanwin && next && !joins(next)) moving.add(spelling(word));
    if (!last.vowel && !last.tanwin && !last.shadda) still.add(spelling(word));
  }
  const ways = ([surah, ayah, index]: readonly [number, number, number]) => {
    const result = annotateVerse(surah, ayah, { corpus: text, riwayah: PARAMS[reader], stopAt: index }), word = tokenize(result.text, { profile: "kfgqpc" }).words[index]!;
    const from = word.letters.filter((letter) => !SMALL.includes(letter.base)).at(-1)!.start;
    return result.annotations.filter((entry) => entry.rule === "waqf-vowel" && entry.range[0] >= from && entry.range[0] < word.end).map((entry) => entry.wajh!.options.join(" ")).join();
  };
  const count = { mim: 0, own: 0, borrowed: 0, idhin: 0 }, faults: string[] = [], unread = new Set<string>();
  const expectWays = (entry: (typeof all)[number], wanted: string) => { const found = ways(entry.at); if (found !== wanted) faults.push(`${entry.at.join(":")} ${spelling(entry.word)}: ${found || "none"}`); };
  for (const [n, entry] of all.entries()) {
    if (n % 50 === 0) await rest();
    const { word, next } = entry, letters = word.letters, last = letters.at(-1)!, form = spelling(word);
    if (SMALL.includes(last.base) && letters.at(-2)?.base === MIM) { count.mim++; expectWays(entry, ""); continue; }
    if (last.tanwin === "kasr" && /[ءئٕ]i.$/u.test(form) && /^(يaوم|حiين)/u.test(form)) { count.idhin++; expectWays(entry, ""); continue; }
    if (!joins(next) || last.vowel !== "damma" && last.vowel !== "kasra") continue;
    if ([HEH, TEH_MARBUTA].includes(last.base)) { if (last.base === TEH_MARBUTA) expectWays(entry, ""); continue; }
    const own = last.vowel === "damma" ? "sukun rawm ishmam" : "sukun rawm", noted = last.base === TEH && ways(entry.at) === "";
    if (last.base === MIM && last.vowel === "damma" && !moving.has(form)) {
      // The rest are plural mīms, and verbs and nouns met nowhere else.
      const plural = /[كهتءؤ][ui]~?م/u.test(form.slice(-5)) && !ROOT_MIM.includes(bare(form));
      if (plural) count.mim++;
      expectWays(entry, plural ? "" : own);
    } else if (moving.has(form)) { count.own++; if (!noted) expectWays(entry, own); }
    else if (still.has(form.slice(0, -1)) && last.vowel === "kasra") { count.borrowed++; expectWays(entry, ""); }
    else if (last.vowel === "kasra" && ways(entry.at) === "" && last.base !== TEH && last.base !== 0x64a) unread.add(bare(form));
  }
  expect(faults).toEqual([]);
  expect([...unread].filter((form) => !COMMANDS.includes(form))).toEqual([]);
  expect(count.mim).toBeGreaterThan(6900);
  expect(count.idhin).toBeGreaterThan(65);
  expect(count.own).toBeGreaterThan(1250);
  expect(count.borrowed).toBeGreaterThan(330);
}
