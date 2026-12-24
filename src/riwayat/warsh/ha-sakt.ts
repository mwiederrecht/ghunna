import type { Annotation } from "../../annotation.js";
import { HAMZA_FAMILY, HEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { RiwayahParams } from "../../riwayah.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { NAQL_META } from "./naql.js";

export const HA_SAKT_SOURCE = "taḥrīrāt (al-Wāfī on al-Shāṭibiyyah 234)";
/** Al-Wāfī 234 couples māliyah sakt to kitābiyah sukūn, and māliyah
 * idghām to kitābiyah naql. Explicitly incompatible settings are rejected. */
export function haSaktChoices(params: RiwayahParams | undefined): { kitab: "sukun" | "naql"; mali: "idgham" | "sakt" } {
  const kitab = params?.kitabiyahHa ?? (params?.maliyahHa === "idgham" ? "naql" : "sukun");
  const mali = params?.maliyahHa ?? (kitab === "naql" ? "idgham" : "sakt");
  if (kitab !== "sukun" && kitab !== "naql") throw new RangeError("kitabiyahHa must be sukun or naql");
  if (mali !== "idgham" && mali !== "sakt") throw new RangeError("maliyahHa must be idgham or sakt");
  if ((kitab === "sukun") !== (mali === "sakt")) throw new RangeError("taḥrīrāt: kitābiyah sukūn requires māliyah sakt; kitābiyah naql requires māliyah idghām");
  return { kitab, mali };
}

export function kitabiyahJunction(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const { kitab } = haSaktChoices(opts.riwayah), chars = [...verse.text], out: Annotation[] = [];
  const nextVerse = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined;
  const previousVerse = opts.precedingText ? tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1) : undefined;
  const same = (word: Word | undefined) => word && tanwinSkeleton(word) === "كتبيه";
  const inni = (word: Word | undefined) => word && tanwinSkeleton(word) === "اني" && !!word.letters[0] && HAMZA_FAMILY.has(word.letters[0]!.base);
  for (const word of verse.words) {
    if (!same(word)) continue;
    const h = word.letters.at(-1), final = word.index === verse.words.length - 1;
    const next = verse.words[word.index + 1] ?? (final ? nextVerse : undefined);
    if (!h || h.base !== HEH || !inni(next) || opts.stopAt === word.index || (final && opts.mode === "stop")) continue;
    const both = final && opts.mode === "both";
    const name = kitab === "naql" ? NAQL_META.name : { arabic: "إسكان هاء كتابيه", transliteration: "iskān hāʾ kitābiyah", english: "sākin hāʾ in kitābiyah" };
    out.push({ rule: kitab === "naql" ? "naql" : "izhar-riwayah", name, range: [h.start, h.end],
      trigger: { letters: chars.slice(h.start, h.end).join(""), description: name.english },
      derivation: kitab === "naql" ? "in connected kitābiyah innī, transfer the hamzah's kasrah to the hāʾ and omit the hamzah" :
        "in connected kitābiyah innī, retain the sākin hāʾ and pronounce the following hamzah",
      citation: { text: "shatibiyyah", lines: [234] }, waqfDependent: true, confidence: "certain",
      wajh: { selected: kitab, options: kitab === "sukun" ? ["sukun", "naql (with māliyah idghām)"] : ["naql", "sukun (with māliyah sakt)"] },
      tahrirat: HA_SAKT_SOURCE, ...(both ? { appliesIn: "wasl" as const } : {}) });
  }
  if (kitab === "naql" && previousVerse && same(previousVerse) && !opts.startFresh && inni(verse.words[0])) {
    const h = verse.words[0]!.letters[0]!, meta = RULE_META.silent;
    out.push({ rule: "silent", name: meta.name, range: [h.start, h.end],
      trigger: { letters: chars.slice(h.start, h.end).join(""), description: meta.name.english },
      derivation: "the hamzah of innī is omitted on the naql reading after kitābiyah in the preceding verse",
      citation: { text: "shatibiyyah", lines: [234] }, waqfDependent: true, confidence: "certain", tahrirat: HA_SAKT_SOURCE });
  }
  return out;
}
