import type { Annotation } from "../../annotation.js";
import type { SharedProfile } from "../common/core.js";

/** The general rules explain themselves in the words of Hafs, with his lengths
 * and causes. Where Abu Amr sounds something else at the same place, the
 * explanation must say what is sounded. */
type Output = Pick<SharedProfile, "passes" | "label">;
const TREATMENT: Record<string, string> = {
  "soften-alif": "softened between hamzah and alif", "soften-ya": "softened between hamzah and yāʾ", "soften-waw": "softened between hamzah and wāw",
  "replace-ya": "replaced by a yāʾ", "replace-waw": "replaced by a wāw", "replace-alif": "replaced by an alif", omit: "dropped", keep: "sounded" };
const treated = (text: string) => text.replace(/\b(?:soften|replace)-\w+|\bomit\b|\bkeep\b/gu, (t) => TREATMENT[t] ?? t);
const overlaps = (a: Annotation, b: Annotation) => a.range[0] < b.range[1] && b.range[0] < a.range[1];

function explanation(a: Annotation, all: readonly Annotation[]): string {
  const counts = a.counts;
  switch (a.rule) {
    case "madd-munfasil": {
      if (/hā antum/u.test(a.derivation)) return `${a.derivation}, ${counts} counts; it is never longer than the separated madd`;
      const dropped = all.some((x) => x.rule === "hamzatayn-kalimatayn" && x.wajh?.selected === "isqat" && overlaps(x, a) && x.range[0] >= a.range[0]);
      return dropped ? `the hamzah that ended this word is dropped before the hamzah of the next: this alif has ${counts} counts here` :
        `a madd letter ends the word and the next word begins with a hamzah: ${counts} counts in this reading`;
    }
    case "madd-muttasil": return /softened/u.test(a.derivation) ? `${a.derivation}: ${counts} counts here` : `the madd letter is followed by a hamzah in the same word: ${counts} counts here`;
    case "madd-arid-lissukun": case "madd-lin": {
      // 155: the sukun of the great merger passes like that of a stop.
      const merged = all.find((x) => /^(?:idgham-(?:mithlayn|riwayah)|ikhfa-shafawi)$/u.test(x.rule) && x.wajh && x.range[0] > a.range[0] && x.range[0] < a.range[1] && !/ikhtilas/u.test(x.wajh.selected));
      const which = a.rule === "madd-lin" ? "the still wāw or yāʾ after a fatḥah" : "the long vowel";
      return merged ? `${which} stands before a letter that lost its vowel in the great merger: 2, 4 or 6 counts, ${counts} here` : /the Name/u.test(a.derivation) ? a.derivation :
        `${which} stands before the last letter, which is still because of the stop: 2, 4 or 6 counts, ${counts} here`;
    }
    case "madd-lazim-harfi-mukhaffaf": return a.wajh && counts !== 6 ? `${a.derivation.replace(/ → six counts$/u, "")}: ${counts} counts here` : a.derivation;
    case "ra-tarqiq": {
      const inclined = all.some((x) => x.rule === "imala-kubra" && x.wajh?.selected === "imala" && (x.range[0] >= a.range[0] && x.range[0] <= a.range[1] + 1));
      return inclined ? "this rāʾ is light because its fatḥah is inclined" : a.derivation;
    }
    case "hamzatayn-kalima": return a.derivation.replace(/^the second hamzah is treated as (\S+)/u, (_, t: string) => `the second hamzah is ${treated(t)}`);
    case "hamzatayn-kalimatayn": {
      const m = /as (\S+) \/ (\S+)$/u.exec(a.derivation);
      return m ? `in connection the first hamzah is ${treated(m[1]!)} and the second is ${treated(m[2]!)}` : a.derivation;
    }
    case "imala-kubra": case "taqlil":
      return a.wajh?.selected === "imala" ? "the fatḥah and its alif are fully inclined towards kasrah and yāʾ" : a.wajh?.selected === "taqlil" ? "the fatḥah and its alif are slightly inclined, between open and inclined"
        : "the alif is open here; an inclined reading is transmitted as well";
    default: return a.derivation;
  }
}

export const explained = (output: Output): Output => ({ ...output, label: (annotations, params) => {
  const all = output.label!(annotations, params);
  // Starting on al-ula has its own entry with the connecting hamza in it.
  return all.filter((a) => a.rule !== "hamzat-wasl" || a.wajh || !all.some((x) => x !== a && x.wajh && x.rule === "hamzat-wasl" && x.range[0] === a.range[0]))
    .map((a) => { const derivation = explanation(a, all); return derivation === a.derivation ? a : { ...a, derivation }; });
} });
