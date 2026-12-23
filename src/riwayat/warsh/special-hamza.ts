import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, HAMZA, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, QAF, SEEN, SMALL_WAW, SMALL_YEH, TEH, TEH_MARBUTA, THAL, WAW, YEH, ZAIN } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { NAQL_META } from "./naql.js";
import { RECITATION_RULE_META } from "../../rules/meta.js";

export function specialHamza(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  const taamanna = opts.riwayah?.taamanna ?? "ishmam";
  if (taamanna !== "ishmam" && taamanna !== "ikhtilas") throw new RangeError("taamanna must be ishmam or ikhtilas");
  for (const word of verse.words) {
    const l = word.letters;
    const skeleton = l.filter((x) => ![SMALL_WAW, SMALL_YEH].includes(x.base)).map((x) => String.fromCodePoint(x.base)).join("");
    const initial = l[0], secondLetter = l[1], thirdLetter = l[2];
    // Wāfī 460–461: Nāfiʿ omits the medial hamzah of both al-ṣābīn
    // and al-ṣābūn. Anchor the event on bāʾ: no hamzah is written here.
    if (/^(?:و|ف)?الص(?:ا)?ب(?:ي|و)ن$/u.test(tanwinSkeleton(word))) {
      const i = l.findIndex((letter, j) => letter.base === BEH &&
        ((letter.vowel === "kasra" && [YEH, ALEF_MAKSURA].includes(l[j + 1]?.base ?? -1)) ||
         (letter.vowel === "damma" && l[j + 1]?.base === WAW)) && l[j + 2]?.base === NOON);
      const ba = l[i], original = opts.alignedSourceWords?.[word.index]?.letters;
      const confirmed = !!ba && !!original && original.some((letter, j) => letter.base === BEH && letter.vowel === "kasra" &&
        HAMZA_FAMILY.has(original[j + 1]?.base ?? -1) && original[j + 1]?.vowel === ba.vowel &&
        (ba.vowel === "damma" ? original[j + 2]?.base === WAW : [YEH, ALEF_MAKSURA].includes(original[j + 2]?.base ?? -1)));
      if (ba && (!original || confirmed)) {
        const meta = RECITATION_RULE_META["hadhf-hamzah"];
        out.push({ rule: "hadhf-hamzah", name: meta.name, range: [ba.start, ba.end],
          trigger: { letters: chars.slice(ba.start, ba.end).join(""), description: "bāʾ before the deleted hamzah" },
          derivation: `Nāfiʿ omits the original medial hamzah of al-ṣāb${ba.vowel === "damma" ? "ūn; its ḍammah replaces the bāʾ's kasrah" : "īn"}`,
          citation: meta.citation, waqfDependent: false, confidence: confirmed ? "certain" : "flagged" });
      }
    }
    // Nāfiʿ's al-ṣābūn is a lexical naql even though bāʾ was originally
    // moving: Gháyth on al-Māʾidah states that its kasrah is replaced by
    // the ḍammah of the omitted hamzah (Shāṭibiyyah 460).
    if (/^(?:و|ف)?الص(?:ا)?بون$/u.test(tanwinSkeleton(word))) {
      const i = l.findIndex((letter, j) => letter.base === BEH && letter.vowel === "damma" &&
        l[j + 1]?.base === WAW && l[j + 2]?.base === NOON);
      const ba = l[i], source = opts.alignedSourceWords?.[word.index]?.letters ?? [];
      const confirmed = source.some((letter, j) => letter.base === BEH && letter.vowel === "kasra" &&
        HAMZA_FAMILY.has(source[j + 1]?.base ?? -1) && source[j + 1]?.vowel === "damma" && source[j + 2]?.base === WAW);
      if (ba) out.push({ rule: "naql", name: NAQL_META.name, range: [ba.start, ba.end],
        trigger: { letters: chars.slice(ba.start, ba.end).join(""), description: NAQL_META.name.english },
        derivation: "in al-ṣābūn, the original kasrah of bāʾ gives way to the ḍammah of the deleted hamzah (Ghayth al-Nafʿ on al-Māʾidah)",
        citation: { text: "shatibiyyah", lines: [460] }, waqfDependent: false, confidence: confirmed ? "certain" : "flagged" });
    }
    if (skeleton === "ليسءوا" && thirdLetter?.base === SEEN && thirdLetter.vowel === "damma" &&
        l[3]?.base === HAMZA && l[3].vowel === "damma" && l[4]?.base === WAW && l[5]?.base === ALEF) {
      const meta = { arabic: "المد المتصل", transliteration: "madd muttaṣil", english: "connected lengthening" };
      out.push({rule:"madd-muttasil",name:meta,range:[thirdLetter.start,thirdLetter.end],
        trigger:{letters:chars.slice(thirdLetter.start,thirdLetter.end).join(""),description:meta.english},
        derivation:"the long wāw of li-yasūʾū is not separately written in this spelling; it precedes hamzah and takes six counts",
        citation:{text:"shatibiyyah",lines:[168,169,816,817]},waqfDependent:false,confidence:"certain",counts:6});
    }
    if (["لاهب", "لأهب"].includes(skeleton) && initial?.base === LAM && initial.vowel === "kasra" &&
        secondLetter && [ALEF,ALEF_HAMZA_ABOVE].includes(secondLetter.base) && secondLetter.vowel === "fatha" && thirdLetter?.base === HEH && l[3]?.base === BEH) {
      const name = { arabic: "إبدال همز لأهب", transliteration: "ibdāl hamz li-ahaba", english: "substitution in li-ahaba" };
      out.push({ rule: "ibdal-hamzah", name, range: [secondLetter.start,secondLetter.end],
        trigger: { letters: chars.slice(secondLetter.start,secondLetter.end).join(""), description: name.english },
        derivation: "Warsh reads the moving hamzah of li-ahaba as a moving yāʾ in this transmitted word",
        citation: { text: "shatibiyyah", lines: [862] }, waqfDependent: false, confidence: "certain" });
    }
    if (/^ء(?:الد|امنتم)$/u.test(skeleton) && initial?.base === HAMZA && initial.vowel === "fatha" &&
        secondLetter?.base === ALEF && thirdLetter?.vowel === "kasra") {
      const selected = opts.riwayah?.doubleHamzaFath ?? "ibdal";
      const name = { arabic: "الهمزتان في كلمة", transliteration: "hamzatān fī kalimah", english: "two hamzahs in one word" };
      out.push({ rule: "hamzatayn-kalima", name, range: [secondLetter.start, secondLetter.end],
        trigger: { letters: chars.slice(secondLetter.start, secondLetter.end).join(""), description: name.english },
        derivation: "the second open hamzah before a moving consonant permits substitution with a two-count alif or tashīl",
        citation: { text: "shatibiyyah", lines: [183, 184] }, waqfDependent: false, confidence: "certain",
        ...(selected === "ibdal" ? { counts: 2 } : {}), wajh: { selected, options: ["ibdal", "tashil"] } });
    }
    const next = verse.words[word.index + 1];
    const idha = initial && (initial.base === ALEF_HAMZA_ABOVE || (initial.base === ALEF && !!next && tanwinSkeleton(next) === "متنا")) && initial.vowel === "fatha" &&
      secondLetter?.base === THAL && secondLetter.vowel === "fatha" && thirdLetter?.base === ALEF && l.length === 3;
    const ma = next?.letters.map((x) => String.fromCodePoint(x.base)).join("") === "مع";
    const ilah = initial && [ALEF, ALEF_HAMZA_ABOVE].includes(initial.base) && initial.vowel === "fatha" &&
      secondLetter?.base === LAM && secondLetter.vowel === "fatha" && thirdLetter?.base === DAGGER_ALIF &&
      l[3]?.base === HEH && l[3].tanwin === "damm" && l.length === 4 && ma;
    const ushHidu = initial?.base === ALEF && initial.vowel === "fatha" && tanwinSkeleton(word) === "اشهدوا" &&
      next && tanwinSkeleton(next) === "خلقهم";
    if (ushHidu) {
      const name = { arabic: "تسهيل همز أأشهدوا", transliteration: "tashīl hamz a-ushhidū", english: "softening the second hamzah of a-ushhidū" };
      out.push({ rule: "hamzatayn-kalima", name, range: [initial.start, initial.end],
        trigger: { letters: chars.slice(initial.start, initial.end).join(""), description: name.english },
        derivation: "Nāfiʿ reads an added ḍamm hamzah after the interrogative hamzah; Warsh softens it towards wāw without idkhāl",
        citation: { text: "shatibiyyah", lines: [183, 184, 195, 1022] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: "tashil", options: ["tashil"] } });
    }
    const previous = verse.words[word.index - 1];
    const context = previous && next ? `${tanwinSkeleton(previous)}|${tanwinSkeleton(word)}|${tanwinSkeleton(next)}` : "";
    const inna = initial?.base === ALEF_HAMZA_ABOVE && initial.vowel === "fatha" && secondLetter?.base === NOON && secondLetter.shadda &&
      ["قالوا|انك|لانت", "يقول|انك|لمن", "يقولون|انا|لمردودون"].includes(context);
    const unzila = initial?.base === ALEF && initial.vowel === "fatha" && secondLetter?.base === NOON &&
      thirdLetter?.base === ZAIN && thirdLetter.vowel === "kasra" && l[3]?.base === LAM && l[3].vowel === "fatha" &&
      l.length === 4 && next && tanwinSkeleton(next) === "عليه";
    const ulqiya = initial?.base === ALEF && initial.vowel === "fatha" && secondLetter?.base === LAM &&
      thirdLetter?.base === QAF && thirdLetter.vowel === "kasra" && l[3]?.base === YEH && l[3].vowel === "fatha" &&
      l.length === 4 && next && tanwinSkeleton(next) === "الذكر";
    const firstQat = initial?.base === ALEF_HAMZA_ABOVE || initial?.base === ALEF &&
      opts.alignedSourceWords?.[word.index]?.letters[0]?.base === ALEF_HAMZA_ABOVE;
    const original = opts.alignedSourceWords?.[word.index]?.letters.filter(x => ![SMALL_WAW, SMALL_YEH].includes(x.base));
    const target = l.filter(x => ![SMALL_WAW, SMALL_YEH].includes(x.base));
    const confirmedCollapsedPair = (vowel: "kasra" | "damma") => !!original && original.length === target.length + 1 &&
      !!original[0] && HAMZA_FAMILY.has(original[0].base) && original[0].vowel === "fatha" &&
      !!original[1] && HAMZA_FAMILY.has(original[1].base) && original[1].vowel === vowel &&
      target.slice(1).every((letter,i) => letter.base === original[i+2]?.base);
    if (firstQat && initial?.vowel === "fatha" && secondLetter &&
        HAMZA_FAMILY.has(secondLetter.base) && (secondLetter.vowel === "kasra" || secondLetter.vowel === "damma") &&
        !(thirdLetter?.base === MEEM && thirdLetter.shadda && l[3]?.base === TEH_MARBUTA)) {
      const name = { arabic: "تسهيل الهمزة الثانية", transliteration: "tashīl al-hamzah al-thāniyah", english: "softening the second hamzah" };
      out.push({ rule: "hamzatayn-kalima", name, range: [secondLetter.start, secondLetter.end],
        trigger: { letters: chars.slice(secondLetter.start, secondLetter.end).join(""), description: name.english },
        derivation: "the second, kasrah- or ḍammah-bearing hamzah in one word is softened without idkhāl",
        citation: { text: "shatibiyyah", lines: [183, 184, 195] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: "tashil", options: ["tashil"] } });
    }
    if (initial && (idha || ilah || inna || unzila || ulqiya)) {
      const name = { arabic: "تسهيل الهمزة الثانية", transliteration: "tashīl al-hamzah al-thāniyah", english: "softening the second hamzah" };
      out.push({ rule: "hamzatayn-kalima", name, range: [initial.start, initial.end],
        trigger: { letters: chars.slice(initial.start, initial.end).join(""), description: name.english },
        derivation: unzila || ulqiya ? `in interrogative ${ulqiya ? "a-ulqiya" : "a-unzila"} the second hamzah is softened towards wāw without an inserted alif` :
          `in interrogative ${idha ? "a-idhā" : ilah ? "a-ilāhun maʿa" : "a-inna"}, the second hamzah is softened towards yāʾ without an inserted alif`,
        citation: { text: "shatibiyyah", lines: unzila || ulqiya ? [183, 184, 195, 200, 201] : [183, 184, 195] }, waqfDependent: false,
        confidence: ulqiya || confirmedCollapsedPair(unzila ? "damma" : "kasra") ? "certain" : "flagged",
        wajh: { selected: "tashil", options: ["tashil"] } });
    }
    const anabbi = initial?.base === ALEF && initial.vowel === "fatha" && secondLetter?.base === WAW && secondLetter.sukun &&
      thirdLetter?.base === NOON && thirdLetter.vowel === "fatha" && l[3]?.base === BEH && l[3].shadda &&
      !!previous && tanwinSkeleton(previous) === "قل";
    if (anabbi && secondLetter) {
      const confirmed = !!original && original.length === target.length && !!original[0] && HAMZA_FAMILY.has(original[0].base) &&
        original[0].vowel === "fatha" && !!original[1] && HAMZA_FAMILY.has(original[1].base) && original[1].vowel === "damma" &&
        target.slice(2).every((letter,i) => letter.base === original[i+2]?.base ||
          HAMZA_FAMILY.has(letter.base) && !!original[i+2] && HAMZA_FAMILY.has(original[i+2]!.base));
      const name = { arabic: "همز أؤنبئكم", transliteration: "hamz a-unabbiʾukum", english: "hamzahs of a-unabbiʾukum" };
      out.push({ rule: "hamzatayn-kalima", name, range: [secondLetter.start, secondLetter.end],
        trigger: { letters: chars.slice(secondLetter.start, secondLetter.end).join(""), description: name.english },
        derivation: "the second, ḍammah-bearing interrogative hamzah is softened towards wāw without an inserted alif",
        citation: { text: "shatibiyyah", lines: [183, 184, 195, 200, 201, 226] }, waqfDependent: false, confidence: confirmed ? "certain" : "flagged",
        wajh: { selected: "tashil", options: ["tashil"] } });
    }
    for (let i = 0; i + 3 < l.length; i++) {
      const first = l[i]!, second = l[i + 1]!, meem = l[i + 2]!, ta = l[i + 3]!;
      if (first.base !== ALEF_HAMZA_ABOVE || first.vowel !== "fatha" ||
          !(HAMZA_FAMILY.has(second.base) && second.vowel === "kasra" || second.base === YEH && !second.vowel) ||
          meem.base !== MEEM || !meem.shadda || ta.base !== TEH_MARBUTA || i + 4 !== l.length) continue;
      const name = { arabic: "همز أئمة", transliteration: "hamz aʾimmah", english: "hamzah of aʾimmah" };
      out.push({ rule: "hamzatayn-kalima", name, range: [second.start, second.end],
        trigger: { letters: chars.slice(second.start, second.end).join(""), description: name.english },
        derivation: "the second, kasrah-bearing hamzah is softened between hamzah and yāʾ, with no inserted alif or pure-yāʾ substitution in this path",
        citation: { text: "shatibiyyah", lines: [183, 184, 195, 199] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: "tashil", options: ["tashil"] } });
    }
    for (let i = 1; i + 2 < l.length; i++) {
      const before = l[i - 1]!, ya = l[i]!, lam = l[i + 1]!, alif = l[i + 2]!;
      if (before.base !== LAM || before.vowel !== "kasra" || ya.base !== YEH || ya.vowel !== "fatha" ||
          lam.base !== LAM || !lam.shadda || alif.base !== ALEF || i + 3 !== l.length) continue;
      const name = { arabic: "إبدال همز لئلا", transliteration: "ibdāl hamz li-allā", english: "hamzah substitution in li-allā" };
      out.push({ rule: "ibdal-hamzah", name, range: [ya.start, ya.end],
        trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: name.english },
        derivation: "Warsh replaces the open hamzah in liʾallā with open yāʾ",
        citation: { text: "shatibiyyah", lines: [224] }, waqfDependent: false, confidence: "certain" });
    }
    const nasiYa=l.at(-1), nasiSin=l.at(-2);
    if (/^(?:و|ف)?النسي$/u.test(skeleton) && nasiYa?.base===YEH && nasiYa.shadda &&
        nasiSin?.base===SEEN && nasiSin.vowel==="kasra") {
      const name={arabic:"إبدال همز النسيء",transliteration:"ibdāl hamz al-nasīʾ",english:"hamzah substitution in al-nasīʾ"};
      out.push({rule:"ibdal-hamzah",name,range:[nasiYa.start,nasiYa.end],
        trigger:{letters:chars.slice(nasiYa.start,nasiYa.end).join(""),description:name.english},
        derivation:"Warsh replaces the final hamzah of al-nasīʾ with yāʾ and merges the preceding yāʾ into it",
        citation:{text:"shatibiyyah",lines:[224]},waqfDependent:false,confidence:"certain"});
    }
    if (skeleton === "تامنا" && l[0]?.base === TEH && l[2]?.base === MEEM && l[3]?.base === NOON && l[3].shadda) {
      const name = { arabic: "تأمنا", transliteration: "taʾmannā", english: "the nūns in taʾmannā" };
      out.push({ rule: "taamanna", name, range: [l[2].start, l[3].end],
        trigger: { letters: chars.slice(l[2].start, l[3].end).join(""), description: name.english },
        derivation: taamanna === "ishmam" ? "merge the nūns and indicate the first ḍammah with silent lip-rounding" :
          "pronounce the first nūn with an abbreviated ḍammah before the second nūn",
        citation: { text: "shatibiyyah", lines: [773, 774] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: taamanna, options: ["ishmam", "ikhtilas"] } });
    }
    const threeHamzas = /^ءاٰ(?:منتم|لهتنا)$/u.test(skeleton) && l[0]?.base === HAMZA && l[0].vowel === "fatha" &&
      l[1]?.base === ALEF && l[2]?.base === DAGGER_ALIF;
    if (threeHamzas) {
      const second = l[1]!, third = l[2]!;
      const name = { arabic: "ثلاث همزات", transliteration: "thalāth hamazāt", english: "three original hamzahs" };
      out.push({ rule: "hamzatayn-kalima", name, range: [second.start, second.end],
        trigger: { letters: chars.slice(second.start, second.end).join(""), description: name.english },
        derivation: "the second hamzah is softened without idkhāl; ibdāl of that hamzah is not transmitted here",
        citation: { text: "shatibiyyah", lines: [189, 190, 194, 1026] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: "tashil", options: ["tashil"] } });
      const badalName = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name: badalName, range: [third.start, third.end],
        trigger: { letters: chars.slice(third.start, third.end).join(""), description: badalName.english },
        derivation: "the third original sākin hamzah becomes alif after a softened hamzah and has the transmitted badal lengths",
        citation: { text: "shatibiyyah", lines: [171, 172, 189, 1026] }, waqfDependent: false, confidence: "certain", counts: choices.badal,
        wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((n) => `${n} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE });
    }
  }
  return out;
}
