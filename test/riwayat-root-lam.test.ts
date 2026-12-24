import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

/** The lām after hamzat al-waṣl is a letter of the verb in twelve words. Such
 * a verb starts with kasrah (al-Jazariyyah 101) and has no article. */
const VERBS = [["ٱلْتَقَتَا", "3:13"], ["ٱلْتَقَى", "3:155, 3:166, 8:41"], ["ٱلْتَقَيْتُمْ", "8:44"], ["فَٱلْتَقَطَهُۥٓ", "28:8"], ["وَٱلْعَنْهُمْ", "33:68"],
  ["فَٱلْتَقَمَهُ", "37:142"], ["وَٱلْغَوْا۟", "41:26"], ["فَٱلْتَقَى", "54:12"], ["فَٱلْتَمِسُوا۟", "57:13"], ["وَٱلْتَفَّتِ", "75:29"]] as const;
const NOUNS = ["ٱلْعَنكَبُوتِ", "ٱلْعَنَتَ", "وَٱلْعَنكَبُوتِ", "ٱلتَّقْوَىٰ", "وَٱلتَّقْوَىٰ", "ٱلْغَٰوِينَ", "ٱلْغَفُورُ", "ٱلتَّمَاثِيلُ", "ٱلِٱسْمُ"] as const;
const lam = (text: string) => annotateShared(tokenize(text), { startFresh: true }).filter(a => a.rule.startsWith("lam-")).map(a => a.rule);
const start = (text: string) => annotateShared(tokenize(text), { startFresh: true }).find(a => a.rule === "hamzat-wasl")?.derivation;

describe("a lām of the verb after hamzat al-waṣl", () => {
  it("has no entry of the article, and the verb starts with kasrah", () => {
    for (const [text, place] of VERBS) {
      expect(lam(text), place).toEqual([]);
      if (text.startsWith("ٱ")) expect(start(text), place).toContain("kasrah");
      else expect(start(text.slice(2)), place).toContain("kasrah");
    }
  });
  it("leaves the article to the nouns that begin alike", () => {
    for (const text of NOUNS) {
      if (text !== "ٱلِٱسْمُ") expect(lam(text), text).toHaveLength(1);
      if (text.startsWith("ٱ")) expect(start(text), text).toContain("fatḥah");
    }
  });
});

const file = "vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json";
it.skipIf(!existsSync(file))("holds for all twelve in Qālūn's text (Madani verses)", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(file, "utf8")));
  const bare = (s: string) => s.replace(/[^\u0621-\u064a]/gu, "").replace(/ى/gu, "ي");
  let found = 0;
  for (const [s, ayahs] of [[3, [13, 155, 166]], [8, [41, 45]], [28, [7]], [33, [68]], [37, [142]], [41, [25]], [54, [12]], [57, [13]], [75, [28, 29]]] as const) for (const a of ayahs) {
    const { text, annotations } = annotateVerse(s, a, { corpus, riwayah: QALUN });
    for (const word of tokenize(text, { profile: "kfgqpc" }).words) {
      if (!/^[وف]?ال(?:تقتا|تقي|تقيتم|تقطه|عنهم|تقمه|غوا|تمسوا|تفت)$/u.test(bare([...text].slice(word.start, word.end).join("")))) continue;
      found++;
      expect(annotations.some(i => i.rule.startsWith("lam-") && i.range[0] >= word.start && i.range[0] < word.end), `${s}:${a}`).toBe(false);
    }
  }
  expect(found).toBe(12);
});
