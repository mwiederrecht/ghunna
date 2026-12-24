import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import * as hafs from "../src/riwayat/ibn-kathir/reviewed-hafs-alignments.js";
import * as transmitters from "../src/riwayat/ibn-kathir/reviewed-alignments.js";
import * as printed from "../src/riwayat/ibn-kathir/reviewed-print-sites.js";
import * as exact from "../src/riwayat/ibn-kathir/reviewed-exact-sites.js";
import { COMMON_HAFS_SPANS, BAZZI_HAFS_OATH_SPAN } from "../src/riwayat/ibn-kathir/span-alignment.js";

type Link = { surah: number; entry: string; lines: readonly number[]; bazzi?: unknown; qunbul?: unknown; target?: unknown };

it("indexes source entries that have explicit reviewed word or span links", () => {
  const links: Link[] = [];
  for (const module of [hafs, transmitters, printed, exact]) {
    for (const value of Object.values(module)) {
      for (const item of Array.isArray(value) ? value : [value]) {
        if (item && typeof item === "object" && typeof item.surah === "number" && typeof item.entry === "string" &&
            Array.isArray(item.lines) && (item.bazzi || item.qunbul || item.target)) links.push(item as Link);
      }
    }
  }
  links.push(...COMMON_HAFS_SPANS, BAZZI_HAFS_OATH_SPAN);
  const buyut = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-sites.json", "utf8")) as { entry: string; lines: number[]; pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of buyut.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: buyut.entry, lines: buyut.lines });
  }
  const mim = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-hamza-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of mim.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "mim-jam-moving", lines: [111] });
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "munfasil", lines: [168, 169, 170] });
  }
  const mimMoving = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-moving-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of mimMoving.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "mim-jam-moving", lines: [111] });
  }
  const mimExtra = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-extra-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of mimExtra.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "mim-jam-moving", lines: [111] });
  }
  const mimNoun = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-noun-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of mimNoun.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "mim-jam-moving", lines: [111] });
  }
  const mimMore = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-more-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of mimMore.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "mim-jam-moving", lines: [111] });
  }
  const mimVerb = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-verb-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of mimVerb.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "mim-jam-moving", lines: [111] });
  }
  const munfasil = JSON.parse(readFileSync("src/riwayat/ibn-kathir/munfasil-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of munfasil.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "munfasil", lines: [168, 169, 170] });
  }
  const munfasilExtra = JSON.parse(readFileSync("src/riwayat/ibn-kathir/munfasil-extra-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of munfasilExtra.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "munfasil", lines: [168, 169, 170] });
  }
  const ha = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-hamza-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of ha.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "ha-kinaya-before-moving", lines: [158, 159] });
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "munfasil", lines: [168, 169, 170] });
  }
  const haMoving = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-moving-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of haMoving.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "ha-kinaya-before-moving", lines: [158, 159] });
  }
  const haExtra = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-extra-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  for (const [surah, ayah, word] of haExtra.pairs["qunbul-hafs"]!) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: "ha-kinaya-before-moving", lines: [158, 159] });
  }
  const sirat = JSON.parse(readFileSync("src/riwayat/ibn-kathir/sirat-sites.json", "utf8")) as { entry: string; lines: number[]; pairs: number[][] };
  for (const [surah, ayah, word] of sirat.pairs) {
    links.push({ surah: surah!, qunbul: { ayah, word }, entry: sirat.entry, lines: sirat.lines });
  }
  const all = [...SELECTED_USUL, ...SELECTED_FARSH];
  const indexed = new Map(all.map(entry => [entry.id, entry]));
  const linked = new Set<string>();
  for (const link of links) {
    const entry = indexed.get(link.entry);
    if (!entry) continue; // Dedicated hamza, ya and stop tables have their own identifiers.
    expect(link.lines.some(line => entry.lines.includes(line))).toBe(true);
    linked.add(entry.id);
  }
  const notIndexed = all.filter(entry => !linked.has(entry.id)).map(entry => ({ id: entry.id, lines: entry.lines }));
  expect(linked.size + notIndexed.length).toBe(all.length);
  console.log(`Selected entries with exported coordinate links: ${linked.size}; without such links: ${notIndexed.length}`);
  if (process.env.IBN_KATHIR_WRITE_SOURCE_LINKS === "1") {
    writeFileSync("src/riwayat/ibn-kathir/source-link-index.json", JSON.stringify({
      status: "A conservative index of exported coordinate links, not a proof of complete source coverage. Literal witnesses in tests and sound-only entries may be absent.",
      linked: [...linked].sort(), withoutExportedCoordinateLinks: notIndexed,
    }, null, 2) + "\n");
  }
});
