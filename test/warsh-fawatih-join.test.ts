import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
describe.skipIf(!corpus)("joining to a letter-name alif", () => {
  it("marks the initial hamzah, rather than treating the alif as hamzat al-waṣl", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
    for (const surah of [7, 32]) {
      const joined = annotateVerse(surah, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
      const fresh = annotateVerse(surah, 1, { corpus: corpus!, riwayah, startFresh: true });
      const initial = tokenize(joined.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
      expect(joined.annotations.some(a => a.rule === "naql" && a.range[0] === initial.start), `${surah}`).toBe(true);
      expect(joined.annotations.some(a => a.rule === "silent" && a.range[0] === initial.start), `${surah}`).toBe(true);
      expect(fresh.annotations.some(a => a.rule === "naql" && a.range[0] === initial.start)).toBe(false);
      expect(fresh.annotations.some(a => a.rule === "silent" && a.range[0] === initial.start)).toBe(false);
    }
  });
});
