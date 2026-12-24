import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../src/riwayah.js";

// Invalid values must fail even when the selected verse has no relevant site.
const choices: (keyof RiwayahParams)[] = [
  "maddBadal", "maddLinMahmuz", "maddLinStop", "dhawatAlYa", "stricterTahrirat", "sawatLin", "maddArid",
  "fawatihAyn", "openingMimNaql", "doubleHamzaFath", "doubleHamzaWords", "haulaiIn", "bighaiIn",
  "sameHamzaMovingSakin", "differentHamzaDammKasr", "jaaAlHamza", "allaiWasl", "allaiStop", "araayta",
  "araaytaStop", "haantum", "interrogativeWasl", "alanIbdalLength", "alanBadal", "ulaBadal",
  "startOnNaqlArticle", "jarJabbar", "arakahum", "lamAlifSeparated", "lamStop", "mahyaya", "kitabiyahHa",
  "maliyahHa", "raTanwinFath", "raHayran", "raMisrStop", "raQitrStop", "raZaidahStop", "raFirq", "noonQalam",
  "nakhluqkum", "taamanna", "surahBoundary", "beforeBaraa", "stopVowel", "stopHaKinayah",
];
describe("Warsh parameter validation", () => {
  for (const key of choices) it(`rejects an invalid ${key}`, () => {
    expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, [key]: "invalid" } })).toThrow(new RegExp(key));
  });
  for (const key of ["maddMunfasil", "maddMuttasil", "maddLazim"] as const) it(`requires six for ${key}`, () => {
    expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, [key]: 4 } })).toThrow(/six counts/);
  });
});
