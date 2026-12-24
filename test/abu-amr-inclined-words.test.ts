import { describe, expect, it } from "vitest";
import { inclinedReading } from "../src/riwayat/abu-amr/inclined-words.js";
import type { Transmitter } from "../src/riwayat/abu-amr/word-readings.js";

/** Quality of the alif, for a word that stands somewhere in the middle of
 * surah 2 unless the third argument says otherwise. */
const quality = (word: string, transmitter: Transmitter = "duri", at: { surah?: number; ayah?: number; head?: boolean; ya?: boolean; previous?: string } = {},
  following: "moving" | "sakin" | "stop" = "stop") => {
  const r = inclinedReading({ word, surah: at.surah ?? 2, ayah: at.ayah ?? 5, verseHead: at.head ?? false, alifWrittenYa: at.ya ?? true,
    ...(at.previous ? { previous: at.previous } : {}) }, transmitter, following);
  if (!r) return "fath";
  if (r.reading.kind !== "reading") throw new Error(r.reading.kind);
  return r.reading.options.map(o => o.alif === "elided" ? "elided" + (o.ra === "imala" ? "+ra" : "") : o.quality).join("/");
};

describe("Abu Amr: which words are inclined", () => {
  it("lists the words of fu'la, fa'la and fi'la with their prefixes and pronouns (316, 317)", () => {
    for (const w of ["mūsā", "yāmūsā", "lddunyā", "lilttaqwā", "biyaḥyā", "waʿīsā", "ʾiḥdāhumā", "bisīmāhum", "ʾūlāhum", "wasuqyāhā", "ḍīzā", "kalʾunṯā"])
      expect(quality(w), w).toBe("taqlil");
    for (const w of ["lhudā", "hudāya", "ʿasā", "matā", "balā", "fatā", "ʾatā", "lyatāmā", "kusālā", "mawlākum", "maṯwāya", "maḥyāya"])
      expect(quality(w), w).toBe("fath");
  });
  it("inclines after ra, before a final ra with kasra, and al-kafirin (311, 321 to 323)", () => {
    for (const w of ["lnnaṣārā", "yarā", "ʾadrākum", "ḏikrāhum", "ftarāhu", "lttawrātu", "kāfirīna", "lnnāri", "ʾabṣārihim", "ḥimārika", "lʾašrāri", "biqinṭārin"])
      expect(quality(w), w).toBe("imala");
    // 324 to 332 name these for others
    for (const w of ["waljāri", "jabbārīna", "ʾanṣārī", "ljawārī", "tumāri", "lkāfirūna", "kāfirun", "bāriʾikum", "ḥimārun", "tarāʾā"])
      expect(quality(w, "duri", { ya: false }), w).toBe("fath");
  });
  it("separates the transmitters in al-nas and the four words of 317", () => {
    for (const w of ["lnnāsi", "lilnnāsi", "ʾannā", "yāwaylatā", "yāḥasratā", "yāʾasafā"]) {
      expect(quality(w), w).toBe(w.endsWith("nnāsi") ? "imala" : "taqlil");
      expect(quality(w, "susi"), w).toBe("fath");
    }
    expect(quality("lnnāsu")).toBe("fath");
    expect(quality("ʾannā", "duri", { ya: false })).toBe("fath"); // "that we"
  });
  it("inclines the verse ends of the eleven surahs only (306 to 308)", () => {
    expect(quality("lʿulā", "susi", { surah: 20, ayah: 3, head: true })).toBe("taqlil");
    expect(quality("ḍuḥāhā", "susi", { surah: 91, ayah: 1, head: true })).toBe("taqlil");
    expect(quality("lṯṯarā", "susi", { surah: 20, ayah: 5, head: true })).toBe("imala");
    expect(quality("faʿaqarūhā", "susi", { surah: 91, ayah: 14, head: true, ya: false })).toBe("fath");
    expect(quality("lhudā", "susi", { surah: 20, ayah: 3 })).toBe("fath");
    expect(quality("lhudā", "susi", { surah: 18, ayah: 13, head: true })).toBe("fath");
  });
  it("drops the alif before tanwin and gives it back at a stop (337, 338)", () => {
    expect([quality("quran", "duri", {}, "moving"), quality("quran")]).toEqual(["elided", "imala"]);
    expect(quality("hudan", "duri", { surah: 20, ayah: 9, head: true })).toBe("taqlil");
    expect(quality("hudan")).toBe("fath");
    expect(quality("tatran")).toBe("fath/imala");
    expect(quality("kiltā", "duri", {}, "stop")).toBe("fath/taqlil");
  });
  it("leaves al-Susi the ra before a still letter in two ways (335)", () => {
    expect(quality("narā", "susi", {}, "sakin")).toBe("elided+ra/elided");
    expect(quality("narā", "duri", {}, "sakin")).toBe("elided");
    expect(quality("mūsā", "susi", {}, "sakin")).toBe("elided");
  });
  it("tells the two words of al-Isra 72 apart (309, 310)", () => {
    expect(quality("ʾaʿmā", "duri", { surah: 17, ayah: 72, previous: "hāḏihī" })).toBe("imala");
    expect(quality("ʾaʿmā", "duri", { surah: 17, ayah: 72, previous: "lʾāḫirati" })).toBe("fath");
  });
});
