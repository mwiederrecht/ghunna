import { describe, expect, it } from "vitest";
import { joinedSukuns } from "../src/riwayat/abu-amr/joined-sukuns.js";

describe("Abu Amr: joining two sukuns across wasl", () => {
  it("gives qul and aw damma before a damma-start wasl", () => {
    for (const firstWord of ["qul", "aw"] as const)
      expect(joinedSukuns({ firstWord, followingWaslStart: "u", connected: true })).toMatchObject({ kind: "reading", finalVowel: "u", lines: [495, 496, 497] });
  });
  it("retains the general kasra and distinguishes other wasl vowels", () => {
    expect(joinedSukuns({ firstWord: "ordinary-eligible", followingWaslStart: "u", connected: true })).toMatchObject({ finalVowel: "i" });
    expect(joinedSukuns({ firstWord: "qul", followingWaslStart: "i", connected: true })).toMatchObject({ finalVowel: "i" });
    expect(joinedSukuns({ firstWord: "aw", followingWaslStart: "a", connected: true })).toMatchObject({ finalVowel: "i" });
  });
  it("does not infer missing morphology, start vowel, or a junction at a stop", () => {
    expect(joinedSukuns({ firstWord: "unknown", followingWaslStart: "u", connected: true }).kind).toBe("unresolved");
    expect(joinedSukuns({ firstWord: "aw", followingWaslStart: "unknown", connected: true }).kind).toBe("unresolved");
    expect(joinedSukuns({ firstWord: "aw", followingWaslStart: "u", connected: false }).kind).toBe("not-applicable");
  });
});
