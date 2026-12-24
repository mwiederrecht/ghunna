import { greatIdghamCombinations, type Before, type GreatIdghamInput,
  type LexicalCase, type Transmitter, type Vowel } from "./great-idgham.js";

/** One position in the rasm in connected reading. Keep silent intervening
 * bases, omit link signs. Supply preceding sound AFTER the single hamza
 * change (e.g. ra's and ji'ti), BEFORE the great merger. */
export interface MergerLetter {
  base: string;
  vowel: Vowel;
  before: Before;
  tanwin?: boolean;
  doubled?: boolean;
  personalTa?: boolean;
}
export interface MergerWord {
  ref: readonly [surah: number, ayah: number, word: number];
  letters: readonly MergerLetter[];
  /** False for a stop, sakt, or other interruption. */
  joinNext: boolean;
}
export interface MergerSite {
  left: MergerWord["ref"];
  right: MergerWord["ref"];
  from: number;
  to: number;
  input: GreatIdghamInput;
  decision: Extract<ReturnType<typeof greatIdghamCombinations>, { kind: "reading" }>;
}

// Lexical keys retain the hamza of the underlying word, not its seat.
// Long alif may be represented by a full base or by a short spelling.
const key = (w: MergerWord) => w.letters.map(l => l.base).join("");
const sound = (l: MergerLetter) => l.base === "ة" ? "ت" : l.base;
function between(x: string, y: string, v: Vowel): LexicalCase {
  if (x.endsWith("يحزنك") && y === "كفره") return "yahzunka-kufruhu";
  if ((x === "يبتغ" && y === "غير") || (x === "يك" && /^كا?ذبا$/u.test(y)) ||
      (x === "يخل" && y === "لكم")) return "deleted-root-letter";
  if (x === "يءت" && y === "سعة") return "lam-yuta-satan";
  if (x === "زحزح" && y === "عن") return "zuhziha-an";
  if (/^المعا?رج$/u.test(x) && y === "تعرج") return "maarij-taruj";
  if (x === "ءخرج" && y.startsWith("شط")) return "akhraja-shatahu";
  if (x === "العرش" && y === "سبيلا") return "arsh-sabilan";
  if (x.endsWith("بعض") && y === "شءنهم") return "bad-shanihim";
  if (x === "النفوس" && y === "زوجت") return "nufus-zuwwijat";
  if (x === "الرءس" && y === "شيبا") return "ras-shayban";
  if (/^التور[ىي]ة$/u.test(x) && y === "ثم") return "after-tawrat-thumma";
  if (x === "الزكوة" && y === "ثم") return "zakat-thumma";
  if (/^[وف]ءات$/u.test(x) && y === "ذا") return "ati-dha";
  if (x === "ولتءت" && y.startsWith("طا")) return "tati-taifatun";
  if (x === "جءت" && v === "i" && y.startsWith("شي")) return "jiti-shayan";
  if (x === "بيت" && y.startsWith("طا")) return "bayyata-taifatun";
  if (x.endsWith("الحرث") && y === "ذلك") return "harth-dhalika";
  if (x === "حديث" && y === "ضيف") return "hadith-dayf";
  if (/^[وف]?اتخذ$/u.test(x)) {
    if (y === "سبيله") return "ittakhadha-sabilahu";
    if (/^صا?حبة$/u.test(y)) return "ittakhadha-sahibatan";
  }
  if (/^[وف]?قال$/u.test(x) && y.startsWith("ر")) return "qala-ra";
  if (/^و?نحن$/u.test(x) && y.startsWith("ل")) return "nahnu-lam";
  if (/^و?يعذب$/u.test(x) && y === "من") return "yuadhdhibu-man-yasha";
  return "ordinary";
}

/** Enumerate rather than looking up places from an edition. Pass one sūra
 * at a time, or insert the actual boundary words and joins for a reading
 * across sūras. Word and letter indices are zero based. */
export function* greatIdghamSites(words: readonly MergerWord[], transmitter: Transmitter): Generator<MergerSite> {
  function* pair(left: MergerWord, right: MergerWord, from: number, to: number, lexicalCase: LexicalCase) {
    const a = left.letters[from]!, b = right.letters[to]!;
    const input: GreatIdghamInput = {
      transmitter, boundary: left === right ? "within-word" : "between-words", connected: left === right || left.joinNext,
      first: sound(a), second: sound(b), firstVowel: a.vowel, secondVowel: b.vowel, before: a.before,
      firstHasTanwin: !!a.tanwin, firstHasShaddah: !!a.doubled, firstIsPersonalTa: !!a.personalTa, lexicalCase,
    };
    const decision = greatIdghamCombinations(input);
    if (decision.kind === "reading") yield { left: left.ref, right: right.ref, from, to, input, decision };
  }
  for (const [i, word] of words.entries()) {
    const x = key(word);
    if (!x) throw new RangeError("merger words require at least one written position");
    // 117 and 132–135. The plural suffix can itself take an object.
    if (/^منا?سككم$|^سلككم$/u.test(x))
      yield* pair(word, word, x.length - 3, x.length - 2, x.startsWith("م") ? "manasikakum" : "salakakum");
    if (x.includes("قكم") || x === "طلقكن") {
      const j = x.indexOf("قك");
      yield* pair(word, word, j, j + 1, x === "طلقكن" ? "tallaqakunna" : "qaf-kaf-plural-mim");
    }
    const next = words[i + 1];
    if (!next || !word.joinNext) continue;
    const a = word.letters.at(-1)!;
    if (a.vowel === "sukun" || a.tanwin || a.doubled || next.letters[0]?.vowel === "sukun") continue;
    yield* pair(word, next, x.length - 1, 0, between(x, key(next), a.vowel));
  }
}
