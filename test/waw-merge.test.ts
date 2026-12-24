/** A sākin wāw after fatḥah merges into a wāw that begins the next word (tuhfah:31, jazariyyah:50). */
import { expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { onWord, wordsWhere } from "./helpers.js";

it("ʿaṣaw wa-kānū and its like merge; after ḍammah the long wāw stays", () => {
  const L = CORPUS_LINES.split("\n");
  const at = wordsWhere(L, (w, n) => /َوا۟$/.test(w) && n !== undefined && n.startsWith("وّ"));
  expect(at.map(([s, a]) => `${s}:${a}`)).toContain("2:61");
  expect(at.length).toBeGreaterThanOrEqual(20);
  for (const [s, a, w] of at) {
    expect(onWord(s, a, w).rules, `${s}:${a}`).toContain("idgham-mithlayn");
    expect(onWord(s, a, w, { stopAt: w }).rules, `${s}:${a}`).not.toContain("idgham-mithlayn");
  }
  for (const [s, a, w] of wordsWhere(L, (x, n) => /ُوا۟$/.test(x) && n !== undefined && /^وَ/.test(n))) expect(onWord(s, a, w).rules).not.toContain("idgham-mithlayn");
}, 60000);
