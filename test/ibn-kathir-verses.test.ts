import { describe, expect, it } from "vitest";
import { TRANSMITTERS } from "../src/riwayat/ibn-kathir/lexical.js";
import { IDAFA_SITES } from "../src/riwayat/ibn-kathir/ya-idafa.js";
import { IDAFA_BEFORE_HAMZA, IDAFA_NAMED, ZAWAID_NAMED } from "../src/riwayat/ibn-kathir/ya-sites.js";
import { AGREED_YA, KAHF_WRITTEN_YA, YA_ZAWAID } from "../src/riwayat/ibn-kathir/ya-zawaid.js";
import { kufanSite } from "../src/riwayat/ibn-kathir/verses.js";
import { hasPrints, readings } from "./ibn-kathir-prints.js";

describe.skipIf(!hasPrints)("the Meccan verse count against the prints", () => {
  const all = readings();
  it("finds the Kūfan site of every word", () => {
    for (const reader of TRANSMITTERS) {
      const wrong: string[] = [];
      for (const row of all[reader]) row.words.forEach(({ ayah, word }, part) => {
        const found = kufanSite(reader, row.surah, ayah, word);
        if (found.site !== row.site || found.part !== part || found.parts !== row.words.length) wrong.push(`${row.surah}:${ayah}:${word} ${found.site} for ${row.site}`);
      });
      expect(wrong).toEqual([]);
    }
  });
  it("indexes every possessive and added yāʾ of the rulings", () => {
    const general: Record<string, string[]> = { fath: [], kasr: [], damm: [] }, named = new Map<string, string>(), added = new Map<unknown, string[]>();
    for (const row of all.bazzi) {
      if (row.zaida) added.set(row.zaida, [...added.get(row.zaida) ?? [], row.site]);
      if (!row.idafa) continue;
      if ("phrase" in row.idafa) named.set(`${row.surah}:${row.idafa.phrase}`, row.site);
      else general[row.idafa.kind]!.push(row.site);
    }
    for (const kind of ["fath", "kasr", "damm"] as const) expect(IDAFA_BEFORE_HAMZA[kind].split(" ")).toEqual(general[kind]);
    expect(IDAFA_NAMED.split(" ")).toEqual(IDAFA_SITES.map((site) => named.get(`${site.surah}:${site.phrase}`)));
    expect(ZAWAID_NAMED.split(" ").map((site) => [site])).toEqual(YA_ZAWAID.map((entry) => added.get(entry)));
    expect([added.get(KAHF_WRITTEN_YA), added.get(AGREED_YA)]).toEqual([["18:70:4"], ["28:22:8"]]);
  });
});
it("counts the openings and the other differences of division", () => {
  expect(kufanSite("bazzi", 2, 1, 1)).toEqual({ site: "2:2:0", part: 0, parts: 1 });
  expect(kufanSite("qunbul", 112, 4, 0).site).toBe("112:3:2");
  expect(kufanSite("bazzi", 36, 21, 1)).toEqual({ site: "36:22:0", part: 1, parts: 2 });
});
