import { bases, type Span } from "./abu-amr-editions.js";
import type { MergerSite } from "../src/riwayat/abu-amr/great-idgham-census.js";
import { REVIEWED_WASL_HAMZA_CONTEXTS } from "../src/riwayat/abu-amr/wasl-hamza-context.js";
import { REVIEWED_WASL_HAMZA_PAIRS } from "../src/riwayat/abu-amr/reviewed-duri-susi.js";
import { hamzaException, sakinHamza, waslInitialSakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";
import type { Vowel } from "../src/riwayat/abu-amr/great-idgham.js";

type Counts = Record<string, number>;
export function count(stats: Counts, k: string) { stats[k] = (stats[k] ?? 0) + 1; }

const short = (c: string): Vowel => /[َ۪ۭ]/u.test(c) ? "a" : /ُ/u.test(c) ? "u" : /ِ/u.test(c) ? "i" : "sukun";
// Only comparison evidence. Keep internal doubling, all vowels, links
// and tanwin. Supralinear hamzas on carriers are separate from seats.
function shape(raw: string) {
  return raw.normalize("NFC").replace(/ـٔ/gu, "ء").replace(/[أإؤئٮ]/gu, "ء")
    .replace(/[ى]/gu, "ي").replace(/[۪ۭ]/gu, "َ")
    .replace(/[^ء-غف-يً-ّٰٕٖٔٗٞۥۦ]/gu, "").normalize("NFD");
}

export function compareTransmitters(span: Span, next: Span | undefined, sites: Map<string, MergerSite>, stats: Counts, exceptions: Counts) {
  const {ref} = span.duri[0]!;
  const d = span.duri.map(x => x.text).join(""), s = span.susi.map(x => x.text).join("");
  const raw = bases(d), name = raw.map(l => l.base).join("");
  const site = sites.get(String(span.duri.at(-1)!.ref));
  let predicted = shape(d);
  const actual = shape(s);
  const nextKey = next && bases(next.duri[0]!.text).map(x => x.base).join("");
  for (const [i,l] of raw.entries()) {
    if (l.base !== "ء" || i === 0) continue;
    // A single alif can represent hamza plus a long vowel, as in
    // li-Adam. Such a hamza is moving, not a candidate for 216.
    if (l.marks.includes("ٓ") && short(l.marks)==="sukun") continue;
    const except = hamzaException(name,i,ref[0]);
    const prev = raw[i-1]!;
    const preceding = short(prev.marks);
    if (i === 1 && prev.base === "ا") {
      const known = REVIEWED_WASL_HAMZA_CONTEXTS.find(x=>String(x.ref)===String(ref)) ??
        REVIEWED_WASL_HAMZA_PAIRS.find(x=>String(x.duri)===String(ref));
      if (known) {
        const start = "startVowel" in known ? known.startVowel : "i";
        const connected = waslInitialSakinHamza({transmitter:"susi",boundary:"connected",audiblePrecedingVowel:known.connectedVowel});
        const initial = waslInitialSakinHamza({transmitter:"susi",boundary:"fresh-start",audiblePrecedingVowel:start});
        if (initial.treatment!=="replace" || connected.treatment!=="replace") throw Error("missing waṣl reading");
        // The edition preserves the fresh-start carrier even in a
        // context which changes its sound. Do not read that seat aloud.
        predicted=predicted.replace("ء",initial.replacement==="waw"?"و":"ي");
        count(stats,"214");
        continue;
      }
    }
    if (except && (short(l.marks) === "sukun" || except.family === "yasha")) {
      count(exceptions,except.family);
      continue;
    }
    if (short(l.marks) !== "sukun" || /[ًٌٍٖٗٞ]/u.test(l.marks) || preceding === "sukun") continue;
    const rule = sakinHamza({transmitter:"susi",classification:"ordinary",precedingVowel:preceding,
      hamzaIsSakin:true,secondOfTwoHamzasInOneWord:false});
    if (rule.treatment !== "replace") continue;
    const repl = {alif:"ا", ya:"ي", waw:"و"}[rule.replacement];
    let pos = -1;
    for (let j=0;j<=i;j++) if (raw[j]!.base==="ء") pos = predicted.indexOf("ء",pos+1);
    if (pos<0) continue;
    const target = name.includes("رءي") && preceding==="u" ? "ۥ" : d.includes("ـٔ") ? "ٰ" : repl;
    predicted = predicted.slice(0,pos)+target+predicted.slice(pos+1);
    count(stats,"216");
  }
  if (name === "فادرتم") predicted = predicted.replace("ٔ","");
  if (/^و?ءرن[اي]$/u.test(name) && d.includes("ر۪")) predicted = predicted.replace("رَ","ر");
  if (name==="يءته" && ref[0]===20) predicted=predicted.replace(/هِۦ$/u,"ه");
  if (name==="يرضه" && ref[0]===39) predicted=predicted.replace(/هُۥ$/u,"ه");
  if (site) {
    const within = site.input.boundary === "within-word";
    if (within) predicted = predicted.replace(/([قك])[َُ]ك([َُ])/u,"$1ك$2ّ");
    else predicted = predicted.replace(/[َُِ][ۥۦ]?$/u,"");
    count(stats,String(site.decision.lines[0]));
  }
  // Ignore junction shadda only here. The census separately checks
  // each following consonant for the selected merger.
  const body = (s: string) => s.replace(/^(.)([َُِ]?)ّ/u,"$1$2");
  if (body(predicted) === body(actual)) return;
  if (next === undefined && [13,14,97].includes(ref[0]) && body(predicted).slice(0,-1) === body(actual)) {
    count(stats,"surah joins");
    return;
  }
  return { ref, d, s, predicted, actual, nextKey };
}
