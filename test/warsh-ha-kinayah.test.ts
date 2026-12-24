import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const riwayah = WARSH_AZRAQ;
describe("the unlinked hāʾ of yarḍahu lakum", () => {
  it("recognizes the specified exception and suppresses it at the intervening stop", () => {
    const text = "يَرْضَهُ لَكُمْ";
    const a = annotate(text, { riwayah }).find((x) => x.rule === "qasr-ha-kinayah")!;
    expect(a.citation.lines).toContain(164);
    expect(a.wajh?.selected).toBe("qasr");
    expect(a.confidence).toBe("certain");
    expect(annotate(text, { riwayah, stopAt: 0 }).some((x) => x.rule === "qasr-ha-kinayah")).toBe(false);
    expect(annotate("يَرْضَاهُ لَكُمْ", { riwayah }).some((x) => x.rule === "qasr-ha-kinayah")).toBe(false); // A different written verb form.
    expect(annotate("يَرْضَهُ رَبُّهُ", { riwayah }).some((x) => x.rule === "qasr-ha-kinayah")).toBe(false); // Not the specified textual context.
  });
  it("marks the continuation side only when the junction crosses a verse boundary", () => {
    const a = annotate("يَرْضَهُ", { riwayah, mode: "both", followingText: "لَكُمْ" }).find((x) => x.rule === "qasr-ha-kinayah")!;
    expect(a.appliesIn).toBe("wasl");
    expect(annotate("يَرْضَهُ", { riwayah, mode: "stop", followingText: "لَكُمْ" }).some((x) => x.rule === "qasr-ha-kinayah")).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds its unique supplied-corpus occurrence", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    expect(annotateVerse(39, 8, { riwayah, corpus }).annotations.filter((a) => a.rule === "qasr-ha-kinayah")).toHaveLength(1);
  });
});
