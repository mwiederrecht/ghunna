import type { Transmitter, Vowel } from "./cross-hamzas.js";

/** Forms are lexical, identified before any change of hamza or vowel.
 * Include the interrogative supplied in 186 and 188, even if the reference
 * has only one hamza. A third, originally sakin hamza is treated by 225. */
export type HamzaForm = Vowel | "sakin" | "article" | "a-imma" | "a-ajami" |
  "adhhabtum" | "an-kana" | "an-yuta" | "amantum-araf" | "amantum-taha" |
  "amantum-shuara" | "amintum-mulk" | "alihatuna";

export function inWordHamzas(reader: Transmitter, form: HamzaForm, fresh: boolean) {
  const soften = (lines: number[], thirdAlif = false) => ({
    lines, first: "realized", second: ["softened"], separator: false, thirdAlif,
  } as const);
  switch (form) {
    case "article":
      return { lines: [192, 193, 194], first: "realized", second: ["alif-6", "softened"], separator: false } as const;
    case "sakin":
      return { lines: [225], first: "realized", second: ["long-vowel-matching-first"], separator: false } as const;
    case "an-kana":
      return { lines: [187], first: "realized", second: [], separator: false } as const;
    case "adhhabtum": return soften([186]);
    case "an-yuta": return soften([188]);
    case "a-ajami": return soften([185]);
    case "a-imma": return soften([199]);
    case "alihatuna": return soften([194, 1026], true);
    case "amantum-taha":
      return reader === "qunbul" ? { ...soften([189, 190], true), first: "dropped", second: ["realized"] } as const
        : soften([189, 190], true);
    case "amantum-shuara": return soften([189, 190, 191], true);
    case "amantum-araf":
    case "amintum-mulk": {
      const way = soften(form === "amantum-araf" ? [189, 190, 191] : [191, 1076], form === "amantum-araf");
      return reader === "qunbul" && !fresh ? { ...way, first: "waw" } as const : way;
    }
    default: return soften([183, 184, 195, 196, 197, 198, 200, 201]);
  }
}
