import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, MEEM, NOON } from "../src/chars.js";
import { SHUBAH } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

/** The signs of the printed text as outside evidence: every class of them is
 * compared with what the engine says of the same letter when verses are
 * joined, and every difference has a named cause. */
const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const MADDAH = "\u0653", ZERO = /[\u0652\u06e0]/u, SUKUN = "\u06e1", SMALL_MIM = /[\u06e2\u06ed]/u, INCLINED = "\u065c", NEXT_TANWIN = /[\u0656\u0657\u065e]/u;
const NUN = /^(?:ikhfa-haqiqi|idgham-bighunnah|idgham-bila-ghunnah|iqlab|izhar-halqi|izhar-mutlaq)$/u;

it.skipIf(!existsSync(path))("agrees with the signs of the print, class by class", () => {
  const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number }[], corpus = loadRiwayahCorpus(rows);
  const agree: Record<string, number> = {}, causes: Record<string, number> = {}, unexplained: string[] = [];
  const good = (name: string) => { agree[name] = (agree[name] ?? 0) + 1; };
  const differ = (what: string, cause: string | false | undefined, at: string) => {
    if (cause) causes[cause] = (causes[cause] ?? 0) + 1; else unexplained.push(`${at}: ${what}`);
  };
  for (const { sura_no: surah, aya_no: ayah } of rows) {
    const { text, annotations } = annotateVerse(surah, ayah, { corpus, riwayah: SHUBAH }), chars = [...text];
    const words = tokenize(text, { profile: "kfgqpc" }).words, endOfSurah = corpus.get(surah, ayah + 1) === undefined;
    const inclined = new Set(annotations.filter((a) => a.rule === "imala-kubra").map((a) => a.range[0]));
    for (const word of words) word.letters.forEach((letter, i) => {
      const at = `${surah}:${ayah}:${word.index} ${chars.slice(word.start, word.end).join("")}`, sign = chars.slice(letter.start, letter.end).join("");
      const here = annotations.filter((a) => a.range[0] === letter.start), last = endOfSurah && word.index === words.length - 1;
      const next = words[word.index + 1] ?? undefined, joinsWasl = next ? chars[next.start] === "ٱ" : /^[^\u0621-\u064a\u0671]*ٱ/u.test(corpus.get(surah, ayah + 1) ?? "");

      const long = here.some((a) => a.rule.startsWith("madd-") && a.rule !== "madd-arid-lissukun" && a.rule !== "madd-lin" && a.counts! >= 4), maddah = sign.includes(MADDAH);
      if (long && maddah) good("long madd");
      else if (long || maddah) differ("maddah", maddah && HAMZA_FAMILY.has(letter.base) && "maddah stands for the alif after a hamzah", at);

      const nun = here.find((a) => NUN.test(a.rule))?.rule, tanwin = !!letter.tanwin || !!letter.vowel && SMALL_MIM.test(sign);
      const opening = !word.letters.some((l) => l.vowel || l.tanwin);
      if (tanwin || letter.base === NOON && !letter.vowel && !letter.shadda && !opening) {
        const printed = SMALL_MIM.test(sign) ? "iqlab" : (letter.tanwin ? !NEXT_TANWIN.test(sign) : sign.includes(SUKUN)) ? "clear" : "joined";
        const read = nun === "iqlab" ? "iqlab" : nun?.startsWith("izhar") ? "clear" : nun ? "joined" : undefined;
        if (printed === read) good(`nūn ${read}`);
        else differ(`nūn ${printed}, read ${read}`, !read && (last ? "the end of a sūrah, printed as joined to the basmalah" : tanwin && printed === "clear" && joinsWasl && "tanwīn takes a kasrah before a connecting hamzah"), at);
      }
      if (letter.base === MEEM && !letter.vowel && !letter.tanwin && !letter.shadda && !opening && !sign.includes(INCLINED)) {
        const mim = here.find((a) => a.rule.endsWith("-shafawi"))?.rule, clear = sign.includes(SUKUN);
        if (mim && (mim === "izhar-shafawi") === clear) good("mīm"); else differ(`mīm, read ${mim}`, last && "the end of a sūrah, printed as joined to the basmalah", at);
      }
      const silent = here.find((a) => a.rule === "silent");
      if (silent && ZERO.test(sign)) good("silent letter");
      else if (ZERO.test(sign)) differ("a zero on a sounded letter", undefined, at);
      else if (silent) differ("silent", /dropped in connection/u.test(silent.derivation) ? "a long vowel dropped before a connecting hamzah has no sign"
        : word.letters[i + 1]?.base === DAGGER_ALIF ? "a wāw or yāʾ under a small alif has no sign"
          : joinsWasl && letter.start === word.letters.at(-1)!.start ? "the alif of anā before a connecting hamzah has no sign" : at.startsWith("68:6:0") && "the first yāʾ of bi-ayyikum has no sign", at);

      let alif = i + 1;
      while (word.letters[alif]?.base === ALEF_MAKSURA && word.letters[alif + 1]?.base === DAGGER_ALIF) alif++;
      const entry = [letter.start, word.letters[alif]?.start].some((start) => start !== undefined && inclined.has(start));
      if (sign.includes(INCLINED)) { if (entry) good("inclination"); else differ("inclination", undefined, at); }
    });
    for (const a of annotations.filter((x) => x.rule === "imala-kubra")) agree["inclined entries"] = (agree["inclined entries"] ?? 0) + (a ? 1 : 0);
  }
  expect(unexplained).toEqual([]);
  expect(agree).toMatchObject({ inclination: 79, "inclined entries": 79 });
  expect(agree["long madd"]).toBeGreaterThan(5300);
  expect(Object.keys(causes).sort()).toEqual([
    "a long vowel dropped before a connecting hamzah has no sign", "a wāw or yāʾ under a small alif has no sign", "maddah stands for the alif after a hamzah",
    "tanwīn takes a kasrah before a connecting hamzah", "the alif of anā before a connecting hamzah has no sign", "the end of a sūrah, printed as joined to the basmalah",
    "the first yāʾ of bi-ayyikum has no sign"]);
}, 60_000);
