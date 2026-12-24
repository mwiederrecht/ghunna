import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse, loadRiwayahCorpus, SHUBAH } from "../src/index.js";

const PATH = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";

/** The twelve words whose lām after the connecting hamzah belongs to the verb:
 * iltaqā five times, then with a prefix fa-ltaqaṭahu, wa-lʿanhum, fa-ltaqamahu,
 * wa-lghaw, fa-ltaqā, fa-ltamisū, wa-ltaffat. Places in the Kūfan count. */
const STARTS = ["3:13:6", "3:155:5", "3:166:3", "8:41:26", "8:44:3"];
const JOINED = ["28:8:0", "33:68:5", "37:142:0", "41:26:7", "54:12:3", "57:13:13", "75:29:0"];

describe.skipIf(!existsSync(PATH))("the lām of a verb after the connecting hamzah", () => {
  it("is no article, and the verb starts with kasrah (al-Jazariyyah 101)", () => {
    const corpus = loadRiwayahCorpus(readFileSync(PATH, "utf8")), wrong = new Set<string>();
    for (const place of [...STARTS, ...JOINED]) {
      const [surah, ayah, word] = place.split(":").map(Number) as [number, number, number], text = corpus.get(surah, ayah)!;
      const found = [...text.matchAll(/[^ \u00a0]+/gu)].filter((m) => /[\u0621-\u064a]/u.test(m[0]))[word]!;
      const from = [...text.slice(0, found.index)].length, to = from + [...found[0]].length;
      if (!/^[وف]?\u0671ل/u.test(found[0].replace(/[^\u0621-\u064a\u0671]/gu, ""))) wrong.add(`${place} is another word`);
      const read = (how: object) => annotateVerse(surah, ayah, { corpus, riwayah: SHUBAH, ...how }).annotations.filter((a) => a.range[0] >= from && a.range[0] < to);
      const start = word ? { mode: "stop", stopAt: word - 1 } : { startFresh: true };
      for (const how of [{}, start, { mode: "stop", stopAt: word }])
        if (read(how).some((a) => a.rule === "lam-qamariyyah" || a.rule === "lam-shamsiyyah")) wrong.add(`${place} has an article`);
      if (STARTS.includes(place) && !read(start).some((a) => a.rule === "hamzat-wasl" && a.derivation.endsWith("kasrah"))) wrong.add(`${place} does not start with kasrah`);
    }
    expect([...wrong]).toEqual([]);
  });
});
