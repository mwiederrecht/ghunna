import type { Annotation, RuleId } from "../../annotation.js";
import { AIN, LAM, MEEM, QAF, REH, SAD, SEEN, TEH, THAL } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type Letter, type TokenizedVerse } from "../../tokenizer.js";
import { openingWords } from "./fawatih.js";

/** Some consonants are pronounced at the ends of letter names although they
 * are not separate written letters: ʿayn ends in nūn, sīn in nūn, ṣād in dāl. */
export function fawatihConsonants(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const ref = opts.verseRef, words = openingWords(verse, opts), out: Annotation[] = [], chars = [...verse.text];
  if (!ref || !words.length) return out;
  for (const word of words) for (const letter of word.letters) {
    if (letter.base !== SAD) continue;
    // The written ṣād names ṣād; its final pronounced consonant is dāl.
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    const add = (rule: "qalqalah-sughra" | "qalqalah-kubra", appliesIn?: "wasl" | "waqf") => {
      const meta = RULE_META[rule];
      out.push({ rule, name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: chars.slice(letter.start, letter.end).join(""), description: "the final dāl of the letter-name ṣād" },
        derivation: `the spoken name ṣād ends in sākin dāl, with ${rule === "qalqalah-kubra" ? "stop" : "connected"} qalqalah`,
        citation: meta.citation, otherCitations: [{ text: "shatibiyyah", lines: [1156, 1157, 1158, 1159] }],
        waqfDependent: true, confidence: "certain", ...(appliesIn ? { appliesIn } : {}) });
    };
    if (both) { add("qalqalah-sughra", "wasl"); add("qalqalah-kubra", "waqf"); }
    else add(stopped ? "qalqalah-kubra" : "qalqalah-sughra");
  }
  const emit = (rule: RuleId, source: Letter, next: Letter | undefined, reason: string, lines: number[], external = false, both = false, junction = false) => {
    const meta = rule === "izhar-mutajanisayn" ? undefined : RULE_META[rule as keyof typeof RULE_META];
    const name = meta?.name ?? { arabic: "الإظهار", transliteration: "iẓhār", english: "clear consonant" };
    out.push({ rule, name, range: [source.start, external || !next ? source.end : next.end],
      trigger: { letters: chars.slice(source.start, source.end).join(""), description: name.english },
      derivation: reason, citation: { text: "shatibiyyah", lines }, waqfDependent: junction,
      ...(rule === "izhar-shafawi" || rule === "idgham-shafawi" ? { otherCitations: [{ text: "tuhfah" as const, lines: rule === "izhar-shafawi" ? [18, 19, 22] : [18, 19, 21] }] } : {}),
      confidence: "certain", ...(both ? { appliesIn: "wasl" as const } : {}) });
  };
  for (const word of words) for (let i = 0; i + 1 < word.letters.length; i++) {
    const letter = word.letters[i]!, next = word.letters[i + 1]!;
    if (letter.base === AIN && [SAD, SEEN].includes(next.base)) {
      emit("ikhfa-haqiqi", letter, next, "the final nūn of the letter-name ʿayn is concealed before the following letter-name", [290]);
    } else if (letter.base === SEEN && next.base === QAF) {
      emit("ikhfa-haqiqi", letter, next, "the final nūn of the letter-name sīn is concealed before qāf", [290]);
    } else if ((ref.surah === 26 || ref.surah === 28) && letter.base === SEEN && next.base === MEEM) {
      emit("idgham-bighunnah", letter, next, "Nāfiʿ merges the final nūn of sīn into the following mīm with ghunnah", [283, 287]);
    } else if (letter.base === LAM && next.base === MEEM) {
      emit("idgham-shafawi", letter, next, "the final mīm of the letter-name lām merges into the following mīm with ghunnah", [276]);
    } else if (letter.base === LAM && next.base === REH) {
      emit("izhar-shafawi", letter, next, "the final mīm of the letter-name lām is pronounced clearly before rāʾ", [1151]);
    }
  }
  const last = words.at(-1)!, source = last.letters.at(-1);
  const atEnd = last.index === verse.words.length - 1;
  const stopped = opts.stopAt === last.index || (atEnd && opts.mode === "stop");
  const following = verse.words[last.index + 1] ?? (atEnd && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
  const next = following?.letters[0];
  const both = atEnd && opts.mode === "both" && opts.stopAt !== last.index;
  if (!stopped && source && next) {
    if (ref.surah === 19 && source.base === SAD && next.base === THAL) {
      emit("izhar-mutajanisayn", source, next, "Nāfiʿ clearly pronounces the final dāl of ṣād before the dhāl of dhikru", [282], atEnd, both, true);
    } else if (ref.surah === 27 && source.base === SEEN && next.base === TEH) {
      emit("ikhfa-haqiqi", source, next, "the final nūn of sīn is concealed before the tāʾ of tilka", [283, 290], atEnd, both, true);
    }
  }
  return out;
}
