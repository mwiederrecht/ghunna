/**
 * Every difference between the engine and the reference, one row each: the
 * place, the word, what each side says, who is right and why.
 *
 * A group is a test on the letters of that very word (Row → true/false), never
 * a remark about a category. A row that fits no group, or a group whose reading
 * is that the engine is wrong, makes the script fail. The spans that compare.ts
 * sets aside as differences of scope are tested in the same way.
 *
 * Usage:  npx tsx tools/compare/differences.ts
 * Writes: reports/differences.md          totals, and every unmatched place
 *         reports/differences-*.tsv       every row (large, not in git)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { match, type Row, type Span, type VerseContext } from "./match.ts";

const LETTER = /[\u0621-\u063A\u0641-\u064A\u0671]/;
const VOWEL = { fatha: "\u064E", damma: "\u064F", kasra: "\u0650" };
const SHADDA = "\u0651", SUKUN = "\u0652", DAGGER = "\u0670", MADDAH = "\u0653", HAMZA_MARK = "\u0654";
const TANWIN = /[\u064B-\u064D]/, HAMZA = /[\u0621\u0623-\u0626\u0654]/, SILENT = /[\u06DF\u06E0]/;

/** One letter with its marks. A small wāw, yāʾ or dagger alif is a unit of its own. */
interface Unit { base: string; marks: string; start: number; end: number }
function units(cps: string[], from: number, to: number): Unit[] {
  const out: Unit[] = [];
  for (let i = from; i < to; i++) {
    const c = cps[i]!;
    if (LETTER.test(c) || c === "\u0640" || c === DAGGER || c === "\u06E5" || c === "\u06E6") out.push({ base: c, marks: "", start: i, end: i + 1 });
    else if (out.length) { const u = out[out.length - 1]!; u.marks += c; u.end = i + 1; }
  }
  // a seat that carries only a small letter or a hamzah belongs to it
  return out.filter((u) => !(u.base === "\u0640" && u.marks === ""));
}

interface At {
  row: Row; stop: boolean; verse: VerseContext; cps: string[];
  span: Span; word: string; units: Unit[]; next: Unit[]; previous: Unit[];
  /** index in units of the first unit the span covers */
  i: number; first: boolean; last: boolean; skeleton: string;
}
function at(row: Row, verse: VerseContext, cps: string[], stop: boolean): At {
  const span = (row.engine ?? row.reference)!;
  let b = span.start, e = span.start;
  while (b > 0 && cps[b - 1] !== " ") b--;
  while (e < cps.length && cps[e] !== " ") e++;
  let n = e + 1; while (n < cps.length && cps[n] !== " ") n++;
  let p = Math.max(0, b - 1); while (p > 0 && cps[p - 1] !== " ") p--;
  const u = units(cps, b, e);
  return {
    row, stop, verse, cps, span, word: cps.slice(b, e).join(""), units: u,
    next: e < cps.length ? units(cps, e + 1, n) : [], previous: b > 0 ? units(cps, p, b - 1) : [],
    i: u.findIndex((x) => x.end > span.start), first: b === verse.basmalahEnd, last: e === cps.length,
    skeleton: u.map((x) => x.base).filter((c) => LETTER.test(c)).join(""),
  };
}

const has = (u: Unit | undefined, m: string) => u !== undefined && u.marks.includes(m);
const vowelled = (u: Unit) => /[\u064B-\u0650]/.test(u.marks);
const isHamza = (u: Unit | undefined) => u !== undefined && (HAMZA.test(u.base) || u.marks.includes(HAMZA_MARK));
const silent = (u: Unit) => SILENT.test(u.marks);
const says = (a: At, rule: string) => a.verse.reference.some((r) => r.rule === rule && r.start < a.span.end && a.span.start < r.end);
/** the letters after unit i that are read, in this word */
const readAfter = (a: At, i: number) => a.units.slice(i + 1).filter((u) => !silent(u) || (a.stop && a.last && has(u, "\u06E0")));
const spanUnits = (a: At, s: Span) => [...a.units, ...a.next].filter((u) => u.end > s.start && u.start < s.end);
const OPENING = new Set(["الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "حم", "عسق", "ق", "ن"]);
const opening = (a: At) => OPENING.has(a.skeleton.replace(/ى/g, "ي")) && a.units.every((u) => !vowelled(u) && !u.marks.includes(SHADDA) && !u.marks.includes(SUKUN));

/** Is unit i a natural long vowel by its own letters: alif after fatḥah, wāw
 *  after ḍammah, yāʾ after kasrah, or one of the small letters? */
function longVowel(a: At, i: number): boolean {
  const u = a.units[i]; if (!u || vowelled(u) || has(u, SHADDA) || has(u, SUKUN) || silent(u)) return false;
  let j = i - 1;
  // seats without a sound: the wāw or yāʾ that carries a dagger alif
  while (u.base === DAGGER && j >= 0 && /[وىا]/.test(a.units[j]!.base) && a.units[j]!.marks === "") j--;
  const p = a.units[j]; if (!p) return false;
  if (u.base === "\u06E5") return has(p, VOWEL.damma);
  if (u.base === "\u06E6" || has(u, "\u06E7")) return has(p, VOWEL.kasra);
  // the inclined word 11:41 has its own sign in place of the fatḥah
  if (u.base === "ا" || u.base === DAGGER) return has(p, VOWEL.fatha) || has(p, "\u06EA");
  if (u.base === "و") return has(p, VOWEL.damma);
  if (u.base === "ي" || u.base === "ى") return has(p, VOWEL.kasra);
  return false;
}
/** Nothing after it lengthens it: no hamzah, no shaddah or sukūn; at a stop,
 *  not just before the last letter; in joining, no connecting hamzah next. */
function nothingLengthens(a: At, i: number): boolean {
  const rest = readAfter(a, i).filter((u) => !(/[اى]/.test(u.base) && u.marks === "" && !longVowel(a, a.units.indexOf(u))));
  const n = rest[0];
  if (n) {
    // 2:72: a still hamzah that is the root's own stands after the short vowel
    if ((isHamza(n) && vowelled(n)) || has(n, SHADDA) || (has(n, SUKUN) && !isHamza(n))) return false;
    if (a.stop && a.last && rest.length === 1 && !(TANWIN.test(n.marks) && n.marks.includes("\u064B") && n.base !== "ة")) return false;
    return true;
  }
  if (a.last) return true;
  const w = a.next[0];
  if (w?.base === "\u0671") return false;
  return !isHamza(w) || (a.row.key === "18:1");
}
const pronounEnd = (a: At, i: number) => i === a.units.length - 1 && /[\u06E5\u06E6]/.test(a.units[i]!.base) && a.units[i - 1]?.base === "ه";

type Right = "ghunna" | "reference" | "both" | "open";
interface Group { id: string; title: string; right: Right; source: string; test: (a: At) => boolean }
const v = (x: string) => (a: At) => a.row.verdict === x;
const G: Group[] = [];
const group = (id: string, verdict: string, right: Right, source: string, title: string, test: (a: At) => boolean) =>
  G.push({ id, title, right, source, test: (a) => v(verdict)(a) && test(a) });

// ---- unmatched ----
group("R-001 incomplete merging", "engine-only", "ghunna", "tuhfah 32-33; al-Mizan p. 141", "still ṭāʾ before tāʾ in one word: merged, the heaviness kept; the reference has nothing",
  (a) => a.row.cat === "idghaam_mutajanisayn" && a.units[a.i]!.base === "ط" && a.units[a.i]!.marks === "" && a.units[a.i + 1]?.base === "ت");
group("R-002 allahumma", "reference-only", "open", "jazariyyah 43", "the reference calls the lām of the Name a sun lām, in this word only; the cited line gives our heavy or light label and does not settle this one",
  (a) => a.row.cat === "lam_shamsiyyah" && a.skeleton === "\u0671للهم" && has(a.units[a.units.length - 1], SHADDA) && has(a.units[2], SHADDA));
const particle = (a: At) => /^[أوف]?(هؤلاء|يادم|يءادم)$/.test(a.skeleton) && a.units[a.i]?.base === DAGGER && /[هي]/.test(a.units[a.i - 1]!.base) && isHamza(a.units[a.i + 1]);
group("R-003 particle hā or yā", "engine-only", "ghunna", "tuhfah 44", "hā and yā are words of their own: separated madd; the reference says joined madd",
  (a) => a.row.cat === "madd_munfasil" && particle(a) && says(a, "madd_muttasil"));
group("R-003 particle hā or yā", "reference-only", "ghunna", "tuhfah 44", "", (a) => a.row.cat === "madd_muttasil" && particle(a));
const ONE_WORD = new Set(["تبوأ", "لتنوأ", "\u0671لسوأى"]);
const oneWord = (a: At) => ONE_WORD.has(a.skeleton) && a.units[a.i]?.base === "و" && has(a.units[a.i - 1], VOWEL.damma) && isHamza(a.units[a.i + 1]);
group("R-004 long wāw and hamzah in one word", "engine-only", "ghunna", "tuhfah 43", "one word: joined madd; the reference says separated madd",
  (a) => a.row.cat === "madd_muttasil" && oneWord(a) && says(a, "madd_munfasil"));
group("R-004 long wāw and hamzah in one word", "reference-only", "ghunna", "tuhfah 43", "", (a) => a.row.cat === "madd_munfasil" && oneWord(a));
const smallWaw = (a: At) => a.units[a.i]?.marks.includes("\u06E5") === true || a.units[a.i]?.base === "\u06E5";
group("R-005 li-yasūʾū", "engine-only", "ghunna", "tuhfah 43", "the small wāw is the word's own and a hamzah follows it: joined madd; the reference gives two counts",
  (a) => a.row.cat === "madd_muttasil" && smallWaw(a) && !/ه/.test(a.skeleton) && says(a, "madd_2"));
group("R-005 li-yasūʾū", "reference-only", "ghunna", "tuhfah 43", "", (a) => a.row.cat === "madd_2" && smallWaw(a) && isHamza(readAfter(a, a.i)[0]));
group("R-008 the name ṣād", "engine-only", "ghunna", "jazariyyah 23, 38", "the name of the letter ends in a still dāl, which echoes; the reference marks only written letters",
  (a) => a.row.cat === "qalqalah" && opening(a) && a.units[a.i]!.base === "ص" && a.i === a.units.length - 1);

// ---- same place, different extent ----
const ext = (id: string, cats: string[], source: string, title: string, test: (a: At, o: Span, t: Span) => boolean) =>
  group("extent: " + id, "overlap", "both", source, title, (a) => cats.includes(a.row.cat) && test(a, a.row.engine!, a.row.reference!));
const unitAt = (a: At, i: number) => [...a.units, ...a.next].find((u) => u.start <= i && i < u.end);
ext("tanwīn with its letter", ["idghaam_ghunnah", "idghaam_no_ghunnah", "ikhfa"], "same rule, same place", "the engine marks the letter that carries the tanwīn, the reference the tanwīn sign alone",
  (a, o, t) => o.end === t.end && TANWIN.test(a.cps[t.start]!) && unitAt(a, t.start)?.start === o.start);
ext("small nūn", ["ikhfa"], "21:88", "the hidden nūn is written small on a line of its own; the engine marks the line too",
  (a, o, t) => a.cps[t.start] === "\u06E8" && a.cps[o.start] === "\u0640" && o.start === t.start - 1 && o.end === t.end);
ext("iqlāb", ["iqlab"], "same rule, same place", "the engine marks the whole of the nūn or tanwīn letter and of the bāʾ",
  (a, o, t) => { const u = unitAt(a, t.start), b = unitAt(a, t.end - 1); return u?.start === o.start && (TANWIN.test(u.marks) || u.base === "ن") && b?.base === "ب" && b.end === o.end; });
ext("sun lām", ["lam_shamsiyyah"], "same rule, same place", "the engine marks the lām and the doubled letter, the reference the lām alone",
  (a, o, t) => o.start === t.start && a.cps[t.start] === "ل" && t.end === t.start + 1 && has(unitAt(a, t.end), SHADDA) && unitAt(a, t.end)!.end === o.end && !/^\u0671للهم?$/.test(a.skeleton));
ext("madd with its cause", ["madd_muttasil", "madd_munfasil"], "same rule, same place", "the engine marks the madd letter up to the hamzah, the reference the madd letter alone",
  (a, o, t) => { const c = spanUnits(a, o), end = c[c.length - 1]!; const inWord = c.every((u) => a.units.includes(u));
    return isHamza(end) && end.end === o.end && !isHamza(c[0]) && c.slice(1, -1).every((u) => silent(u) || !vowelled(u)) && t.end <= end.start && (o.start === t.start || (o.start === t.start + 1 && a.cps[t.start] === "ى")) &&
      (a.row.cat === "madd_muttasil" ? inWord && !particle(a) && !/^[أوف]?(ها?أنتم|يأيها|يأهل|يأخت|يأبت|يأسفى|يأرض|يأولى|يإبرهيم|يإبليس|يأيتها)$/.test(a.skeleton)
        : !inWord || (/^[أوف]?[هي]/.test(a.skeleton) && a.units[a.i]!.base === DAGGER && a.i <= 2)); });
ext("six counts with its cause", ["madd_6"], "tuhfah 47-52", "the engine marks the madd letter up to the still or doubled letter, the reference the madd letter alone",
  (a, o, t) => { const c = spanUnits(a, o); const e = c[c.length - 1]!; return o.start === t.start && e.end === o.end && (has(e, SHADDA) || has(e, SUKUN)) && c.slice(1, -1).every((u) => u.base === "ل" && u.marks === ""); });
ext("stop on the last letter", ["madd_246"], "tuhfah 45", "the engine marks the long letter and the last letter, the reference the long letter alone",
  (a, o, t) => { const r = readAfter(a, a.i).filter((u) => u.marks !== "" || !/[اى]/.test(u.base)); return a.stop && a.last && o.start === t.start && r.length === 1 && r[0]!.end === o.end; });
ext("qalqalah letter with its vowel", ["qalqalah"], "same rule, same place", "the engine marks the letter with its written vowel, dropped at this stop",
  (a, o, t) => a.stop && a.last && o.start === t.start && /[قطبجد]/.test(a.cps[o.start]!) && unitAt(a, o.start)!.end === o.end && readAfter(a, a.i).every((u) => u.marks === ""));
ext("merged pair", ["idghaam_mutajanisayn", "idghaam_mutaqaribayn"], "tuhfah 30-33", "the engine marks both letters, the reference the first",
  (a, o, t) => { const e = unitAt(a, o.end - 1); return o.start === t.start && e !== undefined && has(e, SHADDA) && e.end === o.end && unitAt(a, o.start)!.end >= t.end && /[دتطذثبقل]/.test(a.cps[o.start]!); });
ext("doubled nūn with its marks", ["ghunnah"], "same rule, same place", "the engine marks the letter with its tanwīn", (a, o, t) => o.start === t.start && /[نم]/.test(a.cps[o.start]!) && has(unitAt(a, o.start), SHADDA) && unitAt(a, o.start)!.end === o.end);
ext("ṣād read as sīn", ["silent"], "2:245", "the engine marks the letter with its signs", (a, o, t) => o.start === t.start && a.cps[o.start] === "ص" && has(a.units[a.i], "\u06DC"));

// ---- set aside ----
group("scope: basmalah", "basmalah", "both", "the same labels are compared at 1:1", "the basmalah printed before a sūrah; the reference annotates it only at 1:1",
  (a) => a.span.start < a.verse.basmalahEnd && a.row.key.endsWith(":1"));
group("scope: verse start", "verse-boundary", "both", "jazariyyah 100-102", "the verse begins with the connecting hamzah; the reference does not mark it there",
  (a) => a.row.cat === "hamzat_wasl" && a.first && a.i === 0 && a.units[0]!.base === "\u0671");
group("scope: verse start", "verse-boundary", "both", "tuhfah 11", "", (a) => !a.stop && a.row.cat === "ghunnah" && a.first && a.i === 0 && /[نم]/.test(a.units[0]!.base) && has(a.units[0], SHADDA));
group("scope: verse end", "verse-boundary", "both", "tuhfah 45", "joined reading: two counts here; the reference always stops, and gives 2, 4 or 6",
  (a) => !a.stop && a.last && a.row.cat === "madd_2" && says(a, "madd_246") && longVowel(a, a.i));
group("scope: verse end", "verse-boundary", "both", "jazariyyah 38", "", (a) => !a.stop && a.last && a.row.cat === "qalqalah" && a.row.reference !== undefined && /[قطبجد]/.test(a.units[a.i]!.base) && readAfter(a, a.i).every((u) => u.marks === "" || u.base === "ا"));
group("ENGINE WRONG: the pronoun's long vowel kept at a stop", "plain-tabii", "reference", "al-Shatibiyyah 158 and following", "the vowel of the pronoun hāʾ is not lengthened when the word is stopped on",
  (a) => a.stop && a.last && pronounEnd(a, a.i));
group("scope: natural madd, joined pronoun", "plain-tabii", "both", "al-Shatibiyyah 158-159", "the lengthened vowel of the pronoun hāʾ; the reference leaves word ends alone",
  (a) => a.row.cat === "madd_2" && !(a.stop && a.last) && pronounEnd(a, a.i) && longVowel(a, a.i) && nothingLengthens(a, a.i));
group("scope: natural madd in an opening letter", "plain-tabii", "both", "tuhfah 55-57", "two-letter names such as rā and hā", (a) => a.row.cat === "madd_2" && opening(a) && /[رهيطحى]/.test(a.units[a.i]!.base));
group("scope: natural madd at a word end", "plain-tabii", "both", "tuhfah 36-40", "a small letter at the end of a word; the reference leaves word ends alone",
  (a) => a.row.cat === "madd_2" && !pronounEnd(a, a.i) && longVowel(a, a.i) && /[\u0670\u06E5\u06E6]/.test(a.units[a.i]!.base) && a.span.end >= a.units[a.units.length - 1]!.end && nothingLengthens(a, a.i));
group("scope: natural madd on a written letter", "plain-tabii", "both", "tuhfah 36-40", "alif, wāw or yāʾ with its own vowel before it and nothing after it that lengthens; the reference marks only letters the script leaves out",
  (a) => a.row.cat === "madd_2" && !opening(a) && /[اويى]/.test(a.units[a.i]!.base) && longVowel(a, a.i) && nothingLengthens(a, a.i) && !["madd_muttasil", "madd_munfasil", "madd_6", ...(a.stop ? ["madd_246"] : [])].some((r) => says(a, r)));
group("scope: natural madd on a surfaced alif", "plain-tabii", "both", "al-Shatibiyyah (ana, qawarira and the like)", "an alif read only at a stop", (a) => a.row.cat === "madd_2" && a.stop && a.last && has(a.units[a.i], "\u06E0"));
const lastOf = (a: At) => a.stop && a.last && a.i === a.units.length - 1;
group("scope: natural madd that a stop brings back", "plain-tabii", "both", "tuhfah 36-40; the stop itself", "the last alif, left bare because the next verse begins with a connecting hamzah, or a last yāʾ whose vowel the stop drops after a kasrah",
  (a) => a.row.cat === "madd_2" && lastOf(a) && ((a.units[a.i]!.base === "ى" && a.units[a.i]!.marks === "" && has(a.units[a.i - 1], VOWEL.fatha)) ||
    (/[يى]/.test(a.units[a.i]!.base) && a.units[a.i]!.marks === VOWEL.fatha && has(a.units[a.i - 1], VOWEL.kasra) && !has(a.units[a.i - 1], SHADDA))));
group("scope: alif read only at a stop", "plain-tabii", "both", "the sign itself (U+06E0)", "silent in joining; the reference has no label for it", (a) => a.row.cat === "silent" && has(a.units[a.i], "\u06E0"));
group("R-007 between the names of the opening letters", "fawatih", "ghunna", "tuhfah 7-16", "the nūn that ends ʿayn or sīn meets the next name or word; the reference marks only written letters",
  (a) => opening(a) && /[عس]/.test(a.units[a.i]!.base));

// ---- run ----
mkdirSync("reports", { recursive: true });
const md: string[] = ["# Every difference between ghunna and the cpfair annotation set", "",
  "Written by `npx tsx tools/compare/differences.ts`. Each difference is one row, put in a group by a test on the letters of its own word.",
  "A row that fits no group makes the script fail. \"Joined\" is reading on past the verse end, \"stopped\" is a stop at it.", ""];
let bad = 0;
const places: string[] = [];
for (const stop of [false, true]) {
  const { rows, verses } = match(stop);
  const cps = new Map<string, string[]>();
  const count = new Map<string, { g: Group; n: number; words: Set<string>; sources: Set<string> }>();
  const tsv = ["place\tword\tcategory\tkind\tghunna\treference\tright\tgroup\tsource"];
  let same = 0, lost = 0;
  for (const r of rows) {
    if (r.verdict === "exact") { same++; continue; }
    const verse = verses.get(r.key)!;
    if (!cps.has(r.key)) cps.set(r.key, [...verse.text]);
    const a = at(r, verse, cps.get(r.key)!, stop);
    const fits = G.filter((g) => g.test(a));
    if (fits.length !== 1) { lost++; if (lost <= 60) console.error(`${stop ? "stop" : "join"} ${r.key} ${a.word} ${r.cat} ${r.verdict} ${JSON.stringify(r.engine)} ${JSON.stringify(r.reference)}: ${fits.length ? fits.map((g) => g.id).join(" + ") : "fits no group"}`); continue; }
    const g = fits[0]!;
    const c = count.get(g.id) ?? { g, n: 0, words: new Set<string>(), sources: new Set<string>() };
    c.n++; c.words.add(a.word); c.sources.add(g.source); count.set(g.id, c);
    const slice = (s?: Span) => (s ? cps.get(r.key)!.slice(s.start, s.end).join("") : "");
    tsv.push([r.key, a.word, r.cat, r.verdict, slice(r.engine), slice(r.reference), g.right, g.id, g.source].join("\t"));
    if (stop && (r.verdict === "engine-only" || r.verdict === "reference-only")) places.push(`| ${r.key} | ${a.word} | ${r.verdict === "reference-only" ? r.cat : "nothing under this name"} | ${r.verdict === "engine-only" ? r.cat : "not this"} | ${g.right} | ${g.id} | ${g.source} |`);
  }
  const grouped = [...count.values()].reduce((n, c) => n + c.n, 0);
  if (same + grouped + lost !== rows.length) throw new Error("the totals do not add up");
  const wrong = [...count.values()].filter((c) => c.g.right === "reference").reduce((n, c) => n + c.n, 0);
  bad += lost + wrong;
  console.log(`${stop ? "stopped" : "joined"}: ${rows.length} spans, ${same} identical, ${grouped} in a group, ${lost} in none, ${wrong} where the engine is wrong`);
  md.push(`## ${stop ? "Stopped" : "Joined"}`, "", `${rows.length} spans: ${same} identical on both sides, ${grouped} different, each in one group.`, "",
    "| group | spans | different words | who is right | what differs | source |", "|---|---|---|---|---|---|",
    ...[...count.values()].sort((x, y) => (x.g.id < y.g.id ? -1 : 1)).map((c) => `| ${c.g.id} | ${c.n} | ${c.words.size} | ${c.g.right === "both" ? "both; not a disagreement" : c.g.right} | ${G.find((g) => g.id === c.g.id && g.title)?.title ?? ""} | ${[...c.sources].join("; ")} |`), "");
  writeFileSync(`reports/differences-${stop ? "stopped" : "joined"}.tsv`, tsv.join("\n") + "\n");
}
md.push("## Every span that only one side has", "", "Taken from the stopped reading.", "", "| place | word | reference | ghunna | right | group | source |", "|---|---|---|---|---|---|---|", ...places, "");
writeFileSync("reports/differences.md", md.join("\n"));
if (bad) { console.error(`${bad} spans have no group, or the engine is wrong there`); process.exit(1); }
