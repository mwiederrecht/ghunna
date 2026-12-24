/** A second derivation of Shuʿbah's reading, straight from the printed letters
 * and vowels, compared with the library on every letter of the text:
 *   node --import tsx tools/riwayat/shubah-second-reading.ts [SHARD/SHARDS]
 * Joined: elevation, qalqalah, weight of rāʾ, nasalisation, long vowels,
 * silent letters. Stopped on every word: the ways of the last vowel; the next
 * word then starts, with the vowel of its connecting hamzah. It prints each
 * kind of difference with its places and no text of the corpus. */
import { readFileSync } from "node:fs";
import { annotateVerse, loadRiwayahCorpus, SHUBAH, type Annotation } from "../../src/index.js";

const corpus = loadRiwayahCorpus(readFileSync("vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "utf8"));
const [shard, shards] = (process.argv[2] ?? "0/1").split("/").map(Number) as [number, number];

const LETTER = /[\u0621-\u063a\u0641-\u064a\u0670\u0671\u06e5-\u06e7]/u, SIGN = /[\u064b-\u065f\u06d6-\u06ed]/u;
const SUKUN = "\u06e1", UNREAD = "\u0652", SHADDA = "\u0651", FATHA = "\u064e", DAMMA = "\u064f", KASRA = "\u0650", INCLINED = "\u065c";
const NUNATED = /[\u064b-\u064d\u0656\u0657\u065e]/u, DAMM_TANWIN = /[\u064c\u065e]/u;
interface Printed { readonly base: string; signs: string; readonly point: number; readonly word: number }

const found = new Map<string, string[]>();
const report = (kind: string, place: string) => { const places = found.get(kind) ?? []; places.push(place); found.set(kind, places); };

function printed(text: string): { letters: Printed[]; words: string[] } {
  const letters: Printed[] = [], words: string[] = [];
  let word = -1, open = false, pending = "";
  [...text].forEach((c, point) => {
    if (/[ \u00a0]/u.test(c)) { open = false; pending = ""; return; }
    if (LETTER.test(c)) {
      if (!open) { word++; open = true; words.push(pending); }
      letters.push({ base: c, signs: "", point, word });
    } else if (open && SIGN.test(c)) letters.at(-1)!.signs += c;
    if (open) words[word] += c; else pending += c;
  });
  return { letters, words };
}
const covers = (all: readonly Annotation[], rule: RegExp, l: Printed) => all.some((a) => rule.test(a.rule) && a.range[0] <= l.point && a.range[1] > l.point);

function joined(all: readonly Annotation[], letters: readonly Printed[], place: (word: number) => string): void {
  letters.forEach((l, i) => {
    const at = place(l.word), before = letters[i - 1], after = letters[i + 1], inWord = before?.word === l.word ? before : undefined;
    if (!after) return; // the last letter may be stopped on
    if ("قطبجد".includes(l.base) && l.signs.includes(SUKUN) && !covers(all, /^qalqalah/u, l)) report("no qalqalah", at);
    if ("خصضغطقظ".includes(l.base) !== covers(all, /^tafkhim-istila/u, l) && !all.some((a) => a.rule === "tafkhim-istila" && a.range[0] !== l.point && a.range[1] > l.point && a.range[0] < l.point)) report("elevation", at);
    if ("نم".includes(l.base) && l.signs.includes(SHADDA) && !(before && "نم".includes(before.base)) && !covers(all, /ghunnah|shafawi|mithlayn/u, l)) report("no nasalisation", at);
    if (l.base === "ر") {
      const light = covers(all, /^ra-tarqiq/u, l), heavy = covers(all, /^ra-tafkhim/u, l);
      if (light === heavy) report("rāʾ without one weight", at);
      else if (/[\u0650\u064d\u0656\u065c]/u.test(l.signs) ? heavy : /[\u064b\u064c\u064e\u064f\u0657\u065e]/u.test(l.signs) && light) report("weight of a moving rāʾ", at);
    }
    const plain = !l.signs.replace(/[\u0653\u065c\u06d6-\u06de\u06e9]/gu, "");
    // Before bāʾ the print writes the tanwīn as one vowel and a small mīm.
    const long = "\u0670\u06e5\u06e6".includes(l.base) && !l.signs.includes("\u0654") || !!inWord && plain && !inWord.signs.includes("\u06e2") && !NUNATED.test(inWord.signs) &&
      (l.base === "ا" && (inWord.signs.includes(FATHA) || inWord.signs.includes(INCLINED)) || l.base === "و" && inWord.signs.includes(DAMMA) || "يى".includes(l.base) && inWord.signs.includes(KASRA));
    const lost = letters.find((x) => x.word === l.word + 1)?.base === "ٱ" && !letters.some((x) => x.word === l.word && x.point > l.point && !x.signs.includes(UNREAD));
    if (long && !lost && !covers(all, /^madd/u, l)) report("a long vowel without a length", at);
    if (l.signs.includes(UNREAD) && !covers(all, /^silent/u, l)) report("an unread letter without its name", at);
    if (l.base === "ٱ" && !covers(all, /^hamzat-wasl/u, l)) report("a connecting hamzah without its name", at);
  });
}

/** 370 and 373 to 375, on the last vowel of a word. */
function ways(word: readonly Printed[]): string | undefined {
  const heard = word.filter((l) => !l.signs.includes(UNREAD) && !"\u06e5\u06e6".includes(l.base)), last = heard.at(-1);
  if (!last || heard.length < 2 || last.base === "ه") return undefined; // the pronoun is a chapter of its own
  if (word.slice(-3).some((l) => "\u06e5\u06e6".includes(l.base))) return undefined; // a long vowel ends it
  if (last.base === "ذ" && heard.at(-2)!.base === "ئ") return ""; // yawmaʾidhin, al-Nashr II 123
  if (last.base === "ة") return "";
  if (NUNATED.test(last.signs) ? DAMM_TANWIN.test(last.signs) : last.signs.includes(DAMMA)) return "sukun rawm ishmam";
  return /[\u064d\u0650\u0656]/u.test(last.signs) ? "sukun rawm" : "";
}

let number = 0;
for (let surah = 1; surah <= 114; surah++) for (let ayah = 1; corpus.get(surah, ayah) !== undefined; ayah++) {
  if (number++ % shards !== shard) continue;
  const ask = (how: object) => annotateVerse(surah, ayah, { corpus, riwayah: SHUBAH, ...how }).annotations;
  const { letters, words } = printed(corpus.get(surah, ayah)!), place = (word: number) => `${surah}:${ayah}:${word}`;
  joined(ask({}), letters, place);
  words.forEach((_, word) => {
    const all = ask({ mode: "stop", stopAt: word }), own = letters.filter((l) => l.word === word), next = letters.filter((l) => l.word === word + 1);
    const wanted = ways(own), given = all.find((a) => a.rule === "waqf-vowel" && a.range[0] >= own[0]!.point && a.range[0] <= own.at(-1)!.point)?.wajh?.options.join(" ") ?? "";
    // Which vowel only helps the still letter after it (373) the print does not show.
    const helping = next[0]?.base === "ٱ" && !given;
    if (wanted !== undefined && wanted !== given && !helping) report(`stop: [${wanted}] by the vowel, [${given}] in the output`, place(word));
    if (next[0]?.base !== "ٱ") return;
    const start = all.find((a) => a.rule === "hamzat-wasl" && a.range[0] === next[0]!.point);
    if (!start || !/fatḥah|kasrah|ḍammah/u.test(start.derivation)) report("a start without its vowel", place(word + 1));
  });
}
for (const [kind, places] of [...found].sort((a, b) => a[1].length - b[1].length)) console.log(`${places.length} ${kind}: ${places.slice(0, 40).join(" ")}`);
