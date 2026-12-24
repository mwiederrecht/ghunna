/** The core's reading of Qālūn against the independent derivation: joined,
 * stopped on, started from, and the labels of lengths, links and hamzahs. */
import { coreVerse, coreWords, shape, sounded, verses, type CoreVerse } from "./qalun-word-proof-reading.js";
import type { Derived } from "./qalun-word-proof-derive.js";
import { proof } from "./qalun-word-proof-print.js";

export interface Difference { readonly place: string; readonly kind: string }
export interface Comparison { readonly words: number; readonly differences: readonly Difference[] }
interface Entry { readonly place: string; readonly surah: number; readonly ayah: number; readonly word: number; readonly raw: string; text: string; readonly derived: Derived }

const entries = new Map<string, Entry>(), lengths = new Map<string, number>();
for (const { derived, printed } of proof().words) {
  // One word of the Ḥafṣ print can be two here, and the reverse.
  const parts = derived.text.split(" ");
  const last = printed.at(-1);
  if (!last) continue;
  parts.forEach((text, i) => {
    const word = last.word - (parts.length - 1 - i), place = `${last.surah}:${last.ayah}:${word}`, before = entries.get(place);
    if (word < 1) return;
    if (before) before.text += text;
    else entries.set(place, { place, surah: last.surah, ayah: last.ayah, word, raw: last.text.replace(/[ۖ۩\u200F]/gu, ""), text, derived });
    lengths.set(`${last.surah}:${last.ayah}`, Math.max(lengths.get(`${last.surah}:${last.ayah}`) ?? 0, last.word));
  });
}
const nextOf = (e: Entry): Entry | undefined => entries.get(`${e.surah}:${e.ayah}:${e.word + 1}`) ?? entries.get(`${e.surah}:${e.ayah + 1}:1`);
/** The letters that open a sūrah are named, not read. */
const isOpening = (e: Entry): boolean => (e.ayah === 1 || e.ayah === 2) && !/[aiu]/u.test(e.text);

function overVerses(part: number, parts: number, check: (e: Entry, next: Entry, core: CoreVerse, sounds: string) => string[]): Comparison {
  const differences: Difference[] = []; let words = 0;
  verses().forEach(([s, a], n) => {
    if (n % parts !== part) return;
    const core = coreVerse(s, a, "continue"), sounds = coreWords(core.reading, core.tokens.words.length);
    core.tokens.words.forEach((_, i) => {
      const e = entries.get(`${s}:${a}:${i + 1}`), next = e && nextOf(e);
      if (!e) { differences.push({ place: `${s}:${a}:${i + 1}`, kind: "not derived" }); return; }
      words++;
      // The basmalah parts the sūrahs: the last word of each is stopped on.
      if (!next || isOpening(e)) return;
      for (const kind of check(e, next, core, sounds[i]!)) differences.push({ place: e.place, kind });
    });
  });
  return { words, differences };
}

/** Each form once, in its shortest verse, and every word a rule has changed. */
function chosen(part: number, parts: number, use: (e: Entry) => string | undefined): Entry[] {
  const best = new Map<string, Entry>();
  const size = (e: Entry): number => lengths.get(`${e.surah}:${e.ayah}`)!;
  for (const e of entries.values()) {
    const key = isOpening(e) ? undefined : use(e);
    if (key === undefined) continue;
    const old = best.get(key);
    if (!old || size(e) < size(old)) best.set(key, e);
  }
  return [...best.values()].filter((_, i) => i % parts === part);
}
const changed = (e: Entry): boolean => Boolean(e.derived.stop) || e.derived.lines.some((l) => l !== 449 && l !== 458);

/** 365, 373, 378: sukūn, hāʾ for the closed tāʾ, no link, the long vowel of a
 * fatḥah tanwīn, the full anā. */
function atStop(e: Entry): string {
  const written = e.derived.stop?.[0] ?? e.text;
  let s = sounded(written.replace(/a°$/u, "A").replace(/((?:^|[وف]a)ءaن)a$/u, "$1a"), undefined);
  if (/ة[ًٌٍَُِٖۭٗٞۢ]*$/u.test(e.raw)) return s.replace(/ت[aiu]N?$/u, "ه");
  if (/[ۥۦ]$/u.test(e.raw) && !e.derived.tags.has("added") && !/يI$/u.test(s)) s = s.replace(/[IU]$/u, "");
  return s.replace(/aN$/u, "A").replace(/[iu]N$/u, "").replace(/iيa$/u, "I").replace(/uوa$/u, "U").replace(/[aiu]$/u, "");
}
export function stopped(part = 0, parts = 1): Comparison {
  const list = chosen(part, parts, (e) => changed(e) ? e.place : `${e.text}|${e.raw}`), differences: Difference[] = [];
  for (const e of list) {
    const core = coreVerse(e.surah, e.ayah, "continue", { stopAt: e.word - 1 }, e.word > 1);
    const got = shape(coreWords(core.reading, core.tokens.words.length)[e.word - 1]!).replace(/iي$/u, "I").replace(/uو$/u, "U").replace(/يي$/u, "يي"), want = atStop(e);
    if (want !== got) differences.push({ place: e.place, kind: `${want} > ${got}` });
  }
  return { words: list.length, differences };
}

/** The print puts its dot on the alif of waṣl above for fatḥah, below for
 * kasrah, in the middle for ḍammah: outside evidence for the start. */
export function started(part = 0, parts = 1): Comparison {
  const second = (e: Entry): boolean => e.derived.lines.some((l) => l === 209 || l === 211 || l === 212);
  const list = chosen(part, parts, (e) => e.word < 2 ? undefined : second(e) ? e.place : /^ا[َُِ]?[۪۟۬]/u.test(e.raw) && e.text.startsWith("^") ? `${e.text}|${/[۪۟۬]/u.exec(e.raw)![0]}` : undefined);
  const differences: Difference[] = [];
  for (const e of list) {
    const core = coreVerse(e.surah, e.ayah, "continue", { stopAt: e.word - 2 }, true);
    const first = core.reading.items.find((i) => "origin" in i && !i.origin.source && i.origin.word === e.word - 1);
    if (second(e)) { if (first?.kind !== "hamzah" || first.state !== "realized") differences.push({ place: e.place, kind: "the second hamzah does not return at a start" }); continue; }
    const want = { "۬": "fatha", "۪": "kasra", "۟": "damma" }[/[۪۟۬]/u.exec(e.raw)![0]];
    if (first?.kind !== "wasl" || first.state !== "realized" || first.vowel !== want) differences.push({ place: e.place, kind: `start ${want} > ${first?.kind === "wasl" ? first.vowel : first?.kind}` });
  }
  return { words: list.length, differences };
}

const PLURAL_MIM = /(?:[هكت]uم|هiم)$/u, VERB_HKM = /حكuم$/u, HA_YA = /^(?:(?:وa|فa|ءa)?هA|(?:وa)?يA)[ء~]/u;
/** Each word as it stands in the verse: its sounds, then its labels. */
export const joined = (part = 0, parts = 1): Comparison => overVerses(part, parts, (e, next, core, sounds) => {
  const { start, end } = core.tokens.words[e.word - 1]!, out: string[] = [];
  const own = core.annotations.filter((a) => a.range[0] >= start && a.range[0] < end);
  const count = (rule: string): number => own.filter((a) => a.rule.startsWith(rule)).length;
  const expectCount = (rule: string, n: number): void => { if (count(rule) !== n) out.push(`${rule}: ${n} > ${count(rule)}`); };
  const s = sounded(e.text, next.text), got = shape(sounds);
  if (s !== got) out.push(`${s} > ${got}`);
  // 111–113: a choice before every moving letter.
  expectCount("sila-mim-jam", PLURAL_MIM.test(e.text) && !VERB_HKM.test(e.text) && !next.text.startsWith("^") ? 1 : 0);
  // 168–169, 176. The alif between two hamzahs has the label of its hamzah.
  const particle = HA_YA.test(s) && !/^هAءuم/u.test(s) ? 1 : 0;
  expectCount("madd-muttasil", (s.match(/(?:[AIU]|ə(?=ي))ي?(?=[ء~])/gu) ?? []).length - (/^ءA~/u.test(s) ? 1 : 0) - particle);
  expectCount("madd-munfasil", (/[AIU]$/u.test(s) && /^[ء~]/u.test(next.text) ? 1 : 0) + particle);
  expectCount("madd-lazim", (s.match(/[AIU]([^aiuAIU~])\1/gu) ?? []).length + (/^وaمaحيAي$|^ءAلAنa$/u.test(s) ? 1 : 0));
  const named = (rule: string): boolean => own.some((a) => a.rule.startsWith(rule));
  if (e.derived.tags.has("added") && !named("ya-zaidah")) out.push("an added yāʾ without its name");
  if (["two", "three", "ashhadu", "aimmah"].some((t) => e.derived.tags.has(t)) && e.text.startsWith("ءA~") && !named("hamzatayn-kalima")) out.push("two hamzahs without their name");
  if (e.derived.lines.some((l) => l >= 390 && l <= 418 || l === 1017) && /[يI]a?$/u.test(e.text) && !named("ya-")) out.push("a changed yāʾ without its name");
  if ([...e.derived.tags].some((t) => t.startsWith("cross-")) && next.ayah === e.ayah &&
    !core.annotations.some((a) => a.rule === "hamzatayn-kalimatayn" && a.range[0] >= start && a.range[0] <= core.tokens.words[e.word]!.end)) out.push("two hamzahs of two words without their name");
  if (e.derived.others.length && !e.derived.lines.includes(212) && !own.some((a) => (a.wajh?.options.length ?? 0) > 1)) out.push("two ways, one named");
  return out;
});
