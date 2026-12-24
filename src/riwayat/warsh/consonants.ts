import type { Annotation } from "../../annotation.js";
import { BEH, DAD, DAL, FEH, JEEM, KAF, LAM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, THEH, ZAH, ZAIN } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

const FEMININE_VERBS = new Set(["انبتت", "نضجت", "حصرت", "حرمت", "حملت", "اقلت", "مضت", "رحبت", "انزلت", "بعدت", "جاات", "خلت", "خبت", "كانت", "وجبت", "هدمت", "كذبت", "نزلت", "ودت", "قالت", "همت", "اثقلت", "اجيبت", "فامنت", "فاامنت", "وكفرت", "امنت", "كفرت"]);
const JUSSIVE_BA_FA = new Set(["يغلب|فسوف", "تعجب|فعجب", "اذهب|فمن", "فاذهب|فان", "يتب|فاولاك"]);

/** Selected particle and feminine-tāʾ rules from Shāṭibiyyah 259–276. */
export function riwayahConsonants(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  const nakhluqkum = opts.riwayah?.nakhluqkum ?? "complete";
  if (nakhluqkum !== "complete" && nakhluqkum !== "partial") throw new RangeError("nakhluqkum must be complete or partial");
  const after = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }) : undefined;
  for (const word of verse.words) {
    const skeleton = tanwinSkeleton(word);
    for (let i = 0; i + 1 < word.letters.length; i++) {
      const source = word.letters[i]!, ta = word.letters[i + 1]!;
      if (skeleton === "نخلقكم" && source.base === QAF && isSakin(source) && ta.base === KAF) {
        const name = { arabic: "إدغام القاف في الكاف", transliteration: "idghām al-qāf fī al-kāf", english: "merging qāf into kāf" };
        out.push({ rule: "idgham-riwayah", idghamFamily: "mutaqaribayn", name, range: [source.start, ta.end],
          trigger: { letters: chars.slice(source.start, ta.end).join(""), description: name.english },
          derivation: nakhluqkum === "complete" ? "qāf merges completely into kāf; this is the prevalent reading" : "qāf merges into kāf while its istiʿlāʾ quality remains",
          citation: { text: "shatibiyyah", lines: [139, 140] }, waqfDependent: false, confidence: "certain",
          wajh: { selected: nakhluqkum, options: ["complete", "partial"] } });
      }
      if (!isSakin(source) || ta.base !== TEH) continue;
      if (source.base === TAH) {
        const name = { arabic: "إدغام الطاء في التاء", transliteration: "idghām al-ṭāʾ fī al-tāʾ", english: "partial merging of ṭāʾ into tāʾ" };
        out.push({ rule: "idgham-riwayah", idghamFamily: "mutajanisayn", name, range: [source.start, ta.end],
          trigger: { letters: chars.slice(source.start, ta.end).join(""), description: name.english },
          derivation: "sākin ṭāʾ merges into following tāʾ while its iṭbāq remains audible",
          citation: { text: "shatibiyyah", lines: [274, 275] }, waqfDependent: false, confidence: "certain" });
      } else if (source.base === DAL) {
        const name = { arabic: "إدغام المتجانسين", transliteration: "idghām mutajānisayn", english: "merging homorganic consonants" };
        out.push({ rule: "idgham-riwayah", idghamFamily: "mutajanisayn", name, range: [source.start, ta.end],
          trigger: { letters: chars.slice(source.start, ta.end).join(""), description: name.english },
          derivation: "a sākin dāl merges into a following tāʾ in the same word",
          citation: { text: "shatibiyyah", lines: [274, 275] }, waqfDependent: false, confidence: "certain" });
      } else if (source.base === THAL && /(?:اتخذت|تخذت|اخذت)/u.test(skeleton)) {
        const name = { arabic: "إدغام الذال في التاء", transliteration: "idghām al-dhāl fī al-tāʾ", english: "merging dhāl into tāʾ" };
        out.push({ rule: "idgham-riwayah", name, range: [source.start, ta.end],
          trigger: { letters: chars.slice(source.start, ta.end).join(""), description: name.english },
          derivation: "Nāfiʿ merges the sākin dhāl into tāʾ in the specified akhadhtu and ittakhadhtum families",
          citation: { text: "shatibiyyah", lines: [283] }, waqfDependent: false, confidence: "certain" });
      } else if (source.base === THAL && /^(?:و|ف)?(?:عذت|نبذتها)$/u.test(skeleton)) {
        const name = { arabic: "إظهار الذال عند التاء", transliteration: "iẓhār al-dhāl ʿind al-tāʾ", english: "clear dhāl before tāʾ" };
        out.push({ rule: "izhar-riwayah", name, range: [source.start, ta.end],
          trigger: { letters: chars.slice(source.start, ta.end).join(""), description: name.english },
          derivation: "Warsh pronounces the sākin dhāl clearly before tāʾ in ʿudhtu and nabadhtuhā",
          citation: { text: "shatibiyyah", lines: [279] }, waqfDependent: false, confidence: "certain" });
      } else if (source.base === THEH && /^(?:و|ف)?لبثت/u.test(skeleton)) {
        const name = { arabic: "إظهار الثاء عند التاء", transliteration: "iẓhār al-thāʾ ʿind al-tāʾ", english: "clear thāʾ before tāʾ" };
        out.push({ rule: "izhar-riwayah", name, range: [source.start, ta.end],
          trigger: { letters: chars.slice(source.start, ta.end).join(""), description: name.english },
          derivation: "Nāfiʿ pronounces the sākin thāʾ clearly before tāʾ in the labithtu family",
          citation: { text: "shatibiyyah", lines: [282] }, waqfDependent: false, confidence: "certain" });
      } else if (source.base === THEH && /^(?:و|ف)?اورثتموها$/u.test(skeleton)) {
        const name = { arabic: "إظهار الثاء عند التاء", transliteration: "iẓhār al-thāʾ ʿind al-tāʾ", english: "clear thāʾ before tāʾ" };
        out.push({ rule: "izhar-riwayah", name, range: [source.start, ta.end],
          trigger: { letters: chars.slice(source.start, ta.end).join(""), description: name.english },
          derivation: "Warsh pronounces the sākin thāʾ clearly before tāʾ in ūrithtumūhā",
          citation: { text: "shatibiyyah", lines: [279, 280] }, waqfDependent: false, confidence: "certain" });
      }
    }
  }
  for (let i = 0; i < verse.words.length; i++) {
    const word = verse.words[i]!, source = word.letters.at(-1);
    const final = i === verse.words.length - 1;
    if (!source || !isSakin(source) || opts.stopAt === i || (final && opts.mode === "stop")) continue;
    const following = verse.words[i + 1] ?? (final ? after?.words[0] : undefined);
    const next = following?.letters[0];
    if (!next) continue;
    const stem = tanwinSkeleton(word);
    const idh = /^(?:و|ف)?اذ$/u.test(stem) && source.base === THAL;
    const qad = /^(?:و|ف)?ل?قد$/u.test(stem) && source.base === DAL;
    const halbal = /^(?:و|ف)?(?:هل|بل)$/u.test(stem) && source.base === LAM;
    const qul = /^(?:و|ف)?قل$/u.test(stem) && source.base === LAM;
    const feminine = source.base === TEH && (FEMININE_VERBS.has(stem) || FEMININE_VERBS.has(stem.slice(1)) && /^[وفل]/u.test(stem));
    const nextStem = tanwinSkeleton(following);
    let merge: boolean | null = null, lines: number[] = [], reason = "";
    if (/^(?:و|ف)?يرد$/u.test(stem) && source.base === DAL && nextStem.startsWith("ثواب")) { merge = false; lines = [282]; reason = "Nāfiʿ pronounces the dāl of yurid clearly before the thāʾ of thawāb"; }
    else if (stem === "يلهث" && source.base === THEH && nextStem === "ذلك") { merge = false; lines = [284]; reason = "Warsh pronounces the thāʾ of yalhath clearly before the dhāl of dhālika"; }
    else if (/^(?:و|ف)?يعذب$/u.test(stem) && source.base === BEH && nextStem === "من") { merge = false; lines = [285]; reason = "Warsh pronounces the sākin bāʾ of yuʿadhdhib clearly before the mīm of man"; }
    else if (source.base === BEH && JUSSIVE_BA_FA.has(`${stem}|${nextStem}`) && next.base === FEH) { merge = false; lines = [277]; reason = "Nāfiʿ pronounces the jussive bāʾ clearly before fāʾ in this specified verb"; }
    else if (source.base === LAM && /^(?:و|ف)?يفعل$/u.test(stem) && nextStem === "ذلك") { merge = false; lines = [278]; reason = "Nāfiʿ pronounces the jussive lām of yafʿal clearly before dhālika"; }
    else if (source.base === FEH && /^(?:و|ف)?نخسف$/u.test(stem) && nextStem.startsWith("بهم")) { merge = false; lines = [278]; reason = "Nāfiʿ pronounces the fāʾ of nakhsif clearly before bihim"; }
    else if (idh && [THAL, ZAH].includes(next.base)) { merge = true; lines = [274]; reason = "the dhāl of idh merges into following dhāl or ẓāʾ"; }
    else if (idh && [TEH, ZAIN, SAD, DAL, SEEN, JEEM].includes(next.base)) { merge = false; lines = [259, 260]; reason = "Nāfiʿ pronounces the dhāl of idh clearly before this consonant"; }
    else if (qad && [TEH, DAL].includes(next.base)) { merge = true; lines = [274]; reason = "the dāl of qad merges into following tāʾ or dāl"; }
    else if (qad && [DAD, ZAH].includes(next.base)) { merge = true; lines = [262, 263]; reason = "Warsh merges the dāl of qad into following ḍād or ẓāʾ"; }
    else if (qad && [SEEN, THAL, ZAIN, JEEM, SAD, SHEEN].includes(next.base)) { merge = false; lines = [262, 263]; reason = "Warsh pronounces the dāl of qad clearly before this consonant"; }
    else if (feminine && next.base === ZAH) { merge = true; lines = [266, 267]; reason = "Warsh merges this feminine tāʾ into following ẓāʾ"; }
    else if (feminine && [SEEN, THEH, SAD, ZAIN, JEEM].includes(next.base)) { merge = false; lines = [266, 267]; reason = "Warsh pronounces this feminine tāʾ clearly before this consonant"; }
    else if (feminine && [TEH, DAL, TAH].includes(next.base)) { merge = true; lines = [274, 275]; reason = "the feminine tāʾ merges into following tāʾ, dāl or ṭāʾ"; }
    else if (halbal && [TEH, THEH, ZAH, ZAIN, SEEN, NOON, TAH, DAD].includes(next.base)) { merge = false; lines = [270, 271]; reason = "Nāfiʿ pronounces the lām of hal or bal clearly before this consonant"; }
    else if ((halbal || qul) && [REH, LAM].includes(next.base)) { merge = true; lines = [274, 275]; reason = "the lām of qul, bal or hal merges into following rāʾ or lām"; }
    if (merge === null) continue;
    const rule = merge ? "idgham-riwayah" : "izhar-riwayah";
    const family = merge && source.base === next.base ? "mithlayn" : merge &&
      [TEH, DAL, TAH].includes(source.base) && [TEH, DAL, TAH].includes(next.base) ? "mutajanisayn" :
      merge && source.base === LAM && next.base === REH ? "mutaqaribayn" : undefined;
    const name = merge ? { arabic: "الإدغام", transliteration: "idghām", english: "consonant merging" } :
      { arabic: "الإظهار", transliteration: "iẓhār", english: "clear consonant" };
    out.push({ rule, name, range: [source.start, final ? source.end : next.end],
      trigger: { letters: chars.slice(source.start, source.end).join(""), description: name.english },
      derivation: reason, citation: { text: "shatibiyyah", lines }, waqfDependent: true, confidence: "certain",
      ...(family ? { idghamFamily: family } : {}),
      ...(final && opts.mode === "both" ? { appliesIn: "wasl" as const } : {}) });
  }
  return out;
}
