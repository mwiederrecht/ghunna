import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { alignSurah, SPANS, type Location } from "../src/riwayat/ibn-kathir/alignment.js";
import { PRINT_SLIPS, PRINT_NOTATION } from "../src/riwayat/ibn-kathir/print-slips.js";
import { lexicalStop } from "../src/riwayat/ibn-kathir/stops.js";
import { linkAtBoundary, lexicalWord, linkingSuffix, linkReading, consonants } from "../src/riwayat/ibn-kathir/pronouns.js";
import { BAZZI_DOUBLED_TA, doubledTa } from "../src/riwayat/ibn-kathir/bazzi-doubled-ta.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { IDAFA_RECAPS, IDAFA_SITES, possessiveYa } from "../src/riwayat/ibn-kathir/ya-idafa.js";
import { YA_ZAWAID, AGREED_YA, KAHF_WRITTEN_YA } from "../src/riwayat/ibn-kathir/ya-zawaid.js";
import { PERFORMANCE_RULES, READING_WITNESSES, LEXICAL_WITNESSES } from "./ibn-kathir-witnesses.js";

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
    .replace(/([كت]ّ?ُ|ه[ُِ])مُ$/u, "$1م");
}

function applyEdit(word: string, edit: string) {
  if (edit === "=") return word;
  const [, pos, old, replacement] = /^(\d+)([^>]*)>(.*)$/u.exec(edit)!;
  const index = Number(pos);
  if (index > word.length || !word.startsWith(old!, index)) throw Error("wrong reference " + word + " " + edit);
  return word.slice(0, index) + replacement + word.slice(index + old!.length);
}

const spanEvidence: Record<string,string[]> = {
  "aw-amina-ahlulqura": ["أَوَأَمِنَ", "أَوأَمِنَ"],
  "min-tahtiha-sabiqun": ["تَحتَهَا", "مِنتَحتِهَا"],
  "wa-ma liya la abudu": ["وَمَالِيَ", "وَمَالِيَ"],
  "zinati-kawakibi-yasmaun": ["أَوَءَابَاؤُنَا", "أَوَءَابَاؤُنَا"],
  "wa-an-yazhar-ghafir": ["أَوأَن", "وَأَن"],
  "la-adraakum-and-la-uqsim": ["لَاأُقسِمُ", "لَأُاقسِمُ", "لَاأُقسِمُ"],
};

it("conserves all three streams and accounts for every lexical difference and link", () => {
  const editions = {
    hafs: load("hafs/hafsData_v18.json"), bazzi: load("bazzi/BazziData_v07.json"), qunbul: load("qumbul/QumbulData_v07.json"),
  };
  const index = indexWitnesses();
  const entries = new Map([...SELECTED_USUL, ...SELECTED_FARSH].map(x => [x.id, x]));
  const discrepancies = new Map([...PRINT_SLIPS,...PRINT_NOTATION].map(site=>[
    [site.edition,site.surah,site.ayah,site.word].join("."), site.entry,
  ]));
  const counts: Record<string, number> = {};
  const count = (id: string) => { counts[id] = (counts[id] ?? 0) + 1; };
  const problems: string[] = [];
  const namedYa = new Set(IDAFA_SITES.map(x => x.phrase));
  const sequence = new Map<string, number>();
  const zaida = [...YA_ZAWAID, KAHF_WRITTEN_YA, AGREED_YA];
  const seenZaida = new Set<string>();
  const classes: Record<string, number> = {};
  const ta = new Set(BAZZI_DOUBLED_TA.map(x => [x.surah, x.ayah, x.word].join(".")));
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
    for (const [id,[s,v,pattern]] of Object.entries(READING_WITNESSES)) {
      if (s !== surah) continue;
      for (const key of ["bazzi","qunbul"] as const) {
        if (!rows.some(r => r.hafs[0]?.ayah === v && r[key].some(x=>pattern.test(comparison(x.raw))))) {
          problems.push("witness " + key + " " + id + " " + s + "." + v);
        }
      }
    }
    const additions = zaida.filter(x => x.surah===surah);
    for (const [i, row] of rows.entries()) {
      const anchor = row.hafs[0]!;
      const ref = [surah, anchor.ayah, anchor.word].join(".");
      const witness = index.get(ref);
      if (witness && !entries.has(witness.entry)) throw Error("missing " + witness.entry);
      if (witness) index.delete(ref);
      if (row.entry) count("span");
      count("columns");
      const h = comparison(text(i)), prior = comparison(text(i-1)), after = comparison(text(i+1));
      const stem = consonants(h);
      const stop = lexicalStop("bazzi",text(i));
      if (stop) count(stop.id);
      if (stop?.id==="hadin-walin-waqin-baqin-stop" || stop?.id==="interrogative-ma-stop")
        console.log(stop.id,ref,text(i));
      if (surah===8 && anchor.ayah===70 && stem==="ٱلأسرى") {
        for (const r of [row.bazzi,row.qunbul]) if (!/ٱلأَسرَى/u.test(comparison(r[0]!.raw))) problems.push("723 " + ref);
        count("asra");
      }

      const yaKey = [surah,anchor.ayah,stem].join(".");
      const ordinal = sequence.get(yaKey) ?? 0;
      sequence.set(yaKey, ordinal + 1);
      const idafa = possessiveYa(surah,anchor.ayah,stem,after,ordinal);
      if (idafa) {
        if (idafa.kind!=="agreed") count("ya."+surah);
        classes[idafa.kind] = (classes[idafa.kind] ?? 0) + 1;
        if ("phrase" in idafa) namedYa.delete(idafa.phrase);
      }
      const z = additions.find(x=>x.kufanVerse===anchor.ayah && x.stem===stem);
      if (z) seenZaida.add(z.phrase + z.surah);
      for (const key of ["bazzi", "qunbul"] as const) {
        const raw = row[key].map(x => x.raw).join("");
        const b = comparison(raw);
        if (b===h && raw!==text(i) && !row.entry) {
          // Equal lexical strings can hide a change of pronunciation. Require
          // a context for every remaining sign delta before accepting equality.
          const clean = (x:string) => x.replace(/[ـۖ-ۛ۞۩]/gu,"");
          let left = clean(text(i)), right = clean(raw);
          const here = row[key][0]!;
          const before = rows[i-1]?.[key].at(-1);
          const next = rows[i+1]?.[key][0];
          const hereTa = doubledTa(key,surah,here.ayah,here.word,false);
          const nextTa = next && doubledTa(key,surah,next.ayah,next.word,false);
          const suffix = linkingSuffix(raw);
          if (suffix) {
            const unlinked = (w:string) => suffix==="mim" ? w.replace(/م[ُۡ]?[ۥ]?$/u,"م") : w.replace(/[ۥۦ]ٓ?$/u,"");
            left=unlinked(left); right=unlinked(right);
          }
          if (z) { left=left.replace(/ۦ$/u,""); right=right.replace(/ۦ$/u,""); }
          if (stem==="إبرهيم") left=left.replace("ۧ","ي");
          if (/صرط|يبصط|بصطة|ٱلمصيطرون/u.test(stem)) {
            left=left.replace("صۜ","ص"); right=right.replace("صۜ","ص");
          }
          if (hereTa) right=right.replace(/^تّ/u,"ت");
          if (nextTa?.precedingCounts===6) right=right.replace(/ٓ$/u,"");
          if (/^[أإء]/u.test(after) || /^([أوف]َ)?[يه]َٰٓ[أءؤإٔ]/u.test(left)) {
            if (left!==right) left=left.replace(/^((?:[أوف]َ)?[يه]َٰ)ٓ(?=[أءؤإٔ])/u,"$1").replace(/ٓ(?=(?:اْ?)?$)/u,"");
          }
          if (before && linkingSuffix(before.raw)==="mim" && h.startsWith("م")) left=left.replace(/^مّ/u,"م");
          if ((h==="يَلهَث" && consonants(after)==="ذلك") || (key==="bazzi" && h==="ٱركَب" && consonants(after)==="معنا")) right=right.replace(/ۡ$/u,"");
          const previous = before ? comparison(before.raw) : "";
          // Losing tanwin, or moving a jussive lam, removes the next
          // word's assimilation (651, 816, 920). Qul before ra adds it (275,887).
          if (/[ٍٖ]$/u.test(prior) && !/[ٍٖ]$/u.test(previous) && /^[مل]/u.test(h)) left=left.replace("ّ","");
          if (prior.endsWith("ل") && previous===prior+"ُ" && h.startsWith("ل")) left=left.replace("ّ","");
          if (previous==="قُل" && prior!=="قُل" && h.startsWith("ر")) right=right.replace("ّ","");
          if ((prior==="يَلهَث" && stem==="ذلك") || (key==="bazzi" && prior==="ٱركَب" && stem==="معنا")) left=left.replace("ّ","");
          if (h==="مَرقَدِنَا") left=left.replace("ۜ","");
          if ((h==="مَن" && after==="رَاقٖ") || (h==="بَل" && after==="رَانَ")) left=left.replace("ۡۜ","");
          if ((prior==="مَن" && h==="رَاقٖ") || (prior==="بَل" && h==="رَانَ")) right=right.replace("ّ","");
          if(left!==right) problems.push([ref,key,"marks",text(i),raw,prior,after].join(" "));
        }
        if (row.entry) {
          const span = spanEvidence[row.entry];
          if (!span || span[0]!==h || (key==="qunbul" && span[2] || span[1])!==b) problems.push("span " + ref);
        }
        const sin = /صرط|يبصط|بصطة|ٱلمصيطرون/u.test(stem);
        if (raw.includes("صۜ") !== (key==="qunbul" && sin)) problems.push("sin " + ref);
        if (sin) count(stem.includes("صرط")?"108":"514/1048");
        if (key==="qunbul" && raw.startsWith("ۥ") !== (witness?.entry==="aamantum-araf-and-nushur-aamintum" && surah===7)) problems.push("waw " + ref);
        if (key==="qunbul" && raw !== row.bazzi.map(x=>x.raw).join("")) count("B-Q");
        if (raw !== text(i)) count(key + ".different");
        for (const [k,w] of row[key].entries()) {
          const following = row[key][k+1] ?? rows[i+1]?.[key][0];
          const printKey = [key,surah,w.ayah,w.word].join(".");
          const discrepancy = discrepancies.get(printKey);
          if (discrepancy) {
            const evidence = witness?.entry ?? row.entry ?? stop?.id;
            if (discrepancy!==evidence && !(discrepancy==="la-adraakum-and-la-uqsim" && stem==="ولا" && consonants(after)==="أدرىكم") &&
                !(discrepancy==="aamantum-araf-and-nushur-aamintum" && prior==="ٱلنُّشُورُ" && key==="qunbul")) {
              problems.push("print " + printKey + " " + discrepancy + " " + stem + " " + consonants(after));
            }
            discrepancies.delete(printKey);
          }
          const neighbor = following && [surah, following.ayah, following.word].join(".");
          const doubled = key === "bazzi" && neighbor && ta.has(neighbor);
          const next = following ? lexicalWord(following.raw) : "";
          const junction = doubled ? "bazzi-ta" : next.startsWith("ٱ") ? "sakin" : /^[إأء]/u.test(next) ? "hamza" : "moving";
          const link = linkAtBoundary(w.raw, junction);
          const suffix = link?.suffix;
          const expected = link?.carrier === "waw" ? "ۥ" : link?.carrier === "ya" ? "ۦ" : "";
          const seen = /[مه][ُِّ]+([ۥۦ])/u.exec(w.raw)?.[1] ?? "";
          if (seen !== expected) problems.push([ref,key,"link",w.raw,following?.raw,expected].join(" "));
          if (suffix) {
            count(key + "." + suffix + "." + junction);
            if (linkReading(suffix, "stop").carrier) throw Error("link at stop");
            if (suffix === "mim" && !lexicalWord(w.raw).endsWith("مُ")) problems.push("mim " + w.raw);
          }
          if (key === "bazzi" && ta.delete([surah,w.ayah,w.word].join("."))) {
            const rule = doubledTa(key,surah,w.ayah,w.word,false)!;
            if (rule.precedingCounts===6 && !rows[i-1]?.bazzi.at(-1)?.raw.includes("ٓ")) problems.push("ta length " + ref);
            if (rule.retainSukun && /ِ[ۖ-ۜ]*$/u.test(rows[i-1]?.bazzi.at(-1)?.raw ?? "")) problems.push("ta kasra " + ref);
            if (!/ت[َّ]{2}/u.test(w.raw)) problems.push("ta " + ref + " " + w.raw);
          }
        }
        if (idafa) {
          const realization = b.endsWith("يَ") || b.endsWith("ىَ") ? "fath" : b.endsWith("ي") ? "sukun" : "omitted";
          if (!idafa[key].some(v=>v===realization)) problems.push([ref,key,"idafa",b,idafa.kind,idafa[key]].join(" "));
        }
        if (z) {
          const present = /[يۦ]َ?[ۖ-ۜ]?$/u.test(raw);
          if (present !== (z[key].connected[0]==="retained")) problems.push([ref,key,"zaida",raw,z.phrase].join(" "));
        }
        if (witness) {
          const ways = witness.edit.split("/");
          const edit = (key === "qunbul" && ways[1]) || ways[0]!;
          if (applyEdit(h, edit) !== b) problems.push([ref,witness.entry,h,b,edit].join(" "));
          continue;
        }
        if (b === h) continue;
        if (/قُرءَ[ٰا]ن/u.test(h) && b === h.replace("رءَ","رَ")) { count("502"); continue; }
        if (h.includes("بُيُوت") && b === h.replace("بُيُوت","بِيُوت")) { count("503"); continue; }
        if (idafa && (h.endsWith("ي") && b===h+"َ" || b.endsWith("ي") && h===b+"َ")) { count("idafa"); continue; }
        if (h.endsWith("ِ") && b===h.slice(0,-1)+"ُ" && after.startsWith("ٱ")) {count("495");continue;}
        if ((/[ءئؤأ][َُِ]ا?$/u.test(prior) || /زَكَرِيَّا$/u.test(prior)) && /^[ءأإ]/u.test(h) &&
            /^ا/u.test(b) && (b.slice(1)===h.slice(2) || b.slice(1)===h.slice(1) || (h.startsWith("ءَا") && [h.slice(3), "َ"+h.slice(3)].includes(b.slice(1))))) { count("second"); continue; }
        if (key==="bazzi" && /ء[َُِ]$/u.test(h) && /^[أإء]/u.test(after) && b===h.slice(0,-2)) {count("first"); continue;}
        if (/^(?:أَ[ءئؤ]|ءَأ)/u.test(h) && ["", "ا", "ي", "ى", "و"].some(seat=> b === h.slice(0,2)+seat+h.slice(4))) {count("183"); continue;}
        if (h==="فَأَلقِه" && b===h+"ِ") {count("160");continue;}
        if (key==="qunbul" && stem==="ءأمنتم" && prior==="ٱلنُّشُورُ" && b==="امِنتُم") {count("1076");continue;}
        if (row.entry) { count(row.entry); continue; }
        if (h.includes("رَٰءتُم") && b===h.replace("ء","ٔ")) { count("214"); continue; }
        if (key==="bazzi" && /^(فَ|لِ)تَ/u.test(h) && b===h.replace("تَ","تَّ")) { count("prefix-ta");continue; }
        if (h==="بِٱلسُّوءِ" && b==="بِٱلسُّوِّ") { count("205");continue; }
        if (h==="عِوَجَا" && b==="عِوَجٗا") { count("830");continue; }
        if ((h==="أَنسَىٰنِيهُ" || h==="عَلَيهُ") && b===h.slice(0,-1)+"ِ") { count("844");continue; }
        if (z && h==="ءَاتَىٰنَِ" && b===h.slice(0,-1)) { count("429"); continue; }
        if (stop?.id==="hadin-walin-waqin-baqin-stop" && key==="qunbul" && raw.includes("ِۦ") && b===h.slice(0,-1)+"ِ") {count("794");continue;}
        if (/لَّٰٓ?ٔ?ِ?ي/u.test(h) && /^و?َ?ٱلَّٰي/u.test(b)) {count("965");continue;}
        problems.push([ref,key,h,b,prior,after].join(" "));
      }
    }
  }

  // Bidirectional proof. No extinct evidence key, duplicate, unnamed
  // exemption or table entry without a witness or performance domain.
  const evidence = [...Object.keys(LEXICAL_WITNESSES),...Object.keys(READING_WITNESSES),...PERFORMANCE_RULES];
  expect(evidence.sort()).toEqual([...entries.keys()].sort());
  for (const {surah, lines, count} of IDAFA_RECAPS)
    if (counts["ya."+surah]!==count) problems.push("ya at " + lines + " expected " + count + " observed " + counts["ya."+surah]);
  expect([...namedYa]).toEqual([]);
  expect(zaida.filter(x=>!seenZaida.has(x.phrase+x.surah))).toEqual([]);
  expect(classes).toEqual({fath:99, kasr:52, damm:10, article:14, wasl:7, other:30, agreed:4});

  console.log(counts, "residuals",problems.length);
  expect([...discrepancies.keys()]).toEqual([]);
  expect([...index.keys()]).toEqual([]);
  expect(counts.asra).toBe(1);
  expect(ta.size).toBe(0);
  expect(counts.span).toBe(Object.keys(SPANS).length);
  expect(problems.slice(0,240)).toEqual([]);
}, 120000);
