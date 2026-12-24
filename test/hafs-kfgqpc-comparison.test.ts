import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, ALEF_MAKSURA, HAMZA, SEEN, SMALL_WAW, SMALL_YEH, WAW_HAMZA, YEH, YEH_HAMZA } from "../src/chars.js";
import { tokenize, type Letter, type Word } from "../src/tokenizer.js";
import { getVerseText } from "../src/verse.js";

// This is an evidence-only comparison. It may inspect the source's printed
// mīm/maddah hints to recognize their encoding; no rule pass may use them.
type Atom = readonly [number, string | null, string | null, boolean];
const hamzaSeats = new Set([HAMZA, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, WAW_HAMZA, YEH_HAMZA]);
function atoms(letters: readonly Letter[], eastern: boolean): Atom[] {
  const out: Atom[] = [];
  for (const l of letters) {
    if (eastern && l.base === ALEF_HAMZA_ABOVE && l.vowel === null && l.hints.includes(0x0653)) {
      out.push([HAMZA, "fatha", null, l.shadda], [ALEF, null, null, false]);
      continue;
    }
    const base = hamzaSeats.has(l.base) ? HAMZA : l.base === ALEF_MAKSURA ||
      (l.base === SMALL_YEH && (l.vowel !== null || l.shadda)) ? YEH : l.base;
    let vowel = l.vowel as string | null, tanwin = l.tanwin as string | null;
    if (eastern && vowel && !tanwin && l.hints.some((cp) => cp === 0x06e2 || cp === 0x06ed)) {
      tanwin = vowel === "fatha" ? "fath" : vowel === "damma" ? "damm" : "kasr";
      vowel = null;
    }
    out.push([base, vowel, tanwin, l.shadda]);
  }
  return out;
}
function joinedWords(words: Word[], reference: string): Letter[][] {
  const result = words.map((word) => word.letters);
  // KFGQPC joins these two words; Tanzil separates them. These positions are
  // zero-based after removing the basmalah, where present.
  const split = reference === "15:7" ? 0 : reference === "27:20" ? 3 : reference === "36:22" ? 0 : -1;
  if (split >= 0) result.splice(split, 2, [...result[split]!, ...result[split + 1]!]);
  return result;
}
const path = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
it.skipIf(!existsSync(path))("compares every Ḥafṣ word against Tanzil under the documented encoding conventions", () => {
  const rows: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  expect(rows).toHaveLength(6236);
  const mismatches: string[] = [];
  let compared = 0;
  for (const row of rows) {
    const ref = `${row.sora}:${row.aya_no}`;
    const text = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const a = tokenize(text, { profile: "kfgqpc" }).words.map((word) => word.letters);
    const b = tokenize(getVerseText(row.sora, row.aya_no)).words;
    if (row.aya_no === 1 && row.sora > 1 && row.sora !== 9) b.splice(0, 4);
    const source = joinedWords(b, ref);
    if (a.length !== source.length) { mismatches.push(`${ref}:word-count ${a.length}/${source.length}`); continue; }
    for (let index = 0; index < a.length; index++) {
      compared++;
      const left = atoms(a[index]!, true), right = atoms(source[index]!, false);
      // Tanzil explicitly supplies a small wāw between sīn and hamzah in
      // this word; the KFGQPC spelling does not supply that position.
      if (ref === "17:7" && index === 11) {
        const at = right.findIndex((atom, i) => atom[0] === SMALL_WAW && right[i - 1]?.[0] === SEEN && right[i + 1]?.[0] === HAMZA);
        if (at < 0) mismatches.push(`${ref}:${index + 1}:expected-small-waw-missing`);
        else right.splice(at, 1);
      }
      // Here the KFGQPC spelling writes a small alif as the seat of the hamzah.
      if (ref === "2:72" && index === 3) left.splice(5, 1);
      if (JSON.stringify(left) !== JSON.stringify(right)) mismatches.push(`${ref}:${index + 1} ${JSON.stringify(left)} != ${JSON.stringify(right)}`);
    }
  }
  expect(compared).toBe(77430);
  expect(mismatches.length, JSON.stringify(mismatches.slice(0, 15))).toBe(0);
}, 120_000);
