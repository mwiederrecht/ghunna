/** Experimental partial Warsh pass: see docs/riwayat/warsh.md for omissions. */
import type { Annotation, RuleId } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAMZA, HAMZA_FAMILY, IKHFA_LETTERS, ISTILA_LETTERS, KAF, LAM, LAM_REH, MEEM, NOON, QAF, QALQALAH_LETTERS, REH, SAD, SEEN, SMALL_WAW, SMALL_YEH, TAH, TEH, THAL, THROAT_LETTERS, WAW, YANMU, YEH, ZAH } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import { isSakin, type TokenizedVerse } from "../../tokenizer.js";
import type { AnnotateOptions } from "../../engine.js";
import { ARTICLE_NAQL_EXCEPTIONS, NAQL_META } from "./naql.js";
import { TAQLIL_RA_META } from "./taqlil.js";
import { LAM_TAGHLIZ_META } from "./lam.js";

/**
 * Adjacent written word-final nūn or explicit tanwīn + word-initial consonant.
 * Hamzat al-waṣl and invisible word-initial consonants require further work;
 * no inference is made from mushaf outcome hints. This pass is incomplete and
 * its annotations are flagged until the profile and full rule set are audited.
 */
export function annotateWarshPartial(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const linCounts = opts.riwayah?.maddLinMahmuz ?? 6;
  if (linCounts !== 4 && linCounts !== 6) throw new RangeError("maddLinMahmuz must be 4 or 6");
  const badalCounts = opts.riwayah?.maddBadal ?? 2;
  if (badalCounts !== 2 && badalCounts !== 4 && badalCounts !== 6) throw new RangeError("maddBadal must be 2, 4 or 6");
  const noonQalam = opts.riwayah?.noonQalam ?? "idgham";
  if (noonQalam !== "idgham" && noonQalam !== "izhar") throw new RangeError("noonQalam must be idgham or izhar");
  const doubleHamzaFath = opts.riwayah?.doubleHamzaFath ?? "ibdal";
  if (doubleHamzaFath !== "ibdal" && doubleHamzaFath !== "tashil") throw new RangeError("doubleHamzaFath must be ibdal or tashil");
  const sawatLin = opts.riwayah?.sawatLin ?? "qasr";
  if (sawatLin !== "qasr" && sawatLin !== "tawassut") throw new RangeError("sawatLin must be qasr or tawassut");
  const aridCounts = opts.riwayah?.maddArid ?? 6;
  if (aridCounts !== 2 && aridCounts !== 4 && aridCounts !== 6) throw new RangeError("maddArid must be 2, 4 or 6");
  const out: Annotation[] = [];
  const chars = [...verse.text];
  for (const word of verse.words) {
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const bothFinal = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !bothFinal) continue;
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(l.base)).join("");
    if (!["العلمين", "المتقين", "الصلحين"].some((name) => skeleton.endsWith(name))) continue;
    const last = word.letters.at(-1);
    const madd = word.letters.at(-2);
    const prev = word.letters.at(-3);
    if (!last || !madd || !prev || last.base !== NOON || madd.base !== YEH || !isSakin(madd) || prev.vowel !== "kasra") continue;
    const meta = RULE_META["madd-arid-lissukun"];
    const trigger = chars.slice(madd.start, madd.end).join("");
    out.push({ rule: "madd-arid-lissukun", name: meta.name, range: [madd.start, last.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: "a madd yāʾ precedes the word-final nūn made sākin by the stop",
      citation: { text: "shatibiyyah", lines: [176] }, waqfDependent: true, confidence: "flagged",
      counts: aridCounts, wajh: { selected: `${aridCounts} ḥarakāt`, options: ["6 ḥarakāt", "4 ḥarakāt", "2 ḥarakāt"] },
      ...(bothFinal ? { appliesIn: "waqf" as const } : {}) });
  }
  // A deliberately limited set of words with original ḍammah/kasrah; this
  // avoids applying the options to derived junction vowels or mīm al-jamʿ.
  for (const word of verse.words) {
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const bothFinal = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !bothFinal) continue;
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(l.base)).join("");
    if (!["الحمد", "رب", "الرحيم"].includes(skeleton)) continue;
    const last = word.letters.at(-1)!;
    if (last.vowel !== "damma" && last.vowel !== "kasra") continue;
    const choices = last.vowel === "damma" ? ["sukun", "rawm", "ishmam"] : ["sukun", "rawm"];
    const trigger = chars.slice(last.start, last.end).join("");
    for (const rule of (last.vowel === "damma" ? ["rawm", "ishmam"] : ["rawm"]) as Array<"rawm" | "ishmam">) {
      const meta = RULE_META[rule];
      out.push({ rule, name: meta.name, range: [last.start, last.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: rule === "rawm" ? "at the stop, a reduced audible portion of the original vowel is permitted" : "at the stop, silent lip-rounding after sukūn is permitted",
        citation: { text: "shatibiyyah", lines: rule === "rawm" ? [367, 368, 370] : [367, 369, 370] },
        waqfDependent: true, confidence: "flagged", wajh: { selected: rule, options: choices },
        ...(bothFinal ? { appliesIn: "waqf" as const } : {}) });
    }
  }
  for (const word of verse.words) for (let i = 1; i + 3 < word.letters.length; i++) {
    const seen = word.letters[i - 1]!;
    const waw = word.letters[i]!;
    const hamza = word.letters[i + 1]!;
    const alif = word.letters[i + 2]!;
    const ta = word.letters[i + 3]!;
    if (seen.base !== SEEN || seen.vowel !== "fatha" || waw.base !== WAW || !waw.sukun ||
        !HAMZA_FAMILY.has(hamza.base) || hamza.vowel !== "fatha" || alif.base !== DAGGER_ALIF || ta.base !== TEH) continue;
    if (sawatLin === "tawassut" && badalCounts !== 4) throw new RangeError("sawʾāt tawassuṭ requires badal tawassuṭ (4)");
    const linName = { arabic: "لين سوآت", transliteration: "līn sawʾāt", english: "līn in sawʾāt" };
    const trigger = chars.slice(waw.start, waw.end).join("");
    out.push({ rule: "madd-lin", name: linName, range: [waw.start, hamza.end],
      trigger: { letters: trigger, description: linName.english },
      derivation: sawatLin === "qasr" ? "the wāw of sawʾāt is read without extra lengthening" : "the wāw of sawʾāt is lengthened to tawassuṭ, with badal tawassuṭ",
      citation: { text: "shatibiyyah", lines: [182] }, waqfDependent: false, confidence: "flagged",
      ...(sawatLin === "tawassut" ? { counts: 4 } : {}),
      wajh: { selected: sawatLin, options: ["qasr", "tawassut"] } });
    const badalName = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
    out.push({ rule: "madd-badal", name: badalName, range: [hamza.start, alif.end],
      trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: badalName.english },
      derivation: "the alif after hamzah in sawʾāt has badal lengths subject to the līn restriction",
      citation: { text: "shatibiyyah", lines: [171, 172, 182] }, waqfDependent: false, confidence: "flagged",
      counts: badalCounts, wajh: { selected: `${badalCounts} ḥarakāt`, options: sawatLin === "tawassut" ? ["4 ḥarakāt"] : ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] } });
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const next = verse.words[i + 1]!.letters[0];
    const meem = word.letters.at(-1);
    if (!meem || !next || meem.base !== MEEM || next.base !== MEEM || !isSakin(meem)) continue;
    if (word.letters.every((l) => l.vowel === null && l.tanwin === null && !l.shadda && !l.sukun)) continue;
    const meta = RULE_META["idgham-shafawi"];
    const trigger = chars.slice(meem.start, meem.end).join("");
    out.push({ rule: "idgham-shafawi", name: meta.name, range: [meem.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: "mīm sākinah followed by mīm across the word boundary → idghām with ghunnah",
      citation: { text: "shatibiyyah", lines: [276] }, waqfDependent: false, confidence: "flagged" });
  }
  // Explicit word-final madd alif before a written qaṭʿ hamzah in the next
  // word. Other spellings and the special personal pronoun are omitted.
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const madd = word.letters.at(-1);
    const prev = word.letters.at(-2);
    const hamza = verse.words[i + 1]!.letters[0];
    if (!madd || !prev || !hamza || madd.base !== ALEF || !isSakin(madd) || prev.vowel !== "fatha" ||
        !HAMZA_FAMILY.has(hamza.base) || (!hamza.vowel && !hamza.tanwin)) continue;
    const skeleton = word.letters.map((l) => String.fromCodePoint(l.base)).join("");
    if (/^(?:و|ف)?انا$/u.test(skeleton) || /^(?:و|ف)?أنا$/u.test(skeleton)) continue;
    const name = { arabic: "المد الجائز المنفصل", transliteration: "madd jāʾiz munfaṣil", english: "separated lengthening" };
    const trigger = chars.slice(madd.start, madd.end).join("");
    out.push({ rule: "madd-munfasil", name, range: [madd.start, hamza.end],
      trigger: { letters: trigger, description: name.english },
      derivation: "a word-final madd alif meets an initial qaṭʿ hamzah in the next word → six counts for al-Azraq",
      citation: { text: "shatibiyyah", lines: [168, 169, 170] }, waqfDependent: false, confidence: "flagged", counts: 6 });
  }
  for (const word of verse.words) {
    const bases = word.letters.filter((l) => l.base !== SMALL_WAW && l.base !== SMALL_YEH)
      .map((l) => String.fromCodePoint(l.base)).join("");
    if (bases !== "ءانذرتهم" || word.letters[0]?.vowel !== "fatha") continue;
    const alif = word.letters[1]!;
    const trigger = chars.slice(alif.start, alif.end).join("");
    out.push({ rule: "hamzatayn-kalima",
      name: { arabic: "الهمزتان من كلمة", transliteration: "hamzatān min kalimah", english: "two hamzahs in one word" },
      range: [alif.start, alif.end], trigger: { letters: trigger, description: "second hamzah of aʾandhartahum" },
      derivation: doubleHamzaFath === "ibdal" ? "the second open hamzah is replaced by alif before a fixed sākin; the alif is prolonged six counts" : "the second open hamzah is softened between hamzah and alif, without idkhāl",
      citation: { text: "shatibiyyah", lines: [183, 184] }, waqfDependent: false, confidence: "flagged",
      ...(doubleHamzaFath === "ibdal" ? { counts: 6 } : {}),
      wajh: { selected: doubleHamzaFath, options: ["ibdal", "tashil"] } });
  }
  // Explicit forms of the ʾ-m-n family in which its sākin first radical is
  // written wāw after ḍammah. Other ibdāl families are not inferred here.
  for (const word of verse.words) for (let i = 1; i + 2 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const waw = word.letters[i]!;
    const meem = word.letters[i + 1]!;
    const noon = word.letters[i + 2]!;
    if (![YEH, TEH, NOON, MEEM].includes(prev.base) || prev.vowel !== "damma" ||
        waw.base !== WAW || !isSakin(waw) || meem.base !== MEEM || meem.vowel !== "kasra" || noon.base !== NOON) continue;
    const trigger = chars.slice(waw.start, waw.end).join("");
    out.push({ rule: "ibdal-hamzah",
      name: { arabic: "إبدال الهمز المفرد", transliteration: "ibdāl al-hamz al-mufrad", english: "substitution of a single hamzah" },
      range: [waw.start, waw.end], trigger: { letters: trigger, description: "substitution of a single hamzah" },
      derivation: "in this ʾ-m-n form, the originally sākin first-radical hamzah is replaced by wāw after ḍammah",
      citation: { text: "shatibiyyah", lines: [214] }, waqfDependent: false, confidence: "flagged" });
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const following = verse.words[i + 1]!;
    const skeleton = (letters: typeof word.letters) => letters.map((l) => String.fromCodePoint(l.base)).join("");
    if (skeleton(word.letters) !== "اركب" || skeleton(following.letters) !== "معنا") continue;
    const ba = word.letters.at(-1)!;
    const meem = following.letters[0]!;
    const trigger = chars.slice(ba.start, ba.end).join("");
    out.push({ rule: "izhar-mutajanisayn",
      name: { arabic: "إظهار الباء عند الميم", transliteration: "iẓhār al-bāʾ ʿinda al-mīm", english: "clear bāʾ before mīm" },
      range: [ba.start, meem.end], trigger: { letters: trigger, description: "clear bāʾ before mīm" },
      derivation: "Warsh reads the bāʾ of irkab maʿanā clearly before mīm in connected recitation",
      citation: { text: "shatibiyyah", lines: [284] }, waqfDependent: true, confidence: "flagged" });
  }
  for (const word of verse.words) {
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(l.base)).join("");
    if (!skeleton.includes("قردة") && !skeleton.includes("ذراع")) continue;
    for (let i = 1; i < word.letters.length; i++) {
      const prev = word.letters[i - 1]!;
      const ra = word.letters[i]!;
      if (ra.base !== REH || (ra.vowel !== "fatha" && ra.vowel !== "damma") ||
          (prev.base !== QAF && prev.base !== THAL) || prev.vowel !== "kasra") continue;
      const meta = RULE_META["ra-tarqiq"];
      const trigger = chars.slice(ra.start, ra.end).join("");
      out.push({ rule: "ra-tarqiq", name: meta.name, range: [ra.start, ra.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: "the open or ḍammah-bearing rāʾ follows an original kasrah in the same word → light rāʾ for Warsh",
        citation: { text: "shatibiyyah", lines: [343] }, waqfDependent: false, confidence: "flagged" });
    }
  }
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const lam = word.letters[i]!;
    const next = word.letters[i + 1]!;
    if (lam.base !== LAM || lam.vowel !== "fatha" || ![SAD, TAH, ZAH].includes(prev.base) ||
        !(prev.vowel === "fatha" || prev.sukun) || next.base === ALEF_MAKSURA || next.base === YEH) continue;
    const trigger = chars.slice(lam.start, lam.end).join("");
    out.push({ rule: "lam-taghliz", name: LAM_TAGHLIZ_META.name, range: [lam.start, lam.end],
      trigger: { letters: trigger, description: LAM_TAGHLIZ_META.name.english },
      derivation: "open lām directly after ṣād, ṭāʾ or ẓāʾ that is open or explicitly sākin → heavy lām",
      citation: LAM_TAGHLIZ_META.citation, waqfDependent: false, confidence: "flagged" });
  }
  for (const word of verse.words) {
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF)
      .map((l) => String.fromCodePoint(l.base)).join("");
    if (!skeleton.endsWith("النار") && !skeleton.endsWith("الدار")) continue;
    const ra = word.letters.at(-1);
    const alif = word.letters.at(-2);
    if (!ra || !alif || ra.base !== REH || (ra.vowel !== "kasra" && ra.tanwin !== "kasr") ||
        (alif.base !== ALEF && alif.base !== DAGGER_ALIF)) continue;
    const trigger = chars.slice(alif.start, alif.end).join("");
    out.push({ rule: "taqlil", name: TAQLIL_RA_META.name, range: [alif.start, ra.end],
      trigger: { letters: trigger, description: TAQLIL_RA_META.name.english },
      derivation: "the alif before the original kasrah of final rāʾ in this word is read between fatḥ and imālah",
      citation: TAQLIL_RA_META.citation, waqfDependent: false, confidence: "flagged" });
  }
  for (const word of verse.words) for (let i = 0; i + 2 < word.letters.length; i++) {
    const alif = word.letters[i]!;
    const lam = word.letters[i + 1]!;
    const next = word.letters[i + 2]!;
    if (alif.base !== ALEF || lam.base !== LAM || !lam.vowel || next.base !== ALEF ||
        !word.letters.slice(0, i).every((l) => [WAW, FEH, BEH, KAF, LAM].includes(l.base))) continue;
    const skeleton = word.letters.slice(i).filter((l) => l.base !== DAGGER_ALIF)
      .map((l) => String.fromCodePoint(l.base)).join("");
    if (ARTICLE_NAQL_EXCEPTIONS.has(skeleton)) continue;
    const trigger = chars.slice(lam.start, lam.end).join("");
    out.push({ rule: "naql", name: NAQL_META.name, range: [lam.start, next.end],
      trigger: { letters: trigger, description: NAQL_META.name.english },
      derivation: "in this article shape, the hamzah's vowel transfers to the preceding lām and the hamzah is dropped",
      citation: NAQL_META.citation, waqfDependent: false, confidence: "flagged" });
  }
  const first = verse.words[0];
  const second = verse.words[1];
  if (first && second && opts.stopAt !== 0 && second.letters[0]?.base === WAW) {
    const firstBases = first.letters.map((l) => l.base);
    const nextBases = second.letters.map((l) => l.base);
    const yasin = firstBases.length === 2 && firstBases[0] === YEH && firstBases[1] === SEEN &&
      nextBases.slice(0, 4).join(",") === [WAW, ALEF, LAM, QAF].join(",") && nextBases[4] === REH;
    const qalam = firstBases.length === 1 && firstBases[0] === NOON &&
      nextBases.slice(0, 6).join(",") === [WAW, ALEF, LAM, QAF, LAM, MEEM].join(",");
    if (yasin || qalam) {
      const selected = qalam ? noonQalam : "idgham";
      const rule = selected === "idgham" ? "idgham-bighunnah" : "izhar-mutlaq";
      const meta = RULE_META[rule];
      const source = first.letters.at(-1)!;
      const next = second.letters[0]!;
      const trigger = chars.slice(source.start, source.end).join("");
      out.push({ rule, name: meta.name, range: [source.start, next.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: selected === "idgham" ? "the nūn of the opening letter name is merged into the following wāw" : "the nūn of the opening letter name is pronounced clearly before wāw",
        citation: { text: "shatibiyyah", lines: [281] }, waqfDependent: false, confidence: "flagged",
        ...(qalam ? { wajh: { selected, options: ["idgham", "izhar"] } } : {}) });
    }
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const following = verse.words[i + 1]!;
    const last = word.letters.at(-1);
    const beforeLast = word.letters.at(-2);
    // Tanwīn fatḥ may precede an orthographic alif seat or be written on it.
    const source = last?.tanwin ? last : last?.base === ALEF && beforeLast?.tanwin ? beforeLast : last;
    const next = following.letters[0];
    if (!source || !next || !(source.tanwin || (source.base === NOON && isSakin(source)))) continue;
    // Fawātiḥ (e.g. يسٓ and نٓ) have riwāyah-specific treatment.
    if (word.letters.every((l) => l.vowel === null && l.tanwin === null && !l.shadda && !l.sukun)) continue;
    let rule: RuleId;
    let line: number;
    if (THROAT_LETTERS.has(next.base) || HAMZA_FAMILY.has(next.base)) { rule = "izhar-halqi"; line = 289; }
    else if (YANMU.has(next.base)) { rule = "idgham-bighunnah"; line = 287; }
    else if (LAM_REH.has(next.base)) { rule = "idgham-bila-ghunnah"; line = 286; }
    else if (next.base === BEH) { rule = "iqlab"; line = 290; }
    else if (IKHFA_LETTERS.has(next.base)) { rule = "ikhfa-haqiqi"; line = 290; }
    else continue; // e.g. an alif requiring a separate waṣl/hamzah analysis
    const meta = RULE_META[rule];
    const trigger = chars.slice(source.start, source.end).join("");
    const nextChar = String.fromCodePoint(next.base);
    out.push({
      rule, name: meta.name, range: [source.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: meta.derivation.replace("{t}", trigger).replace("{n}", nextChar),
      citation: { text: "shatibiyyah", lines: [line] },
      waqfDependent: false, confidence: "flagged",
    });
  }
  // Explicit sukūn before yāʾ or wāw inside one word: iẓhār muṭlaq (288).
  for (const word of verse.words) for (let i = 0; i + 1 < word.letters.length; i++) {
    const noon = word.letters[i]!;
    const next = word.letters[i + 1]!;
    if (noon.base !== NOON || !noon.sukun || (next.base !== YEH && next.base !== WAW)) continue;
    const meta = RULE_META["izhar-mutlaq"];
    const trigger = chars.slice(noon.start, noon.end).join("");
    out.push({
      rule: "izhar-mutlaq", name: meta.name, range: [noon.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: meta.derivation.replace("{t}", trigger).replace("{n}", String.fromCodePoint(next.base)),
      citation: { text: "shatibiyyah", lines: [288] }, waqfDependent: false, confidence: "flagged",
    });
  }
  // Narrow case: alif madd before a written, vocalized hamzah in one word.
  // Other madd shapes and hamzah treatments remain open.
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const madd = word.letters[i]!;
    const hamza = word.letters[i + 1]!;
    if (prev.vowel !== "fatha" || madd.base !== ALEF || !isSakin(madd) ||
        !HAMZA_FAMILY.has(hamza.base) || (!hamza.vowel && !hamza.tanwin)) continue;
    const name = { arabic: "المد الواجب المتصل", transliteration: "madd wājib muttaṣil", english: "obligatory connected lengthening" };
    const trigger = chars.slice(madd.start, madd.end).join("");
    out.push({
      rule: "madd-muttasil", name, range: [madd.start, hamza.end],
      trigger: { letters: trigger, description: name.english },
      derivation: "a madd alif followed by a vocalized hamzah in the same word → connected madd, six counts for al-Azraq",
      citation: { text: "shatibiyyah", lines: [168, 170] },
      waqfDependent: false, confidence: "flagged", counts: 6,
    });
  }
  // A limited lexical subset of fixed-sukūn madd. Generic alif + shaddah is
  // unsafe here: a connective alif can have the same shape (فَاتَّقُوا).
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const alif = word.letters[i]!;
    const next = word.letters[i + 1]!;
    if (prev.vowel !== "fatha" || alif.base !== ALEF || !isSakin(alif) || !next.shadda) continue;
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(l.base)).join("");
    if (!["ضالين", "حاج", "دابة"].some((root) => skeleton.includes(root))) continue;
    const meta = RULE_META["madd-lazim-kalimi-muthaqqal"];
    const trigger = chars.slice(alif.start, alif.end).join("");
    out.push({ rule: "madd-lazim-kalimi-muthaqqal", name: meta.name, range: [alif.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: "a madd alif before a doubled consonant in the same word → fixed-sukūn madd, six counts",
      citation: { text: "shatibiyyah", lines: [176] }, waqfDependent: false, confidence: "flagged", counts: 6 });
  }
  // The clearly written ʾāmana family: fixed hamzah + madd alif followed
  // by vocalized mīm and nūn. General badal and its exceptions remain open.
  for (const word of verse.words) for (let i = 0; i + 3 < word.letters.length; i++) {
    const hamza = word.letters[i]!;
    const madd = word.letters[i + 1]!;
    const meem = word.letters[i + 2]!;
    const noon = word.letters[i + 3]!;
    const before = word.letters[i - 1];
    if (!HAMZA_FAMILY.has(hamza.base) || hamza.vowel !== "fatha" || madd.base !== ALEF || !isSakin(madd) ||
        meem.base !== MEEM || meem.vowel !== "fatha" || meem.shadda || noon.base !== NOON ||
        (before !== undefined && isSakin(before))) continue;
    const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
    const trigger = chars.slice(madd.start, madd.end).join("");
    out.push({ rule: "madd-badal", name, range: [hamza.start, madd.end],
      trigger: { letters: trigger, description: name.english },
      derivation: "a fixed hamzah precedes the madd alif in the ʾāmana family → badal with three transmitted lengths",
      citation: { text: "shatibiyyah", lines: [171, 172] }, waqfDependent: false, confidence: "flagged",
      counts: badalCounts, wajh: { selected: `${badalCounts} ḥarakāt`, options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] } });
  }
  // Explicitly sukūned wāw/yāʾ before hamzah in the same word. The exceptional
  // mawʾil, mawʾūdah and sawʾāt families are deliberately not annotated here.
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const lin = word.letters[i]!;
    const hamza = word.letters[i + 1]!;
    if (prev.vowel !== "fatha" || (lin.base !== YEH && lin.base !== WAW) || !lin.sukun ||
        !HAMZA_FAMILY.has(hamza.base)) continue;
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF && l.base !== SMALL_WAW && l.base !== SMALL_YEH)
      .map((l) => String.fromCodePoint(HAMZA_FAMILY.has(l.base) ? HAMZA : l.base)).join("");
    if (/موءل|الموءدة|سوءت/u.test(skeleton)) continue;
    const name = { arabic: "مد اللين المهموز", transliteration: "madd līn mahmūz", english: "līn lengthening before hamzah" };
    const trigger = chars.slice(lin.start, lin.end).join("");
    out.push({
      rule: "madd-lin", name, range: [lin.start, hamza.end],
      trigger: { letters: trigger, description: "līn before hamzah in the same word" },
      derivation: "līn wāw or yāʾ followed by hamzah in the same word has two transmitted lengths in continuation and at a stop",
      citation: { text: "shatibiyyah", lines: [179, 180] }, waqfDependent: false,
      confidence: "flagged", counts: linCounts,
      wajh: { selected: `${linCounts} ḥarakāt`, options: ["6 ḥarakāt", "4 ḥarakāt"] },
    });
  }
  // Conservatively handle explicit internal sukūn and clearly vocalized
  // istiʿlāʾ letters. Ambiguous idghām and orthographic silence are omitted.
  for (const word of verse.words) for (let i = 0; i < word.letters.length; i++) {
    const letter = word.letters[i]!;
    const next = word.letters[i + 1];
    const trigger = chars.slice(letter.start, letter.end).join("");
    if (ISTILA_LETTERS.has(letter.base) && (letter.vowel || letter.tanwin)) {
      const meta = RULE_META["tafkhim-istila"];
      out.push({ rule: "tafkhim-istila", name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: meta.derivation.replace("{t}", trigger), citation: { text: "shatibiyyah", lines: [1155] },
        waqfDependent: false, confidence: "flagged" });
    }
    if (!QALQALAH_LETTERS.has(letter.base)) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const bothFinal = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!next && (stopped || bothFinal) && letter.tanwin !== "fath") {
      const meta = RULE_META["qalqalah-kubra"];
      out.push({ rule: "qalqalah-kubra", name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: meta.derivation.replace("{t}", trigger), citation: { text: "shatibiyyah", lines: [1158] },
        waqfDependent: true, confidence: "flagged", ...(bothFinal ? { appliesIn: "waqf" as const } : {}) });
    } else if (next && letter.sukun) {
      // These pairs can assimilate, so do not claim qalqalah without the
      // relevant riwāyah-specific idghām analysis.
      if ((letter.base === QAF && next.base === KAF) || (letter.base === BEH && next.base === MEEM) ||
          (letter.base === DAL && (next.base === TEH || next.base === TAH)) ||
          (letter.base === TAH && next.base === TEH) || letter.base === next.base) continue;
      const meta = RULE_META["qalqalah-sughra"];
      out.push({ rule: "qalqalah-sughra", name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: meta.derivation.replace("{t}", trigger), citation: { text: "shatibiyyah", lines: [1158] },
        waqfDependent: false, confidence: "flagged" });
    }
  }
  out.sort((a, b) => a.range[0] - b.range[0]);
  return out;
}
