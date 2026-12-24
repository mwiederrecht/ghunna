import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, ReadingItem } from "./phonology.js";
import { FEH, MEEM, NOON, WAW } from "../../chars.js";
import { PRONOMINAL_MIM } from "./plural-mim.js";

/** Resolve the same vowel hiatus across a verse edge as inside a verse. */
export function crossVerseJunction(reading: Reading, params?: Pick<RiwayahParams, "waslSakinVowel">): Reading {
  const following = reading.following;
  if (!following) return reading;
  const boundary = [...reading.items].reverse().find((item) => item.kind === "word-boundary");
  if (boundary?.kind === "word-boundary" && (boundary.stop || reading.saktAfterWord?.has(boundary.afterWord))) return reading;
  const first = following.items.find((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary" && item.kind !== "omitted");
  if (first?.kind !== "wasl" || first.state !== "omitted" || first.naql) return reading;
  const joiningVowel = params?.waslSakinVowel === "follow-start" && first.startVowel === "damma" ? "damma" : "kasra";
  const items: ReadingItem[] = [...reading.items];
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i]!;
    if (item.kind === "verse-boundary" || item.kind === "word-boundary" || item.kind === "omitted") continue;
    if (item.kind === "tanwin") {
      if (params?.waslSakinVowel === "follow-start" && !first.startVowel)
        items.splice(i + 1, 0, { kind: "unresolved", origin: item.origin, reason: "wasl-junction-vowel" });
      else items[i] = { ...item, linkingVowel: joiningVowel };
    }
    else if (item.kind === "vowel" && item.length === "long") items[i] = { kind: "omitted", origin: item.origin, reason: "madd-before-wasl" };
    else if (item.kind === "consonant" && item.sakin && !item.opening) {
      // The preposition min takes fatḥ before the article. Other sākin
      // endings use the recitation's joining vowel; plural mīm takes ḍamm.
      const sameWord = items.slice(0, i).filter((x): x is Extract<ReadingItem, { kind: "consonant" }> =>
        x.kind === "consonant" && x.origin.word === item.origin.word);
      const previous = sameWord.at(-1);
      const before = items[i - 1];
      const article = following.items.some((x) => "origin" in x && x.origin.word === first.origin.word &&
        (x.kind === "consonant" && x.article || x.kind === "omitted" && x.reason === "sun-article-lam"));
      const min = item.base === NOON && previous?.base === MEEM && (sameWord.length === 1 || sameWord.length === 2 && [WAW, FEH].includes(sameWord[0]!.base));
      const pluralMim = item.base === MEEM && PRONOMINAL_MIM.isMimJam(item.origin, reading);
      const vowel = min && before?.kind === "vowel" && before.vowel === "kasra" && article ? "fatha" : pluralMim ? "damma" : joiningVowel;
      if (params?.waslSakinVowel === "follow-start" && !first.startVowel && !pluralMim && !(min && article)) {
        items.splice(i + 1, 0, { kind: "unresolved", origin: item.origin, reason: "wasl-junction-vowel" });
        break;
      }
      items[i] = { ...item, sakin: false, originalSakin: true };
      items.splice(i + 1, 0, { kind: "vowel", origin: item.origin, vowel, length: "short", cause: "wasl-surface" });
    }
    break;
  }
  return { ...reading, items };
}
