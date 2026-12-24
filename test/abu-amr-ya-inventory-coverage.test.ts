import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";

type Edition = "duri" | "susi" | "hafs";
type Observation = { phrase?: string; edition: Edition; reference: [number, number, number]; printedOpen?: boolean; printedFathaOnFinalYa?: boolean };
const audits = [
  "maida-ya", "anam-ya", "surahs-8-10-ya", "surahs-2-3-ya", "surahs-7-17-ya", "hud-ya", "ta-ha-ya",
  "surahs-21-27-ya", "surahs-29-37-ya", "kahf-ya", "yusuf-ya", "yusuf-rabbi-ya", "maryam-ya", "warai-ya", "shuara-ya", "ibadi-khawf", "qasas-ya", "later-ya",
] as const;

it("records which chapter-inventory yāʾs have source-selected locations in all three editions", () => {
  const byPhrase = new Map<string, Map<Edition, Observation>>();
  for (const audit of audits) {
    const data = JSON.parse(readFileSync(`src/riwayat/abu-amr/${audit}-audit.json`, "utf8")) as { observations: Observation[] };
    for (const observation of data.observations) {
      const phrase = observation.phrase ?? (audit === "warai-ya" ? "warai-wa-kanat" : undefined);
      expect(phrase, audit).toBeDefined();
      const id = `${observation.reference[0]}/${phrase}`;
      const group = byPhrase.get(id) ?? new Map<Edition, Observation>();
      expect(group.has(observation.edition), `${audit}/${id}/${observation.edition}`).toBe(false);
      group.set(observation.edition, observation);
      byPhrase.set(id, group);
    }
  }
  const covered: { surah: number; phrase: string; lines: readonly number[]; duri: number[]; susi: number[]; hafs: number[] }[] = [];
  const remaining: { surah: number; phrase: string; lines: readonly number[] }[] = [];
  for (const row of FARSH_YA_IDAFA_READINGS) {
    const group = byPhrase.get(`${row.surah}/${row.phrase}`);
    if (!group) { remaining.push({ surah: row.surah, phrase: row.phrase, lines: row.lines }); continue; }
    expect(group.size, `${row.surah}/${row.phrase}`).toBe(3);
    const duri = group.get("duri")!, susi = group.get("susi")!, hafs = group.get("hafs")!;
    expect(duri.printedOpen ?? duri.printedFathaOnFinalYa).toBe(row.duri === "open");
    expect(susi.printedOpen ?? susi.printedFathaOnFinalYa).toBe(row.susi === "open");
    covered.push({ surah: row.surah, phrase: row.phrase, lines: row.lines, duri: duri.reference, susi: susi.reference, hafs: hafs.reference });
    byPhrase.delete(`${row.surah}/${row.phrase}`);
  }
  expect([...byPhrase.keys()]).toEqual([]);
  expect(covered.length + remaining.length).toBe(FARSH_YA_IDAFA_READINGS.length);
  expect(remaining).toEqual([]);
  if (process.env.ABU_AMR_WRITE_YA_COVERAGE === "1") writeFileSync("src/riwayat/abu-amr/ya-inventory-coverage.json", JSON.stringify({
    status: "Chapter-end possessive-ya source inventory only; a covered phrase has source-selected locations and print observations, not proof that all Quranic ya forms or all other word sounds are classified.",
    counts: { sourceRows: FARSH_YA_IDAFA_READINGS.length, covered: covered.length, remaining: remaining.length }, covered, remaining,
  }) + "\n");
});
