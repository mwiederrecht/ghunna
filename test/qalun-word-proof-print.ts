/** Compares the derived words with the printed Qālūn text. The printed signs
 * are evidence only: they never choose a form. */
import { derive, unusedForms, type Derived } from "./qalun-word-proof-derive.js";
import { hafsWords, pairWords, plain, qalunWords, type PrintedWord } from "./qalun-word-proof-text.js";

/** Printing faults, with what decides against the print. */
export const PRINT_SLIPS: Record<string, string> = {
  "17:62 قَالْ": "qāla, a past verb: sukūn printed for fatḥah. No reader is named for it in 816–829.",
  "34:23 اُ۬لشَفَٰعَةُ": "the shaddah of the shīn after the article is missing; the same print has it at 2:47.",
  "51:47 بِأَيَيْدٖ": "bi-aydin, written with a second silent yāʾ: a fatḥah printed on the silent letter.",
  "58:10 وعَلَى": "the fatḥah of wāw is missing.",
};

const fromPrint = (s: string): string => s.replace(/^((?:وa)?)ءa~~?i/u, "$1ءa~i").replace(/^ءAءi/u, "ءA~i").replace(/^ءaءiمم/u, "ءa~iمم")
  .replace(/^سيءa/u, "سIءa").replace("ها?رiN", "هAرiN").replace(/رA~/u, "رa~").replace(/a~u$/u, "A~").replace(/~[aiuA]?/gu, "~")
  .replace(/^\^للuء/u, "^لuء").replace("^لiا?س", "^لi^س").replace(/^~(.)(?=[aiuAIU])/u, "~$1").replace("^ءaلAنa", "^لءAنa").replace(/^فAءaلAنa/u, "فa^لءAنa").replace(/حيI$/u, "حيi");
const fromDerived = (d: Derived): string => {
  // The print writes the ḍammah-kasrah pair as a wāw, the other way of 212.
  let s = d.text;
  if (/^~i/u.test(s) && d.lines.includes(212)) s = "^" + s.slice(2);
  if (/^[وي]/u.test(s) && d.lines.includes(211)) s = "^" + s.slice(2);
  return s.replace(/^~[aiu](.)\1/u, "~$1").replace(/سəيء/u, "سIء").replace(/ə(.)\1/gu, "$1").replace(/ə/gu, "")
    .replace(/~[aiuA]?/gu, "~").replace(/a°/gu, "A").replace(/ /gu, "").replace(/حيI$/u, "حيi");
};
export interface PrintDifference { readonly place: string; readonly derived: string; readonly printed: string }
export interface ProofWord { readonly derived: Derived; readonly printed: readonly PrintedWord[] }

export function proof(): { words: ProofWord[]; differences: PrintDifference[]; unused: string[]; printedWords: number } {
  // The basmalah is no verse of al-Fātiḥah in the Madani count.
  const source = hafsWords().filter((w) => !(w.surah === 1 && w.ayah === 1)), printed = qalunWords();
  const derived = derive(source), by = new Map(derived.map((d) => [d.source, d]));
  const rows = pairWords(source, printed).map(([h, q]) => ({ d: h ? by.get(h)! : null, q, x: h ? fromDerived(by.get(h)!) : "", y: q ? fromPrint(plain(q.text, "qalun")) : "" }));
  const words: ProofWord[] = [], differences: PrintDifference[] = [];
  for (let i = 0; i < rows.length; i++) {
    // One word of one print can be two of the other.
    let k = 1;
    if (rows[i]!.x !== rows[i]!.y || !rows[i]!.d) {
      for (let n = 2; n <= 3 && i + n <= rows.length; n++) {
        const part = rows.slice(i, i + n);
        if (part.some((r) => !r.d || !r.q || r.d.text.includes(" ")) && part.map((r) => r.x).join("") === part.map((r) => r.y).join("")) { k = n; break; }
      }
    }
    const part = rows.slice(i, i + k), q = part.flatMap((r) => r.q ? [r.q] : []);
    if (k === 1 && rows[i]!.x !== rows[i]!.y) {
      const w = rows[i]!.q;
      differences.push({ place: w ? `${w.surah}:${w.ayah} ${w.text.replace(/[ۖ]/gu, "")}` : "", derived: rows[i]!.d?.text ?? "", printed: rows[i]!.y });
    }
    for (const r of part) if (r.d) words.push({ derived: r.d, printed: r.q ? [r.q] : q });
    i += k - 1;
  }
  return { words, differences, unused: [...unusedForms].map((e) => `${e.line} ${e.madani} ${e.from}`), printedWords: printed.length };
}
