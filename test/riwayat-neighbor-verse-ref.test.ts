import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateWithProfile } from "../src/riwayat/common/core.js";
import { QALUN_PROFILE } from "../src/riwayat/qalun/engine.js";

describe("verse context in neighbouring readings", () => {
  it("gives the next verse's own reference to its reading transforms", () => {
    const seen: Array<{ surah: number; ayah: number } | undefined> = [];
    const profile = { ...QALUN_PROFILE, transforms: [(reading: Parameters<NonNullable<typeof QALUN_PROFILE.transforms>[number]>[0]) => {
      seen.push(reading.verseRef); return reading;
    }], passes: [] };
    const verse = tokenize("بِسْمِ", { profile: "kfgqpc" });
    annotateWithProfile(verse, { riwayah: QALUN, verseRef: { surah: 2, ayah: 1 }, followingText: "كِتَابٌ" }, profile);
    expect(seen).toContainEqual({ surah: 2, ayah: 2 });
    expect(seen).toContainEqual({ surah: 2, ayah: 1 });
  });
});
