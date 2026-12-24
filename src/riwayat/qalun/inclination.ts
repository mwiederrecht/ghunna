import { HEH, REH, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { InclinationPolicy } from "../common/inclination.js";
import type { ReadingItem } from "../common/phonology.js";

/** Al-Wāfī on Shāṭibiyyah 323–324 and 546 gives full imālah in hār and fatḥ or
 * taqlīl in al-tawrāh. Match sounds and endings, not printed outcome signs. */
export function qalunInclinationPolicy(params: RiwayahParams): InclinationPolicy {
  const selected = params.tawrah ?? "fath";
  if (selected !== "fath" && selected !== "taqlil") throw new RangeError("tawrah must be fath or taqlil");
  const maryam = params.haYaMaryam ?? "fath";
  if (maryam !== "fath" && maryam !== "taqlil") throw new RangeError("haYaMaryam must be fath or taqlil");
  return (vowel, reading) => {
    if (vowel.vowel !== "fatha" || vowel.length !== "long") return undefined;
    // 741 with al-Taysīr gives Nāfiʿ taqlīl in both letters; al-Wāfī there and
    // al-Nashr hold that Qālūn's comes from outside this road.
    if (vowel.opening) return reading.verseRef?.surah === 19 && reading.items.some((item) => item.kind === "consonant" && item.opening &&
      item.origin.letter === vowel.origin.letter && (item.base === HEH || item.base === YEH && !item.sakin)) ?
      { rule: "taqlil", selected: maryam, options: ["fath", "taqlil"], poemLines: [741],
        note: "the poem gives taqlīl for Nāfiʿ by both transmitters, al-Wāfī on it and al-Nashr only fatḥ for Qālūn by this road" } : undefined;
    const sounds = reading.items.filter((item): item is Extract<ReadingItem, { kind: "consonant" }> => item.kind === "consonant" && item.origin.word === vowel.origin.word);
    if (sounds.length === 2 && sounds[0]?.kind === "consonant" && sounds[0].base === HEH &&
        sounds[1]?.kind === "consonant" && sounds[1].base === REH && sounds[0].origin.letter < vowel.origin.letter &&
        vowel.origin.letter < sounds[1].origin.letter && (sounds[1].sourceVowel === "kasra" || sounds[1].sourceTanwin === "kasr"))
      return { rule: "imala-kubra", selected: "imala", options: ["imala"], poemLines: [323, 324] };
    const r = sounds.findIndex((item) => item.kind === "consonant" && item.base === REH && item.origin.letter < vowel.origin.letter);
    if (r < 2 || sounds[r - 1]?.kind !== "consonant" || sounds[r - 1]!.base !== WAW ||
        sounds[r - 2]?.kind !== "consonant" || sounds[r - 2]!.base !== TEH) return undefined;
    const ending = sounds[r + 1];
    if (!ending || ending.kind !== "consonant" || ending.sourceBase !== TEH_MARBUTA || r + 2 !== sounds.length) return undefined;
    return { rule: "taqlil", selected, options: ["fath", "taqlil"], poemLines: [546] };
  };
}
