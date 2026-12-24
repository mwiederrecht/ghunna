import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { alignSurah, SPANS, type Location } from "../src/riwayat/ibn-kathir/alignment.js";
import { lexicalWord, linkingSuffix, linkReading, consonants } from "../src/riwayat/ibn-kathir/pronouns.js";
import { BAZZI_TA_SITES } from "../src/riwayat/ibn-kathir/bazzi-ta-sites.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { LEXICAL_WITNESSES } from "./ibn-kathir-witnesses.js";

interface Word extends Location { raw: string }
function load(file: string) {
  const surahs = new Map<number, Word[]>();
  const verses = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/" + file, "utf8"));
  for (const verse of verses) {
    const surah = verse.sura_no ?? verse.sora;
    const words = surahs.get(surah) ?? [];
    let word = 0;
    const fields = verse.aya_text.trim().split(/\s+/u) as string[];
    if (!/^[٠-٩]+$/u.test(fields.pop()!)) throw Error("verse suffix");
    for (const raw of fields) {
      if (/^[ۖ-ۭ]+$/u.test(raw)) continue;
      if (!/[ء-يٱٮ]/u.test(raw)) throw Error("empty word");
      words.push({ ayah: verse.aya_no, word: word++, raw });
    }
    surahs.set(surah, words);
  }
  return surahs;
}
function indexWitnesses() {
  const all = new Map<string, { entry: string; edit: string }>();
  for (const [entry, groups] of Object.entries(LEXICAL_WITNESSES)) {
    for (const group of groups.split("; ")) {
      const [edit, ...refs] = group.split(" ");
      for (const ref of refs) {
        if (all.has(ref)) throw Error("duplicate witness " + ref);
        all.set(ref, { entry, edit: edit! });
      }
    }
  }
  return all;
}

function comparison(raw: string) {
  return raw.replace(/[ـٓۖ-ۦ۩-ْۭ]/gu, "").replace(/ۧ/gu, "ي").replace(/ٮ/gu, "ي")
    .replace(/^([ء-يٱ][ً-ِ]?)ّ/u, "$1")
    .replace(/([كت]ُّ?|ه[ُِ])مُ$/u, "$1م");
}

function applyEdit(word: string, edit: string) {
  if (edit === "=") return word;
  const [, pos, old, replacement] = /^(\d+)([^>]*)>(.*)$/u.exec(edit)!;
  const index = Number(pos);
  if (index > word.length || !word.startsWith(old!, index)) throw Error("wrong reference " + word + " " + edit);
  return word.slice(0, index) + replacement + word.slice(index + old!.length);
}

it("conserves all three streams and accounts for every lexical difference and link", () => {
  const editions = {
    hafs: load("hafs/hafsData_v18.json"), bazzi: load("bazzi/BazziData_v07.json"), qunbul: load("qumbul/QumbulData_v07.json"),
  };
  const index = indexWitnesses();
  const entries = new Map([...SELECTED_USUL, ...SELECTED_FARSH].map(x => [x.id, x]));
  const counts: Record<string, number> = {};
  const count = (id: string) => { counts[id] = (counts[id] ?? 0) + 1; };
  const problems: string[] = [];
  const ta = new Set(BAZZI_TA_SITES.map(x => [x.surah, x.bazzi.ayah, x.bazzi.word].join(".")));
  for (let surah = 1; surah <= 114; surah++) {
    const streams = { hafs: editions.hafs.get(surah)!, bazzi: editions.bazzi.get(surah)!, qunbul: editions.qunbul.get(surah)! };
    const rows = alignSurah(surah, streams);
    for (const key of ["hafs", "bazzi", "qunbul"] as const) {
      let i = 0;
      for (const row of rows) for (const w of row[key]) {
        if (streams[key][i++] !== w) throw Error("lost or reused word");
        count(key);
      }
      expect(i).toBe(streams[key].length);
    }
    const text = (i: number) => rows[i]?.hafs.map(w => w.raw).join("") ?? "";
    for (const [i, row] of rows.entries()) {
      const anchor = row.hafs[0]!;
      const ref = [surah, anchor.ayah, anchor.word].join(".");
      const witness = index.get(ref);
      if (witness && !entries.has(witness.entry)) throw Error("missing " + witness.entry);
      if (witness) index.delete(ref);
      if (row.entry) count("span");
      count("columns");
      const h = comparison(text(i)), prior = comparison(text(i-1)), after = comparison(text(i+1));
      for (const key of ["bazzi", "qunbul"] as const) {
        const raw = row[key].map(x => x.raw).join("");
        const b = comparison(raw);
        if (raw !== text(i)) count(key + ".different");
        for (const [k,w] of row[key].entries()) {
          const following = row[key][k+1] ?? rows[i+1]?.[key][0];
          const suffix = linkingSuffix(w.raw);
          const neighbor = following && [surah, following.ayah, following.word].join(".");
          const doubled = key === "bazzi" && neighbor && ta.has(neighbor);
          const next = following ? lexicalWord(following.raw) : "";
          const junction = doubled ? "bazzi-ta" : next.startsWith("ٱ") ? "sakin" : /^[إأء]/u.test(next) ? "hamza" : "moving";
          const link = suffix && linkReading(suffix, junction, lexicalWord(w.raw).endsWith("ِ") ? "kasra" : "damma");
          const expected = link?.carrier === "waw" ? "ۥ" : link?.carrier === "ya" ? "ۦ" : "";
          const seen = /[مه][ُِ]([ۥۦ])/u.exec(w.raw)?.[1] ?? "";
          if (seen !== expected) problems.push([ref,key,"link",w.raw,following?.raw,expected].join(" "));
          if (suffix) {
            count(key + "." + suffix + "." + junction);
            if (linkReading(suffix, "stop").carrier) throw Error("link at stop");
            if (suffix === "mim" && !lexicalWord(w.raw).endsWith("مُ")) problems.push("mim " + w.raw);
          }
          if (key === "bazzi" && ta.delete([surah,w.ayah,w.word].join("."))) {
            if (!/ت[َّ]{2}/u.test(w.raw)) problems.push("ta " + ref + " " + w.raw);
          }
        }
        if (witness) {
          const ways = witness.edit.split("/");
          const edit = (key === "qunbul" && ways[1]) || ways[0]!;
          if (applyEdit(h, edit) !== b) problems.push([ref,witness.entry,h,b,edit].join(" "));
          continue;
        }
        if (b === h) continue;
        if (h.includes("قُرءَان") && b === h.replace("رءَا","رَا")) { count("502"); continue; }
        if (h.includes("بُيُوت") && b === h.replace("بُيُوت","بِيُوت")) { count("503"); continue; }
        if (h.endsWith("ي") && b===h+"َ" || b.endsWith("ي") && h===b+"َ") { count("idafa"); continue; }
        if (h.endsWith("ِ") && b===h.slice(0,-1)+"ُ" && after.startsWith("ٱ")) {count("495");continue;}
        if (/[ءئؤ][َُِ]$/u.test(prior) && /^[ءأإ]/u.test(h) && /^ا/u.test(b) && b.slice(1)===h.slice(2)) { count("second"); continue; }
        if (key==="bazzi" && /ء[َُِ]$/u.test(h) && /^[أإء]/u.test(after) && b===h.slice(0,-2)) {count("first"); continue;}
        if (/^(?:أَ[ءئؤ]|ءَأ)/u.test(h) && b === h.slice(0,2)+(h[0]==="أ"?"":"ا")+h.slice(4)) {count("183"); continue;}
        problems.push([ref,key,h,b,prior,after].join(" "));
      }
    }
  }
  console.log(counts, "residuals",problems.length);
  expect([...index.keys()]).toEqual([]);
  expect(ta.size).toBe(0);
  expect(counts.span).toBe(Object.keys(SPANS).length);
  expect(problems.slice(0,150)).toEqual([]);
}, 120000);
