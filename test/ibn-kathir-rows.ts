import { annotateVerse, tokenize } from "../src/index.js";
import { ALLAI_YAISNA } from "../src/riwayat/ibn-kathir/allai.js";
import { SPANS } from "../src/riwayat/ibn-kathir/alignment.js";
import { DOUBLED_TA_SITES } from "../src/riwayat/ibn-kathir/doubled-ta.js";
import { FARSH_SITES } from "../src/riwayat/ibn-kathir/farsh.js";
import { SUI_SITES } from "../src/riwayat/ibn-kathir/hamzas-across.js";
import { JOINED_WAW } from "../src/riwayat/ibn-kathir/hamzas-in-word.js";
import { ISMU_SITES, SPECIAL_MERGERS } from "../src/riwayat/ibn-kathir/junctions.js";
import { TRANSMITTERS, type Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";
import { IDAFA, UNPAIRED, ZAWAID } from "../src/riwayat/ibn-kathir/reading.js";
import { HAYHAT_SITES, OPEN_TA_SITES, RA_STOP_SITES, STOP_SITES } from "../src/riwayat/ibn-kathir/stops.js";
import { DIVISIONS, kufanSite } from "../src/riwayat/ibn-kathir/verses.js";
import { corpus, PARAMS, rest, withSounds } from "./ibn-kathir-signs.js";

/** A word no row holds: what a row reads if its reading is replaced. */
const OTHER = "قُل";

/** Every row that names a place, once for this transmitter: `away` takes it
 * out and returns how to put it back. A row that records an agreement with
 * the lexical text cannot show itself by its absence. It gets another reading
 * instead, which must appear at its word. */
interface Row { readonly table: string; readonly site: string; readonly kind: "removed" | "replaced"; readonly away: () => () => void }
function rows(reader: Transmitter): Row[] {
  const out: Row[] = [];
  const fromMap = <T>(table: string, map: Map<string, T>, other?: (entry: T) => T | undefined) => {
    for (const [site, entry] of map) {
      const replaced = other?.(entry);
      out.push({ table, site, kind: replaced ? "replaced" : "removed", away: () => { if (replaced) map.set(site, replaced); else map.delete(site); return () => { map.set(site, entry); }; } });
    }
  };
  const fromSet = (table: string, set: Set<string>) => { for (const site of set) out.push({ table, site, kind: "removed", away: () => { set.delete(site); return () => { set.add(site); }; } }); };
  fromMap("farsh", FARSH_SITES, (entry) => entry.word[reader].length === 1 && entry.word[reader][0] === entry.word.hafs ? { ...entry, word: { ...entry.word, [reader]: [OTHER] } } : undefined);
  fromMap("unpaired", UNPAIRED);
  fromMap("possessive yāʾ", IDAFA);
  fromMap("added yāʾ", ZAWAID, (entry) => entry.bazzi.connected[0] === "omitted" && entry.qunbul.connected[0] === "omitted" ?
    { ...entry, [reader]: { connected: ["retained"], stop: ["retained"] } } : undefined);
  fromMap("stop forms", STOP_SITES, (entry) => ({ ...entry, [reader]: [OTHER] }));
  fromSet("open tāʾ", OPEN_TA_SITES);
  fromSet("al-ismu", ISMU_SITES);
  fromMap("stopped rāʾ", RA_STOP_SITES);
  if (reader === "bazzi") {
    fromMap("doubled tāʾ", DOUBLED_TA_SITES);
    fromSet("hayhāt", HAYHAT_SITES);
    fromSet("bi-s-sūʾi", SUI_SITES);
    fromSet("allāʾī yaʾisna", ALLAI_YAISNA.sites);
  } else fromMap("joined wāw", JOINED_WAW);
  const mergers = SPECIAL_MERGERS[reader];
  mergers.forEach((entry, i) => out.push({ table: "special mergers", site: kufanSite(reader, entry.surah, entry.ayah, entry.word).site, kind: "removed",
    away: () => { mergers.splice(i, 1); return () => { mergers.splice(i, 0, entry); }; } }));
  return out;
}

/** The rows whose absence, or other reading, changes nothing at their word:
 * joined, at the end of the verse, stopped on that word and started from it. The output is
 * the entries of the word and the sounds they are read from. */
export async function idleRows(reader: Transmitter): Promise<{ idle: string[]; proven: Record<string, number> }> {
  const text = corpus(reader), places = new Map<string, readonly [number, number, number]>(), idle: string[] = [], proven: Record<string, number> = {};
  for (let surah = 1; surah <= 114; surah++) for (let ayah = 1, verse; (verse = text.get(surah, ayah)) !== undefined; ayah++)
    for (const { index } of tokenize(verse, { profile: "kfgqpc" }).words) {
      const { site, part, parts } = kufanSite(reader, surah, ayah, index);
      if (part === parts - 1) places.set(site, [surah, ayah, index]);
    }
  let run = 0;
  await withSounds(reader, async (sounds) => {
    const output = ([surah, ayah, index]: readonly [number, number, number]) => [{}, { mode: "stop" as const }, { stopAt: index }, ...(index ? [{ stopAt: index - 1 }] : [])].map((state) => {
      // A new name each time keeps the last verse's reading out of the way.
      const riwayah = { ...PARAMS[reader], name: { arabic: "", english: String(run++) } };
      const { annotations, text: verse } = annotateVerse(surah, ayah, { corpus: text, riwayah, ...state });
      const word = tokenize(verse, { profile: "kfgqpc" }).words[index]!;
      return JSON.stringify([annotations.filter((entry) => entry.range[0] < word.end && entry.range[1] > word.start), sounds().items.filter((item) => "origin" in item && item.origin.word === index)]);
    }).join("\n");
    for (const row of rows(reader)) {
      if (run % 100 < 6) await rest();
      const place = places.get(row.site), name = `${row.table} ${row.site}`;
      if (!place) { idle.push(`${name}: no such word`); continue; }
      const before = output(place), back = row.away();
      let after: string;
      try { after = output(place); } finally { back(); }
      if (before === after) idle.push(name);
      else { const key = `${row.table}, ${row.kind}`; proven[key] = (proven[key] ?? 0) + 1; }
    }
  });
  return { idle, proven };
}

/** A verse end or a word written as two that could be left out without moving
 * any word of its sūrah to another place. */
export function idleDivisions(): string[] {
  const idle: string[] = [];
  for (const [surah, division] of DIVISIONS) {
    const sites = () => Array.from({ length: 300 }, (_, i) => kufanSite("bazzi", surah, i + 1, 0).site).join(" "), before = sites();
    for (const [verse, words] of [...division.joins]) {
      division.joins.delete(verse);
      if (sites() === before) idle.push(`${surah}: join ${verse}`);
      division.joins.set(verse, words);
    }
    division.splits.forEach((split, i) => {
      division.splits.splice(i, 1);
      if (sites() === before) idle.push(`${surah}: split ${split.join(":")}`);
      division.splits.splice(i, 0, split);
    });
  }
  const spans = SPANS as Record<string, (typeof SPANS)[string]>;
  for (const [site, span] of Object.entries(spans)) for (const reader of TRANSMITTERS) {
    const [surah, verse] = site.split(":").map(Number) as [number, number];
    // The Meccan number of a verse differs by a few from the Kūfan one.
    const sites = () => Array.from({ length: 7 }, (_, i) => Math.max(1, verse - 3 + i)).flatMap((ayah) => Array.from({ length: 40 }, (_, word) => JSON.stringify(kufanSite(reader, surah, ayah, word)))).join(), before = sites();
    delete spans[site];
    if (sites() === before) idle.push(`${reader} span ${site}`);
    spans[site] = span;
  }
  return idle;
}
