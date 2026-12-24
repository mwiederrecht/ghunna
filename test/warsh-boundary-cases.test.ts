import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

const opts = { riwayah: WARSH_AZRAQ };
const examples = ["وَأَقَامُواْ اُ۬لصَّلَوٰةَ", "وَعَمِلُواْ اُ۬لصَّٰلِحَٰتِ", "وَاتَّقُواْ اُ۬للَّهَ", "لَقُواْ اُ۬لذِينَ"];
function onWaw(text: string, config: Parameters<typeof annotate>[1] = {}) {
  const w = tokenize(text, { profile: "kfgqpc" }).words[0]!;
  const waw = w.letters.at(-2)!;
  return annotate(text, { ...opts, ...config }).filter(a => a.rule === "madd-tabii" && a.range[0] === waw.start);
}
describe("long vowels before connecting hamzah", () => {
  it("drops final plural wāw before an article, but restores it at a stop", () => {
    for (const text of examples) {
      expect(onWaw(text)).toHaveLength(0);
      expect(onWaw(text, { stopAt: 0 })).toHaveLength(1);
    }
  });
  it("keeps separated madd before an actual qaṭʿ hamzah", () => {
    const text = "قَالُواْ ءَامَنَّا";
    expect(onWaw(text)).toHaveLength(0);
    expect(annotate(text, opts).some(a => a.rule === "madd-munfasil")).toBe(true);
  });
  it("uses supplied following verse and exposes the stop reading in both mode", () => {
    const text = "وَعَمِلُواْ", followingText = "اُ۬لصَّٰلِحَٰتِ";
    expect(onWaw(text, { followingText })).toHaveLength(0);
    expect(onWaw(text, { followingText, mode: "stop" })).toHaveLength(1);
    expect(onWaw(text, { followingText, mode: "both" })[0]?.appliesIn).toBe("waqf");
  });
});
