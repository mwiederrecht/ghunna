import { MEEM, NOON, REH, YEH } from "../src/chars.js";
import { annotateVerse, type Annotation, type RiwayahParams } from "../src/index.js";
import type { ReadingItem } from "../src/riwayat/common/phonology.js";
import type { Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";
import { corpus, PARAMS, rest, withSounds } from "./ibn-kathir-signs.js";

const NASAL = new Set(["izhar-halqi", "idgham-bighunnah", "izhar-mutlaq", "idgham-bila-ghunnah", "iqlab", "ikhfa-haqiqi", "ikhfa-shafawi", "idgham-shafawi", "izhar-shafawi"]);
const NUMBER: Record<string, number> = { two: 2, four: 4, six: 6 };
type Placed = Extract<ReadingItem, { origin: unknown }>;

/** What a text says against the sound it stands on. */
function contradiction(entry: Annotation, here: readonly Placed[]): string | undefined {
  const { rule, derivation } = entry, words = `${entry.name.english}; ${derivation}`;
  const hamzah = (state: string) => here.some((item) => item.kind === "hamzah" && item.state === state);
  if (/undefined|NaN/u.test(words)) return "a broken text";
  if (/4–5/u.test(words)) return "a length of other readers";
  const said = /(?:gives it|madd,|badal,|alif of|→|has|here|madd of) (two|four|six|[246]) counts/u.exec(derivation)?.[1];
  if (said && entry.counts !== undefined && (NUMBER[said] ?? Number(said)) !== entry.counts) return `${said} counts for ${entry.counts}`;
  if (rule.startsWith("waqf-ta-") && (!here.some((item) => item.kind === "consonant" && item.base === 0x0647) || !/hāʾ/u.test(derivation) || /not hāʾ|with tāʾ/u.test(words))) return "the feminine tāʾ";
  if (rule === "tashil-hamzah" && !hamzah("softened") || rule === "tahqiq-hamzah" && (!hamzah("realized") || /ibdāl|becomes|replaced/u.test(words)) || rule === "ibdal-hamzah" && hamzah("realized")) return "the hamzah";
  if (rule === "silent" && here.some((item) => item.kind !== "omitted")) return "a sound";
  if (/^ra-ta[rf]/u.test(rule) && /is (light|heavy)|read (light|heavy)|→ tar?f?.*?\((light|heavy)\)/u.exec(derivation)?.slice(1).find(Boolean) !== (rule === "ra-tarqiq" ? "light" : "heavy")) return "the rāʾ";
  if (rule === "ya-zaidah" && (entry.wajh?.selected === "ithbat") !== here.some((item) => item.kind === "vowel" && item.length === "long")) return "the yāʾ";
  return undefined;
}

/** Every verse joined or stopped: the places where a still nūn, a tanwīn or a
 * still mīm has not exactly one rule, a long vowel not exactly one length, a
 * rāʾ after a sākin yāʾ is not light at a stop, or a text is not the sound. */
export async function wholeText(reader: Transmitter, mode: "continue" | "stop", options: Partial<RiwayahParams> = {}): Promise<string[]> {
  const text = corpus(reader), riwayah = { ...PARAMS[reader], ...options }, wrong = new Set<string>();
  await withSounds(reader, async (sounds) => {
    for (let surah = 1; surah <= 114; surah++) for (let ayah = (await rest(), 1); text.get(surah, ayah) !== undefined; ayah++) {
      const { annotations, text: shown } = annotateVerse(surah, ayah, { corpus: text, riwayah, mode }), { items } = sounds();
      const printed = [...shown], places = new Map<string, Placed[]>();
      const say = (what: string, word: number) => wrong.add(`${what} ${surah}:${ayah}:${word}`);
      for (const item of items) if ("origin" in item) { const key = item.origin.range.join(); places.set(key, [...places.get(key) ?? [], item]); }
      const stopped = (word: number) => items.some((item) => item.kind === "word-boundary" && item.afterWord === word && item.stop);
      items.forEach((item, i) => {
        if (item.kind === "unresolved") say("unresolved", item.origin.word);
        if (!("origin" in item) || "opening" in item && item.opening) return;
        const { range, word } = item.origin, at = annotations.filter((entry) => entry.range[0] === range[0]);
        const after = items.slice(i + 1).find((other) => other.kind !== "omitted");
        const still = item.kind === "consonant" && (item.base === NOON || item.base === MEEM) && !item.stopTail && !["vowel", "tanwin"].includes(after?.kind ?? "");
        // A tanwīn before a connecting hamzah has a helping vowel instead.
        if (still || item.kind === "tanwin" && !item.linkingVowel) {
          const rules = at.filter((entry) => NASAL.has(entry.rule) && !entry.derivation.startsWith("the end of the preceding verse"));
          if (rules.length !== 1) say(`${rules.length} rules`, word);
        }
        // The print writes a tanwīn before bāʾ as a vowel with a small mīm.
        if (item.kind === "consonant" && item.base !== NOON && /[\u06e2\u06ed]/u.test(printed.slice(...range).join("")) && !stopped(word) && !places.get(range.join())!.some((other) => other.kind === "tanwin")) say("lost tanwīn", word);
        if (item.kind === "vowel" && item.length === "long" && item.cause !== "iwad" && at.filter((entry) => entry.rule.startsWith("madd-") && entry.counts !== undefined).length !== 1) say("lengths", word);
        const before = items.slice(0, i).reverse().find((other) => other.kind !== "omitted");
        if (item.kind === "consonant" && item.base === REH && item.stopTail && !item.stopMethod && (before?.kind === "consonant" && before.base === YEH || before?.kind === "vowel" && before.vowel === "kasra") &&
            !at.some((entry) => entry.rule === "ra-tarqiq")) say("heavy rāʾ after yāʾ", word);
      });
      for (const entry of annotations) {
        const here = [...places.entries()].filter(([key]) => { const [from, to] = key.split(",").map(Number); return from! >= entry.range[0] && to! <= entry.range[1]; }).flatMap(([, found]) => found);
        const reason = contradiction(entry, here);
        if (reason) say(`${entry.rule} «${reason}»`, here[0] && "origin" in here[0] ? here[0].origin.word : -1);
      }
    }
  });
  return [...wrong];
}
