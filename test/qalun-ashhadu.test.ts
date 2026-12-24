import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { inWordHamzaRules, withInWordHamzas } from "../src/riwayat/common/inword-hamza.js";
import { qalunInWordHamzaPolicy } from "../src/riwayat/qalun/inword-hamza.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's two readings of a-ushhidū", () => {
  it("softens the second hamzah with or without the separating alif", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const original = loadRiwayahCorpus(rows).get(43, 18)!;
    for (const text of [original, original.replaceAll("۟", "")]) {
      const verse = tokenize(text, { profile: "kfgqpc" });
      for (const ashhaduFasl of ["fasl", "no-fasl"] as const) for (const boundary of [{}, { stopAt: 7 }, { stopAt: 6 }]) {
        const params = { ...QALUN, ashhaduFasl }, verseRef = { surah: 43, ayah: 18 };
        const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { riwayah: params, verseRef });
        expect(raw.items.some((item) => item.kind === "unresolved" && item.origin.word === 7)).toBe(false);
        const reading = withInWordHamzas({ ...raw, verseRef }, params, qalunInWordHamzaPolicy);
        const sounds = reading.items.filter((item) => "origin" in item && item.origin.word === 7);
        expect(sounds).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", sourceVowel: "damma" }));
        expect(sounds.some((item) => item.kind === "vowel" && item.cause === "hamza-fasl")).toBe(ashhaduFasl === "fasl");
        expect(inWordHamzaRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima",
          wajh: { selected: `tashil-${ashhaduFasl}`, options: ["tashil-fasl", "tashil-no-fasl"] } }));
        expect(raw.farshReadings).toContainEqual(expect.objectContaining({ parameter: "ashhaduFasl", selected: expect.objectContaining({ option: ashhaduFasl }), poemLines: [1022] }));
      }
    }
    const verse = tokenize(original, { profile: "kfgqpc" });
    const near = qalunReading(original, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: 18 } });
    expect(near.farshReadings?.some((entry) => entry.parameter === "ashhaduFasl") ?? false).toBe(false);
  });
});
