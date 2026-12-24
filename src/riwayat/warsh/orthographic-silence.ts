import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, BEH, DAGGER_ALIF, DAL, FEH, HAH, HEH, HAMZA, HAMZA_FAMILY, KAF, LAM, MEEM, NOON, REH, SEEN, SMALL_WAW, SMALL_YEH, TEH, TEH_MARBUTA, THAL, WAW, WAW_HAMZA, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";

/** Source-identified orthographic alifs; no outcome signs are consulted. */
export function orthographicSilence(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text], meta = RULE_META.silent;
  for (const word of verse.words) {
    const letters = word.letters;
    // In saʾurīkum, the early orthographers disagree on whether the alif or
    // wāw is extra. Record the disputed pair, never a long ū on either seat.
    const written = letters.filter(l => ![SMALL_WAW, SMALL_YEH].includes(l.base));
    const [seen, carrier, waw, ra, ya, kaf, mim] = written;
    if (seen?.base === SEEN && seen.vowel === "fatha" && carrier?.base === ALEF_HAMZA_ABOVE && carrier.vowel === "damma" &&
        waw?.base === WAW && isSakin(waw) && ra?.base === REH && ra.vowel === "kasra" && ya?.base === YEH &&
        kaf?.base === KAF && mim?.base === MEEM && written.length === 7) {
      out.push({ rule: "silent", name: meta.name, range: [waw.start, waw.end],
        trigger: { letters: chars.slice(waw.start, waw.end).join(""), description: meta.name.english },
        derivation: "the written wāw is not pronounced here; retain the preceding hamzah and its short ḍammah. Al-Dānī identifies the wāw as extra, while Ibn al-Jazarī in al-Nashr vol. 1 p. 456 prefers the alif in his analysis of the spelling",
        citation: meta.citation, waqfDependent: false, confidence: "flagged" });
    }
    // Al-Nashr 1:457 records opposite manuscript analyses of the two
    // written seats in bi-ayyid, bi-ayyikum and afain. One is extra, but
    // the texts do not agree which; expose the pair as a flagged finding.
    const disputedBi = letters[0]?.base === BEH && letters[0]?.vowel === "kasra" &&
      letters[1]?.base === ALEF_HAMZA_ABOVE && letters[1]?.vowel === "fatha" &&
      letters[2]?.base === YEH && letters[3]?.base === YEH &&
      (letters.length === 5 && letters[4]?.base === DAL || letters.length === 6 && letters[4]?.base === KAF && letters[5]?.base === MEEM);
    const disputedAfain = letters.length === 5 && letters[0]?.base === ALEF_HAMZA_ABOVE && letters[0]?.vowel === "fatha" &&
      letters[1]?.base === FEH && letters[2]?.base === ALEF_HAMZA_BELOW && letters[2]?.vowel === "kasra" &&
      letters[3]?.base === YEH && letters[4]?.base === NOON;
    if (disputedBi || disputedAfain) {
      const ya = letters[disputedBi ? 2 : 3]!;
      out.push({ rule: "silent", name: meta.name, range: [ya.start, ya.end],
        trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: meta.name.english },
        derivation: "this written yāʾ is not pronounced; retain the hamzah on the preceding alif. Some rasm authorities identify the yāʾ as extra, while Ibn al-Jazarī in al-Nashr vol. 1 p. 457 identifies the alif in his analysis of the spelling",
        citation: meta.citation, waqfDependent: false, confidence: "flagged" });
    }
    // In nabaʾi and malāʾihi/malāʾihim, al-Nashr 1:452,454 records
    // the disagreement over whether the written alif or yāʾ is extra.
    const offset = [WAW, FEH].includes(written[0]?.base ?? -1) ? 1 : 0;
    const naba = written.length === 4 && written[0]?.base === NOON && written[1]?.base === BEH &&
      written[2]?.base === ALEF_HAMZA_BELOW && written[2]?.vowel === "kasra" && written[3]?.base === YEH && written[3]?.sukun;
    const mala = (written.length === offset + 5 || written.length === offset + 6) &&
      written[offset]?.base === MEEM && written[offset + 1]?.base === LAM &&
      written[offset + 2]?.base === ALEF_HAMZA_BELOW && written[offset + 2]?.vowel === "kasra" &&
      written[offset + 3]?.base === YEH && written[offset + 3]?.sukun && written[offset + 4]?.base === HEH &&
      (written.length === offset + 5 || written[offset + 5]?.base === MEEM);
    if (naba || mala) {
      const ya = written[(naba ? 0 : offset) + 3]!;
      out.push({ rule: "silent", name: meta.name, range: [ya.start, ya.end],
        trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: meta.name.english },
        derivation: mala ? "this written yāʾ is not pronounced; retain the hamzah on the preceding alif. Al-Dānī and al-Shāṭibī identify the yāʾ as extra, while Ibn al-Jazarī in al-Nashr vol. 1 p. 454 identifies the alif in his analysis of the spelling" :
          "this written yāʾ is not pronounced; retain the hamzah on the preceding alif. Some rasm authorities identify the yāʾ as extra, while Ibn al-Jazarī in al-Nashr vol. 1 p. 452 identifies the alif in his analysis of the spelling",
        citation: meta.citation, waqfDependent: false, confidence: "flagged" });
    }
    // Al-Nashr I:451 describes the written yāʾ as the seat of a final
    // kasrah hamzah after a long alif. KFGQPC writes the hamzah separately;
    // its following sākin yāʾ is a seat, not a second pronounced letter.
    const endYa=letters.at(-1), endHamza=letters.at(-2), longAlif=letters.at(-3), beforeAlif=letters.at(-4);
    if(endYa?.base===YEH && endYa.sukun && !endYa.vowel && !endYa.tanwin && !endYa.shadda &&
      endHamza?.base===HAMZA && endHamza.vowel==="kasra" && longAlif?.base===ALEF &&
      !longAlif.vowel && !longAlif.tanwin && beforeAlif?.vowel==="fatha") {
      out.push({rule:"silent",name:meta.name,range:[endYa.start,endYa.end],
        trigger:{letters:chars.slice(endYa.start,endYa.end).join(""),description:meta.name.english},
        derivation:"the written yāʾ is the seat of the preceding kasrah hamzah, which remains pronounced; it adds no separate yāʾ sound (Ibn al-Jazarī, al-Nashr, vol. 1 p. 451)",
        citation:meta.citation,waqfDependent:false,confidence:"certain"});
    }
    // The conventional alif in miʾah is a spelling seat, not a vowel.
    for(let i=1;i+2<letters.length;i++){
      const before=letters[i-1]!, alif=letters[i]!, hamza=letters[i+1]!, ending=letters[i+2]!;
      if(before.base!==MEEM || before.vowel!=="kasra" || alif.base!==ALEF || alif.vowel ||
        !HAMZA_FAMILY.has(hamza.base) || ![TEH,TEH_MARBUTA].includes(ending.base) ||
        !letters.slice(0,i-1).every(l=>[WAW,0x0641,BEH,LAM,0x0643].includes(l.base)))continue;
      out.push({rule:"silent",name:meta.name,range:[alif.start,alif.end],
        trigger:{letters:chars.slice(alif.start,alif.end).join(""),description:meta.name.english},
        derivation:"the historical alif in miʾah and its inflections is an unpronounced spelling seat (Ibn al-Jazarī, al-Nashr, vol. 1 pp. 452, 457)",
        citation:{text:"shatibiyyah",lines:[837]},waqfDependent:false,confidence:"certain"});
    }
    // A spelling alif inside the first-person aḏbaḥ verb is absent from the
    // independently attested أذبح stem (al-Wāfī on 1000). The lexical shape
    // itself is sufficient, including for a standalone text without a corpus.
    for(let i=1;i+3<letters.length;i++){
      const hamza=letters[i-1]!, alif=letters[i]!, first=letters[i+1]!, second=letters[i+2]!, third=letters[i+3]!;
      if(hamza.base!==ALEF_HAMZA_ABOVE || hamza.vowel!=="fatha" || alif.base!==ALEF || alif.vowel ||
        first.base!==THAL || !isSakin(first) || second.base!==BEH || third.base!==HAH)continue;
      out.push({rule:"silent",name:meta.name,range:[alif.start,alif.end],
        trigger:{letters:chars.slice(alif.start,alif.end).join(""),description:meta.name.english},
        derivation:"the written alif is additional to the first-person aḏbaḥ stem and is not pronounced (Ibn al-Jazarī, al-Nashr, vol. 1 p. 456)",
        citation:{text:"shatibiyyah",lines:[1000]},waqfDependent:false,confidence:"certain"});
    }
    // In ūlū, ūlī, ūlāt and ulāʾika the first written wāw is a
    // conventional separator; the following lām supplies the vowel.
    for (let i = 0; i + 3 < letters.length; i++) {
      const alif = letters[i]!, waw = letters[i + 1]!, lam = letters[i + 2]!, next = letters[i + 3]!, after = letters[i + 4];
      const prefix = letters.slice(0, i);
      const vocative = prefix.length === 2 && prefix[0]?.base === YEH && prefix[1]?.base === DAGGER_ALIF && alif.base === ALEF_HAMZA_ABOVE;
      if (![ALEF, ALEF_HAMZA_ABOVE].includes(alif.base) || (alif.vowel !== null && alif.vowel !== "damma") || waw.base !== WAW || !waw.sukun ||
          lam.base !== LAM || (!vocative && !prefix.every(l => [WAW, 0x0641, 0x0628, LAM, 0x0643].includes(l.base)))) continue;
      const form = lam.vowel === "damma" && next.base === WAW || lam.vowel === "kasra" && next.base === YEH ||
        lam.vowel === "fatha" && [ALEF, DAGGER_ALIF].includes(next.base) && !!after && (after.base === TEH || HAMZA_FAMILY.has(after.base));
      if (!form) continue;
      out.push({ rule: "silent", name: meta.name, range: [waw.start, waw.end],
        trigger: { letters: chars.slice(waw.start,waw.end).join(""), description: meta.name.english },
        derivation: vocative ? "in yā ulī, al-Nashr vol. 1 p. 456 considers the wāw probably extra but also records the alternative that it is the hamzah seat and the alif belongs to yā" :
          "the first written wāw in this ulū/ulī/ulāt/ulāʾi form is an unpronounced orthographic letter (Ibn al-Jazarī, al-Nashr, vol. 1 p. 456)",
        citation: meta.citation, waqfDependent: false, confidence: vocative ? "flagged" : "certain" });
    }
    const last = letters.at(-1), prev = letters.at(-2), before = letters.at(-3);
    if (!last || last.base !== ALEF || !prev) continue;
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    const skeleton = letters.map(l => String.fromCodePoint(l.base)).join("");
    const ana = /^(?:و|ف)?(?:أنا|انا)$/u.test(skeleton) && prev.base === NOON && prev.vowel === "fatha" && !prev.shadda;
    const lakinna = skeleton.replaceAll(String.fromCodePoint(DAGGER_ALIF), "") === "لكنا" &&
      before?.base === KAF && before.vowel === "kasra" && prev.base === NOON && prev.shadda && prev.vowel === "fatha";
    const following = verse.words[word.index + 1]?.letters[0] ?? (final && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0]?.letters[0] : undefined);
    const retainedAna = !!following && HAMZA_FAMILY.has(following.base) && (following.vowel === "fatha" || following.vowel === "damma");
    const plural = prev.base === WAW && isSakin(prev) && before?.vowel === "damma";
    const source = opts.alignedSourceWords?.[word.index]?.letters;
    const alignedSeparator = prev.base === WAW && !prev.shadda && !prev.tanwin && !last.tanwin &&
      source?.at(-1)?.base === ALEF && !source.at(-1)?.tanwin && source.at(-2)?.base === WAW &&
      !source.at(-2)?.shadda && !source.at(-2)?.tanwin &&
      (isSakin(source.at(-2)!) || source.at(-2)?.vowel === "damma" && last.sukun ||
        source.at(-2)?.vowel === "fatha" && source.at(-3)?.vowel === "damma" && prev.vowel === "fatha");
    const hamzaSeat = prev.base===WAW_HAMZA && (prev.vowel==="damma" || prev.tanwin==="damm") && !last.tanwin;
    const smallSeparator = prev.base===SMALL_WAW && before?.base===WAW && before.vowel==="damma" && !last.tanwin;
    const ribaSeparator = prev.base===DAGGER_ALIF && before?.base===WAW && skeleton.endsWith("الربوٰا") && !last.tanwin;
    const separator = plural || alignedSeparator || hamzaSeat || smallSeparator || ribaSeparator;
    if (!separator && (!ana || stopped || retainedAna) && (!lakinna || stopped)) continue;
    out.push({ rule: "silent", name: meta.name, range: [last.start, last.end],
      trigger: { letters: chars.slice(last.start, last.end).join(""), description: meta.name.english },
      derivation: hamzaSeat ? "this alif after the hamzah written on wāw is an unpronounced spelling letter, including in singular forms (Ibn al-Jazarī, al-Nashr, vol. 1 pp. 448, 451–452)" : separator ? "this final alif is an unpronounced orthographic separator (Ibn al-Jazarī, al-Nashr, vol. 1 pp. 448, 452)" : lakinna ?
        "Warsh omits the final alif of lākinnā in connection and restores it at a stop" :
        "the alif of anā is omitted in connection except before an open or ḍamm qaṭʿ hamzah; it returns at a stop",
      citation: hamzaSeat ? meta.citation : { text: "shatibiyyah", lines: [lakinna ? 839 : ana ? 521 : 174] }, waqfDependent: ana || lakinna, confidence: ana && !following ? "flagged" : "certain",
      ...((ana || lakinna) && both ? { appliesIn: "wasl" as const } : {}) });
  }
  return out;
}
