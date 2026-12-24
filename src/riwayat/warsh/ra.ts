import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, ISTILA_LETTERS, KHAH, LAM, REH, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isSakin, tokenize, type Letter, type TokenizedVerse } from "../../tokenizer.js";
import { TANWIN_IQLAB_FORMS } from "./tanwin-iqlab-lexicon.js";
import { hasExplicitArticle, tanwinSkeleton } from "../common/tanwin-key.js";
import { originalStopVowel } from "./stop-vowel.js";
import { openingWords } from "./fawatih.js";

/** Al-Azraq's open/ḍamm rāʾ after kasrah or sākin yāʾ. */
export function azraqRa(verse: TokenizedVerse, opts: AnnotateOptions, priorAnnotations: readonly Annotation[] = []): Annotation[] {
  const exceptionChoice = opts.riwayah?.raTanwinFath ?? "tafkhim";
  const hayranChoice = opts.riwayah?.raHayran ?? "tafkhim";
  const misrChoice = opts.riwayah?.raMisrStop ?? "tafkhim";
  const qitrChoice = opts.riwayah?.raQitrStop ?? "tarqiq";
  const firqChoice = opts.riwayah?.raFirq ?? "tarqiq";
  if (!["tafkhim", "tarqiq"].includes(exceptionChoice)) throw new RangeError("raTanwinFath must be tafkhim or tarqiq");
  if (!["tafkhim", "tarqiq"].includes(hayranChoice)) throw new RangeError("raHayran must be tafkhim or tarqiq");
  if (!["tafkhim", "tarqiq"].includes(misrChoice)) throw new RangeError("raMisrStop must be tafkhim or tarqiq");
  if (!["tafkhim", "tarqiq"].includes(qitrChoice)) throw new RangeError("raQitrStop must be tafkhim or tarqiq");
  if (!["tafkhim", "tarqiq"].includes(firqChoice)) throw new RangeError("raFirq must be tafkhim or tarqiq");
  const chars = [...verse.text];
  const result: Annotation[] = [];
  const openingIndexes = new Set(openingWords(verse, opts).map((word) => word.index));
  // In the six openings containing the name rāʾ, Warsh inclines that
  // letter-name's vowel; the accompanying rāʾ is therefore light.
  for (const word of verse.words.filter(w => openingIndexes.has(w.index))) {
    for (const ra of word.letters.filter(l => l.base === REH)) {
      if (!priorAnnotations.some(a => a.rule === "taqlil" && a.range[0] === ra.start && a.range[1] === ra.end)) continue;
      const meta = RULE_META["ra-tarqiq"];
      result.push({ rule: "ra-tarqiq", name: meta.name, range: [ra.start, ra.end],
        trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
        derivation: "the rāʾ of this opening letter-name is light with its inclined vowel",
        citation: { text: "shatibiyyah", lines: [741] }, waqfDependent: false, confidence: "certain" });
    }
  }
  const inferredFathSeats = new Set<number>();
  const confirmedFathSeats = new Set<number>();
  for (const word of verse.words) {
    const seat = word.letters.at(-1);
    const next = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
    if (seat?.base === ALEF && seat.vowel === "fatha" && next?.letters[0]?.base === BEH && !hasExplicitArticle(word) &&
        TANWIN_IQLAB_FORMS.has(`${tanwinSkeleton(word)}:fath`)) {
      inferredFathSeats.add(seat.start);
      const source = opts.alignedSourceWords?.[word.index];
      // The aligned Tanzil word independently writes the same word form and
      // its fatḥ tanwīn; the KFGQPC small-mīm hint is never consulted.
      if (source && tanwinSkeleton(source) === tanwinSkeleton(word) &&
          source.letters.slice(-2).some(l => l.tanwin === "fath")) confirmedFathSeats.add(seat.start);
    }
  }
  const fathOrDamm = (l: Letter, after: Letter | undefined) => l.vowel === "fatha" || l.vowel === "damma" ||
    l.tanwin === "fath" || l.tanwin === "damm" || (after && [ALEF, ALEF_MAKSURA].includes(after.base) && (after.tanwin === "fath" ||
      after.vowel === "fatha" && (inferredFathSeats.has(after.start) || priorAnnotations.some(a => a.rule === "iqlab" && a.range[0] === after.start))));
  for (const word of verse.words) {
    if (openingIndexes.has(word.index)) continue;
    const letters = word.letters;
    const skeleton = letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map((l) => String.fromCodePoint(l.base)).join("");
    for (const ra of letters) {
      if (ra.base !== REH) continue;
      const inclination = priorAnnotations.find((a) => (a.range[0] === ra.start && a.range[1] >= ra.end || a.range[0] === ra.end && letters[letters.indexOf(ra) + 1]?.base === ALEF) && (a.rule === "taqlil" || a.rule === "fath-ra"));
      if (!inclination) continue;
      const light = inclination.rule === "taqlil", rule = light ? "ra-tarqiq" : "ra-tafkhim", meta = RULE_META[rule];
      result.push({ rule, name: meta.name, range: [ra.start, ra.end],
        trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
        derivation: light ? "the rāʾ accompanying this inclined alif is light" : "the selected fatḥ reading keeps this rāʾ heavy",
        citation: { text: "shatibiyyah", lines: [314, 315] }, waqfDependent: inclination.waqfDependent,
        confidence: inclination.confidence, ...(inclination.wajh ? { wajh: inclination.wajh } : {}),
        ...(inclination.appliesIn ? { appliesIn: inclination.appliesIn } : {}) });
    }
    if (/بشرر$/u.test(skeleton)) {
      const shara = letters.findIndex((l, i) => l.base === REH && letters[i + 1]?.base === REH &&
        (letters[i + 1]?.vowel === "kasra" || letters[i + 1]?.tanwin === "kasr"));
      if (shara >= 0) {
        const ra = letters[shara]!, meta = RULE_META["ra-tarqiq"];
        result.push({ rule: "ra-tarqiq", name: meta.name, range: [ra.start, ra.end],
          trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
          derivation: "the first rāʾ of bi-shararin is read light for Warsh because of the following kasrah",
          citation: { text: "shatibiyyah", lines: [347] }, waqfDependent: false, confidence: "certain" });
      }
    }
    for (let i = 0; i < letters.length; i++) {
      const ra = letters[i]!;
      if (ra.base !== REH || (ra.vowel !== "kasra" && ra.tanwin !== "kasr")) continue;
      const final = i === letters.length - 1;
      const stopped = final && (opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop"));
      const rawm = opts.riwayah?.stopVowel === "rawm";
      if (stopped && !rawm) continue; // stop weight also depends on the preceding sound and selected waqf method
      const both = final && word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
      const meta = RULE_META["ra-tarqiq"];
      result.push({ rule: "ra-tarqiq", name: meta.name, range: [ra.start, ra.end],
        trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
        derivation: "a rāʾ bearing kasrah is light in connected recitation",
        citation: { text: "shatibiyyah", lines: [355] }, waqfDependent: final, confidence: "certain",
        ...(both && !rawm ? { appliesIn: "wasl" as const } : {}) });
    }
    for (let i = 1; i < letters.length; i++) {
      const ra = letters[i]!, prev = letters[i - 1]!, before = letters[i - 2], next = letters[i + 1];
      if (ra.base !== REH || !fathOrDamm(ra, next)) continue;
      const ya = prev.base === YEH && isSakin(prev);
      const kasra = prev.vowel === "kasra";
      const transferredKasra = !!before && before.base === ALEF && !!letters[i - 3] && letters[i - 3]!.base === LAM && letters[i - 3]!.vowel === "kasra" &&
        priorAnnotations.some(a => a.rule === "naql" && a.range[0] === letters[i - 3]!.start && a.range[1] >= before.end);
      const through = !!before && (before.vowel === "kasra" || transferredKasra) && isSakin(prev) && ![ALEF, YEH, WAW, DAGGER_ALIF].includes(prev.base);
      if (!ya && !kasra && !through) continue;
      // The initial article alif's printed vowel is a connecting vowel, not
      // a lexical kasrah governing the open or ḍamm rāʾ of al-raḥīm etc.
      if (through && i === 2 && before?.base === ALEF && prev.base === LAM) continue;
      // In li-l-raḥmān the kasrah belongs to the preposition li-; the article
      // lām has merged into the doubled rāʾ. Abū Shāmah on 352 counts the
      // preposition as a separate word, as in li-rasūl.
      if (through && prev.base === LAM && ra.shadda) continue;
      // A single attached preposition is a different word in pronunciation.
      if (kasra && [BEH, LAM].includes(prev.base) && !ra.shadda &&
          letters.slice(0, i - 1).every((l) => [WAW, FEH].includes(l.base))) continue;
      // The initial connecting hamzah of imraʾ is not an original kasrah.
      if (through && before && i === 2 && before.base === ALEF &&
          priorAnnotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === before.start)) continue;
      const emphaticAfter = !!next && (ISTILA_LETTERS.has(next.base) ||
        ([ALEF, DAGGER_ALIF].includes(next.base) && !!letters[i + 2] && ISTILA_LETTERS.has(letters[i + 2]!.base)));
      const emphaticBetween = through && ISTILA_LETTERS.has(prev.base) && prev.base !== KHAH;
      const foreign = /(?:بر(?:ا)?هيم|سر(?:ا)?ءيل|عمر(?:ا)?ن)/u.test(skeleton) || /^(?:و|ف)?(?:إ|ا)رم$/u.test(skeleton);
      const repeated = letters.slice(i + 1).some((l, j, rest) => l.base === REH && fathOrDamm(l, rest[j + 1]));
      const sixWords = through && (ra.tanwin === "fath" || (next?.base === ALEF && next.tanwin === "fath")) &&
        /(?:ذكر|ستر|أمر|امر|وزر|حجر|صهر)ا?$/u.test(skeleton);
      const hayran = /حيران/u.test(skeleton);
      const optional = !emphaticAfter && !emphaticBetween && !foreign && !repeated && (sixWords || hayran);
      const selected = emphaticAfter || emphaticBetween || foreign || repeated ? "tafkhim" : optional ?
        (hayran ? hayranChoice : exceptionChoice) : "tarqiq";
      const rule = selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim";
      const meta = RULE_META[rule];
      const reason = emphaticAfter ? "an istiʿlāʾ letter follows the rāʾ in the same word" :
        emphaticBetween ? "an istiʿlāʾ consonant separates the kasrah from the rāʾ" :
        foreign ? "this foreign name is an exception" : repeated ? "the later heavy rāʾ causes the earlier rāʾ to be heavy" :
        optional ? (hayran ? "ḥayrān has two transmitted rāʾ weights" : "this tanwīn-fatḥ word has two transmitted rāʾ weights") :
        ya ? "the open or ḍamm rāʾ follows a sākin yāʾ in the same word" :
        through ? "the rāʾ follows an original kasrah separated by a non-blocking sākin" : "the open or ḍamm rāʾ follows an original kasrah in the same word";
      const misr = /مصر$/u.test(skeleton) && i === letters.length - 1 && ra.tanwin !== "fath";
      const stopped = misr && (opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop"));
      const both = misr && word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
      const annotation: Annotation = { rule, name: meta.name, range: [ra.start, ra.end],
        trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
        derivation: reason, citation: { text: "shatibiyyah", lines: emphaticAfter ? [350, 351] :
          optional ? [hayran ? 347 : 346] : emphaticBetween ? [343, 344] : foreign || repeated ? [345] : [343] },
        waqfDependent: misr, confidence: inferredFathSeats.has(next?.start ?? -1) && !confirmedFathSeats.has(next?.start ?? -1) ? "flagged" : "certain",
        ...(optional ? { wajh: { selected, options: ["tafkhim", "tarqiq"] } } : {}) };
      if (!stopped) result.push({ ...annotation, ...(both ? { appliesIn: "wasl" as const } : {}) });
      if (stopped || both) {
        const stopRule = misrChoice === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim";
        result.push({ ...annotation, rule: stopRule, name: RULE_META[stopRule].name,
          derivation: "at a stop on Miṣr both rāʾ weights are transmitted, with tafkhīm preferred",
          citation: { text: "shatibiyyah", lines: [355, 356, 357] }, confidence: "certain",
          wajh: { selected: misrChoice, options: ["tafkhim", "tarqiq"] }, ...(both ? { appliesIn: "waqf" as const } : {}) });
      }
    }
  }
  // Common rāʾ rules missing from the al-Azraq-specific cases above.
  for (const word of verse.words) {
    if (openingIndexes.has(word.index)) continue;
    const letters = word.letters;
    if (letters.every((l) => !l.vowel && !l.tanwin && !l.shadda && !l.sukun)) continue; // letter names have their own pass
    for (let i = 0; i < letters.length; i++) {
      const ra = letters[i]!;
      if (ra.base !== REH || result.some((a) => a.range[0] === ra.start && a.range[1] === ra.end)) continue;
      const prev = letters[i - 1], next = letters[i + 1];
      const voiced = fathOrDamm(ra, next);
      const isSakinRa = !ra.vowel && !ra.tanwin && !ra.shadda && !!prev &&
        !(next?.base === ALEF_MAKSURA || next?.base === DAGGER_ALIF || (next?.base === YEH && letters[i + 2]?.base === DAGGER_ALIF));
      if (!voiced && !isSakinRa) continue;
      const movedKasra = isSakinRa && prev?.base === ALEF && letters[i - 2]?.base === LAM && letters[i - 2]?.vowel === "kasra" &&
        priorAnnotations.some(a => a.rule === "naql" && a.range[0] === letters[i - 2]!.start && a.range[1] >= prev.end);
      const kasra = isSakinRa && ((prev?.vowel === "kasra" && !(i === 1 && prev.base === ALEF)) || movedKasra);
      const blocker = kasra && !!next && ISTILA_LETTERS.has(next.base);
      const firq = blocker && next?.base === 0x0642 && (next.vowel === "kasra" || next.tanwin === "kasr");
      const selected = voiced ? "tafkhim" : firq ? firqChoice : kasra && !blocker ? "tarqiq" : "tafkhim";
      const rule = selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", meta = RULE_META[rule];
      result.push({ rule, name: meta.name, range: [ra.start, ra.end],
        trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
        derivation: firq ? "firq permits either rāʾ weight" : voiced ? "this open or ḍamm rāʾ has no applicable al-Azraq lightening cause" :
          kasra && !blocker ? "sākin rāʾ after an original kasrah is light" : "this sākin rāʾ is heavy under the shared rāʾ rules",
        citation: { text: "shatibiyyah", lines: firq ? [349, 350, 351] : kasra ? [349, 350] : [349, 352, 353] },
        waqfDependent: false, confidence: inferredFathSeats.has(next?.start ?? -1) && !confirmedFathSeats.has(next?.start ?? -1) ? "flagged" : "certain",
        ...(firq ? { wajh: { selected, options: ["tarqiq", "tafkhim"] } } : {}) });
    }
  }
  // Recompute the final rāʾ when a stop changes its vowel to sukūn. Rawm
  // keeps the connected weight; Miṣr's already-emitted special case is kept.
  for (const word of verse.words) {
    if (openingIndexes.has(word.index)) continue;
    if (word.letters.every((l) => !l.vowel && !l.tanwin && !l.shadda && !l.sukun)) continue;
    const ra = word.letters.at(-1);
    if (!ra || ra.base !== REH) continue;
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !both) continue;
    if (opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah)) continue;
    const same = (a: Annotation) => (a.rule === "ra-tarqiq" || a.rule === "ra-tafkhim") && a.range[0] === ra.start && a.range[1] === ra.end;
    if (result.some((a) => same(a) && a.wajh && a.citation.lines.includes(357))) continue;
    for (let j = result.length - 1; j >= 0; j--) if (same(result[j]!)) {
      if (stopped) result.splice(j, 1);
      else result[j] = { ...result[j]!, appliesIn: "wasl", waqfDependent: true };
    }
    const l = word.letters, prev = l.at(-2), before = l.at(-3);
    const between = prev && before?.vowel === "kasra" && isSakin(prev) && ![ALEF, WAW, YEH, DAGGER_ALIF].includes(prev.base);
    const qitr = /قطر$/u.test(l.map((x) => String.fromCodePoint(x.base)).join("")) && !!between;
    const misr = /مصر$/u.test(l.map((x) => String.fromCodePoint(x.base)).join("")) && !!between;
    // Al-Wāfī on 347 explicitly preserves the lightness of both rāʾs of
    // bi-shararin at a stop, even though the first bears fatḥah.
    const bishararin = /بشرر$/u.test(l.map((x) => String.fromCodePoint(x.base)).join("")) &&
      prev?.base === REH && (ra.vowel === "kasra" || ra.tanwin === "kasr");
    const inclined = prev && [ALEF, DAGGER_ALIF].includes(prev.base) && priorAnnotations.some((a) => a.rule === "taqlil" && a.range[0] <= prev.start && a.range[1] >= ra.end);
    const light = bishararin || !!prev && ((prev.base === YEH && isSakin(prev)) || prev.vowel === "kasra" ||
      (!!between && !ISTILA_LETTERS.has(prev.base)) || inclined);
    const selected = qitr ? qitrChoice : misr ? misrChoice : light ? "tarqiq" : "tafkhim";
    const rule = selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", meta = RULE_META[rule];
    result.push({ rule, name: meta.name, range: [ra.start, ra.end],
      trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
      derivation: qitr || misr ? `at a stop on ${qitr ? "qiṭr" : "Miṣr"}, either rāʾ weight is transmitted` : bishararin ? "the second rāʾ of bi-shararin remains light at a stop" :
        light ? "the final rāʾ becomes sākin at the stop and is light after the preceding sound" : `the final rāʾ becomes sākin at the stop and is heavy after the preceding sound${
          (ra.vowel === "kasra" || ra.tanwin === "kasr") && originalStopVowel(word, opts.riwayah?.stopHaKinayah) ? "; a stop with rawm keeps its kasrah and is light, as in connection (357)" : ""}`,
      citation: { text: "shatibiyyah", lines: bishararin ? [347, 355] : [355, 356, 357] }, waqfDependent: true, confidence: "certain",
      ...(qitr || misr ? { wajh: { selected, options: qitr ? ["tarqiq", "tafkhim"] : ["tafkhim", "tarqiq"] } } : {}),
      ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  stoppedAddedYaRa(verse, opts, priorAnnotations, result);
  // With an inclined alif the rāʾ has one weight, stated with the alif (315).
  const withAlif = (a: Annotation) => a.citation.lines.includes(315);
  return result.filter(a => withAlif(a) || !result.some(b => withAlif(b) && b.rule === a.rule &&
    b.range[0] === a.range[0] && b.range[1] === a.range[1] && b.appliesIn === a.appliesIn));
}

/** Rāʾ whose following yāʾ is dropped: an additional yāʾ omitted at the stop,
 * or the root yāʾ of fa-sri. Al-Nashr, rāʾ section 7 (vol. 2 pp. 110–111),
 * gives both weights there, and says yasr is judged like fa-sri, light first. */
function stoppedAddedYaRa(verse: TokenizedVerse, opts: AnnotateOptions, prior: readonly Annotation[], annotations: Annotation[]): void {
  const chars = [...verse.text];
  const sakin = (letter: Letter) => !!letter.sukun || (!letter.vowel && !letter.tanwin && !letter.shadda);
  const preferred = opts.riwayah?.raZaidahStop;
  if (preferred !== undefined && preferred !== "tafkhim" && preferred !== "tarqiq") throw new RangeError("raZaidahStop must be tafkhim or tarqiq");
  for (const word of verse.words) {
    const imperative = tanwinSkeleton(word) === "فاسر" && word.letters.at(-1)?.vowel === "kasra";
    // Al-jawār before hamzat al-waṣl (55:24, 81:16) is written without any yāʾ.
    // Al-Nashr II, p. 105 counts it with yasr and the same word in al-Shūrā.
    const jawar = tanwinSkeleton(word) === "الجوار" && word.letters.at(-1)?.vowel === "kasra";
    const end = imperative || jawar ? word.letters.length : word.letters.length - 1;
    const ya = word.letters[end], ra = word.letters[end - 1], before = word.letters[end - 2], earlier = word.letters[end - 3];
    if (ra?.base !== REH || !before || !imperative && !jawar && (ya?.base !== SMALL_YEH ||
        !prior.some(a => a.rule === "ya-zaidah" && a.range[0] === ya.start && a.wajh?.selected === "hadhf"))) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    if (!stopped) continue;
    // A preceding original kasrah or sākin yāʾ independently keeps rāʾ
    // light; the optional weight concerns words such as nudhur and yasr.
    const intrinsicallyLight = before.vowel === "kasra" || (before.base === YEH && sakin(before)) ||
      (sakin(before) && !ISTILA_LETTERS.has(before.base) && earlier?.vowel === "kasra");
    if (intrinsicallyLight) continue;
    for (let i = annotations.length - 1; i >= 0; i--) {
      const a = annotations[i]!;
      if ((a.rule !== "ra-tarqiq" && a.rule !== "ra-tafkhim") || a.range[0] !== ra.start || a.range[1] !== ra.end) continue;
      annotations.splice(i, 1);
    }
    const rawm = opts.riwayah?.stopVowel === "rawm";
    if (rawm && preferred === "tafkhim") throw new RangeError("raZaidahStop tafkhim is unavailable with rawm. Use tarqiq or stopVowel sukun");
    const selected = rawm ? "tarqiq" : preferred ?? (imperative || tanwinSkeleton(word) === "يسر" ? "tarqiq" : "tafkhim");
    const rule = selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", meta = RULE_META[rule];
    annotations.push({ rule, name: meta.name, range: [ra.start, ra.end],
      trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
      derivation: rawm ? "rawm retains the connected kasrah and its light rāʾ" :
        imperative ? "the root yāʾ of fa-sri is dropped, so at the stop both rāʾ weights are possible; al-Nashr, volume 2, pages 110–111, judges yasr alike and calls the light rāʾ preferable" :
        "with the additional yāʾ omitted, both rāʾ weights are transmitted; al-Nashr, volume 2, pages 109–111, prefers light for yasr and generally favours the heavy stop",
      citation: { text: "shatibiyyah", lines: [355, 356, 357, 358] }, waqfDependent: true, confidence: "certain",
      wajh: { selected, options: rawm ? ["tarqiq"] : ["tarqiq", "tafkhim"] }, transmittedReadings: [
        { reading: "tafkhim", source: { work: "shatibiyyah", lines: [355, 358] }, conditions: "at a stop with sukūn, judging the rāʾ by the sound before it" },
        { reading: "tarqiq", source: { work: "al-Nashr", location: "II, pp. 110–111" }, conditions: imperative || tanwinSkeleton(word) === "يسر" ?
          "at a stop with sukūn, as a sign of the dropped yāʾ; preferred there for this word" :
          "at a stop with sukūn, as a sign of the dropped yāʾ; stated there for fa-sri and yasr, whose yāʾ is dropped in the same way" }] });
  }
}
