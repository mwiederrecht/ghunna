import type { Annotation, TransmittedReading } from "../../annotation.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";

type Source = TransmittedReading["source"];
type Way = Pick<TransmittedReading, "source" | "conditions">;

const poem = (...lines: number[]): Source => ({ work: "shatibiyyah", lines });
const wafi = (location: string): Source => ({ work: "al-Wāfī", location: `on ${location}` });
const nashr = (location: string): Source => ({ work: "al-Nashr", location });
const budur: Source = { work: "al-Budūr al-Zāhirah", location: "Yūnus, 10:51" };
const way = (reading: string, source: Source, conditions?: string): TransmittedReading =>
  ({ reading, source, ...(conditions ? { conditions } : {}) });

// Al-Qāḍī's pairing of the global lengths and inclinations.
const BADAL: Record<number, string> = {
  2: "with fatḥ of the yāʾ words and four counts of līn, in al-Qāḍī's pairing",
  4: "with taqlīl of the yāʾ words and four counts of līn, in al-Qāḍī's pairing",
  6: "with either reading of the yāʾ words and either length of līn, in al-Qāḍī's pairing",
};

/** The interrogative āl-āna: the length of its first alif with the second. */
function alanWays(stopped: boolean): TransmittedReading[] {
  const ghayth = { work: "Ghayth al-Nafʿ", location: stopped ? "Yūnus, pp. 291–293" : "Yūnus, pp. 293–295" };
  const ways: TransmittedReading[] = [];
  for (const first of ["ibdal-2", "ibdal-6", "tashil"]) for (const second of [2, 4, 6])
    if (stopped || first !== "ibdal-2" || second === 2) ways.push(way(`${first} / ${second} ḥarakāt`, budur,
      stopped ? "at a stop; the second length is ʿāriḍ" : "in connection; the second length is on the lām's vowel"));
  for (const second of stopped ? [2, 4, 6] : [2, 4]) ways.push(way(`ibdal-4 / ${second} ḥarakāt`, ghayth, stopped ?
    "at a stop, when the replacement is counted as an obligatory badal; restricted after a badal of six counts" :
    "in isolation, when the replacement is counted as an obligatory badal; not in al-Budūr's list"));
  return ways;
}

/** Sources of the individual options of a rule, keyed by a poem line that
 * identifies the ruling within the annotation's citation. */
const OPTION_WAYS: readonly { rules: readonly string[]; line: number; ways: Record<string, Way> }[] = [
  { rules: ["ra-tafkhim", "ra-tarqiq"], line: 346, ways: {
    tafkhim: { source: poem(346), conditions: "the reading of most authorities; joins with every badal length" },
    tarqiq: { source: poem(343, 346), conditions: "not joined to an earlier badal of four counts, in al-Qāḍī's pairing" } } },
  { rules: ["ra-tafkhim", "ra-tarqiq"], line: 347, ways: {
    tafkhim: { source: poem(347), conditions: "accepted by some transmitters" },
    tarqiq: { source: poem(343, 347), conditions: "the general rule after a sākin yāʾ" } } },
  { rules: ["ra-tafkhim", "ra-tarqiq"], line: 351, ways: {
    tarqiq: { source: poem(349, 351), conditions: "the kasrah of the qāf weakens its heaviness" },
    tafkhim: { source: poem(350, 351), conditions: "the qāf after the rāʾ is an istiʿlāʾ letter" } } },
  { rules: ["ra-tafkhim", "ra-tarqiq"], line: 357, ways: {
    tafkhim: { source: wafi("355–357"), conditions: "at a stop with sukūn; preferred in Miṣr" },
    tarqiq: { source: wafi("355–357"), conditions: "at a stop with sukūn; preferred in al-qiṭr" } } },
  { rules: ["ra-tarqiq", "ra-tafkhim", "taqlil", "fath-ra"], line: 314, ways: {
    fath: { source: poem(314), conditions: "arākahum; the rāʾ is heavy with it" },
    taqlil: { source: poem(314), conditions: "arākahum; the rāʾ is light with it" } } },
  { rules: ["taqlil", "fath-ra"], line: 325, ways: {
    taqlil: { source: poem(324, 325) }, fath: { source: poem(325) } } },
  { rules: ["lam-taghliz", "lam-tarqiq"], line: 361, ways: {
    taghliz: { source: poem(361), conditions: "the preferred reading" }, tarqiq: { source: poem(361) } } },
  { rules: ["dhawat-al-ya"], line: 361, ways: {
    fath: { source: poem(361, 362), conditions: "with heavy lām" }, taqlil: { source: poem(361, 362), conditions: "with light lām" } } },
  { rules: ["ya-idafah"], line: 413, ways: {
    sukun: { source: poem(413), conditions: "with six counts on the alif before it" },
    fath: { source: poem(413), conditions: "with two counts on the alif before it in connection" } } },
  { rules: ["idgham-bighunnah", "izhar-mutlaq"], line: 281, ways: { idgham: { source: poem(281) }, izhar: { source: poem(281) } } },
  { rules: ["idgham-riwayah"], line: 140, ways: {
    complete: { source: wafi("139–140"), conditions: "the better known way" },
    partial: { source: wafi("139–140"), conditions: "the heaviness of the qāf is kept" } } },
  { rules: ["madd-lazim-harfi-mukhaffaf"], line: 178, ways: { // the opening mīm of Āl ʿImrān
    "6 ḥarakāt": { source: wafi("177–178"), conditions: "joined to Allāh, counting the original sukūn of the mīm" },
    "2 ḥarakāt": { source: wafi("177–178"), conditions: "joined to Allāh, counting its temporary vowel" } } },
  { rules: ["madd-lazim-harfi-mukhaffaf"], line: 226, ways: { // the opening mīm of al-ʿAnkabūt
    "6 ḥarakāt": { source: wafi("177–178"), conditions: "joined to aḥasiba, counting the original sukūn of the mīm" },
    "2 ḥarakāt": { source: wafi("177–178"), conditions: "joined to aḥasiba, counting the vowel transferred to it" } } },
  { rules: ["madd-lazim-harfi-mukhaffaf"], line: 177, ways: {
    "6 ḥarakāt": { source: poem(177), conditions: "the length the poem prefers for ʿayn" }, "4 ḥarakāt": { source: poem(177) } } },
  { rules: ["madd-lin"], line: 181, ways: {
    "qasr (unextended)": { source: poem(181), conditions: "at a stop before a letter other than hamzah" },
    "4 ḥarakāt": { source: poem(179, 180), conditions: "at a stop before a letter other than hamzah" },
    "6 ḥarakāt": { source: poem(179, 180), conditions: "at a stop before a letter other than hamzah" } } },
  { rules: ["surah-boundary"], line: 105, ways: {
    waqf: { source: wafi("107"), conditions: "without basmalah" }, sakt: { source: wafi("107"), conditions: "without basmalah" },
    wasl: { source: wafi("107"), conditions: "without basmalah" } } },
  { rules: ["surah-boundary"], line: 101, ways: {
    sakt: { source: poem(101, 103), conditions: "without basmalah and without taking breath; the chosen way" },
    wasl: { source: poem(101), conditions: "without basmalah" },
    basmalah: { source: poem(102, 107), conditions: "three ways: stop on the end and on the basmalah, stop on the end and join the basmalah to the next sūrah, or join all; never join it to the end and stop on it" } } },
  { rules: ["naql", "hamzat-wasl"], line: 233, ways: {
    "hamzat-wasl": { source: poem(233), conditions: "at a fresh start, not counting the transferred vowel" },
    lam: { source: poem(233), conditions: "at a fresh start, counting the transferred vowel" } } },
  { rules: ["hamzat-wasl"], line: 174, ways: { // al-ism, 49:11
    "hamzat-wasl": { source: { work: "al-Budūr al-Zāhirah", location: "al-Ḥujurāt, 49:11" }, conditions: "at a fresh start; a-lismu, preferred in al-Nashr I, p. 416" },
    lam: { source: { work: "al-Budūr al-Zāhirah", location: "al-Ḥujurāt, 49:11" }, conditions: "at a fresh start; lismu" } } },
  { rules: ["waqf-vowel", "rawm", "ishmam"], line: 367, ways: {
    sukun: { source: poem(365) },
    rawm: { source: poem(368, 370), conditions: "on an original ḍammah or kasrah" },
    ishmam: { source: poem(369, 370), conditions: "on an original ḍammah" },
    "rawm (allow-all)": { source: poem(375), conditions: "on the opinion that allows it for the pronoun after every sound" },
    "ishmam (allow-all)": { source: poem(375), conditions: "on the opinion that allows it for the pronoun after every sound" } } },
  { rules: ["taamanna"], line: 773, ways: {
    ikhtilas: { source: poem(773), conditions: "the reading of most authorities and the one al-Dānī prefers (al-Taysīr, p. 127)" },
    ishmam: { source: poem(774), conditions: "Ibn al-Jazarī’s choice, with full merging (al-Nashr I, p. 304)" } } },
];

const TWO_HAMZAH_RULES = ["hamzatayn-kalima", "hamzatayn-kalimatayn", "tashil-hamzah", "ibdal-hamzah", "madd-tabii", "madd-muttasil",
  "madd-lazim-kalimi-mukhaffaf", "madd-lazim-kalimi-muthaqqal"];

/** The derivation of a lām whose weight follows the inclination after it. */
const PAIRED_LAM = /al-Qāḍī pairs them with badal/;

/** Where the treatments of a changed hamzah are stated. */
function hamzahWay(option: string, lines: readonly number[], options: readonly string[]): Way | undefined {
  const has = (n: number) => lines.includes(n);
  if (has(966)) return option === "ibdal-6" ? { source: poem(966), conditions: "at a stop" } :
    option.startsWith("rawm") ? { source: wafi("965–966"), conditions: "at a stop with rawm" } :
      { source: poem(208, 966), conditions: "in connection" };
  if (has(185)) return { source: { work: "Ghayth al-Nafʿ", location: "Fuṣṣilat, 41:43" } };
  if (has(559)) return { source: poem(559, 560) };
  if (has(638) && options.includes("ibdal-dani")) return { source: wafi("183–184"),
    conditions: option === "tashil" ? "at a stop" : "at a stop, reported from al-Dānī, with four counts on the yāʾ" };
  if (has(192)) return { source: poem(192, 193), ...(option === "ibdal" ? { conditions: "preferred for every reader" } : {}) };
  if (has(212) && options.includes("ibdal-waw")) return option === "tashil" ?
    { source: poem(211), conditions: "nearer to analogy; the reading of most later authorities (al-Nashr I, p. 388)" } :
    { source: poem(212), conditions: "the reading of most early authorities" };
  if (has(206)) return option === "tashil" ? { source: poem(206) } : option === "ibdal-ya" ? { source: poem(207) } :
    option === "ibdal" ? { source: poem(206) } : { source: wafi("206–207"), conditions: option === "ibdal-6" ?
      "counting the original sukūn of the next letter" : "counting the temporary vowel of the next letter" };
  if (has(183)) return { source: has(638) ? poem(183, 184, 638) : poem(183, 184) };
  return undefined;
}

/** Name the source of every transmitted way of an annotation. The selected
 * reading and the filtered wajh stay as they are. */
export function transmittedReadings(annotations: Annotation[], verse: TokenizedVerse, opts: AnnotateOptions): void {
  for (const a of annotations) {
    // A rule's own, site-specific evidence takes precedence.
    if (a.transmittedReadings !== undefined) continue;
    const readings = waysOf(a, verse, opts);
    if (readings?.length) a.transmittedReadings = readings;
  }
}

function waysOf(a: Annotation, verse: TokenizedVerse, opts: AnnotateOptions): TransmittedReading[] | undefined {
  const lines = a.citation.lines;
  let options = a.wajh?.options ?? [];
  if ((a.rule === "izhar-riwayah" || a.rule === "naql") && lines.includes(234) && a.tahrirat?.includes("234"))
    return [way("sukun", poem(234), "with sakt at māliyah halaka; the sounder way"), way("naql", poem(234), "with idghām at māliyah halaka")];
  if ((a.rule === "sakt" || a.rule === "idgham-mithlayn") && a.tahrirat?.includes("234"))
    return [way("sakt", wafi("234"), "with sukūn at kitābiyah innī"), way("idgham", wafi("234"), "with naql at kitābiyah innī")];
  if (a.rule === "hamzatayn-kalima" && lines.includes(193) && lines.includes(174)) {
    const word = verse.words.find(w => w.start <= a.range[0] && a.range[1] <= w.end);
    return alanWays(!!word && (opts.stopAt === word.index || word.index === verse.words.length - 1 && opts.mode === "stop"));
  }
  if (a.rule === "madd-badal" && lines.includes(193)) return [
    way("2 ḥarakāt", poem(174), "with every treatment of the first hamzah"),
    way("4 ḥarakāt", budur, "with six counts or tashīl of the first hamzah; Ghayth adds four counts"),
    way("6 ḥarakāt", budur, "with six counts or tashīl of the first hamzah")];
  if (a.rule === "hamzatayn-kalimatayn" && lines.includes(206) && options.some(x => x.startsWith("ibdal-")) && lines.includes(171)) return [ // jāʾa āli
    ...[2, 4, 6].map(n => way(`tashil-${n}`, wafi("206–207"), `the badal after it has this length, equal to an earlier badal in al-Qāḍī's pairing`)),
    way("ibdal-2", wafi("206–207")), way("ibdal-6", wafi("206–207"))];
  if (a.rule === "madd-badal" && options.includes("qasr-only") && options.includes("three-lengths")) return [
    way("qasr-only", poem(174, 175), "for those who except ʿādan al-ūlā"), way("three-lengths", poem(171, 172), "2, 4 or 6, for those who do not except it")];
  if (a.rule === "madd-badal" && a.derivation.includes("Ibn Barrī 79"))
    return [way("2 ḥarakāt", nashr("I, p. 340"), "al-Dānī and al-Wāfī report consensus for qaṣr")];
  if (a.rule === "madd-badal" && a.tahrirat) return [2, 4, 6].map(n => way(`${n} ḥarakāt`, poem(171, 172), BADAL[n]));
  if (a.rule === "madd-arid-lissukun") return [
    way("2 ḥarakāt", wafi("176"), "at a stop with sukūn; not on or after a joined badal of four or six counts (al-Nashr I, p. 361; al-Qāḍī)"),
    way("4 ḥarakāt", poem(176), "at a stop with sukūn; not on or after a joined badal of six counts (al-Nashr I, p. 361; al-Qāḍī)"),
    way("6 ḥarakāt", poem(176), "at a stop with sukūn")];
  if (a.rule === "madd-lin-mahmuz" && lines.includes(182)) return [
    way("qasr", poem(182)), way("tawassut", poem(182), "requires badal tawassuṭ")];
  if (a.rule === "madd-lin-mahmuz") return [
    way("4 ḥarakāt", poem(179, 180), "with every badal length"), way("6 ḥarakāt", poem(179, 180), "with a badal of six counts, in al-Qāḍī's pairing")];
  if ((a.rule === "lam-taghliz" || a.rule === "lam-tarqiq") && lines.includes(362) && PAIRED_LAM.test(a.derivation)) return [
    way("taghliz", poem(361, 362), "with fatḥ of the alif after it"), way("tarqiq", poem(361, 362), "with taqlīl of the alif after it")];
  if (a.rule === "dhawat-al-ya" && lines.includes(362) && PAIRED_LAM.test(a.derivation)) return [
    way("fath", poem(361, 362), "with heavy lām"), way("taqlil", poem(361, 362), "with light lām")];
  if (a.rule === "dhawat-al-ya" && (lines.includes(291) || lines.includes(300))) return [
    way("fath", poem(314), "with a badal of 2 or 6 counts, in al-Qāḍī's pairing"),
    way("taqlil", poem(314), "with a badal of 4 or 6 counts, in al-Qāḍī's pairing")];
  if (a.rule === "ra-tafkhim" && lines.includes(346)) options = ["tafkhim", "tarqiq"]; // the pairing may leave one
  if (options.length < 2) return undefined;
  if (TWO_HAMZAH_RULES.includes(a.rule)) {
    const found = options.map(option => ({ option, found: hamzahWay(option, lines, options) }));
    return found.every(x => x.found) ? found.map(x => way(x.option, x.found!.source, x.found!.conditions)) : undefined;
  }
  const entry = OPTION_WAYS.find(x => x.rules.includes(a.rule) && lines.includes(x.line) && options.every(o => x.ways[o]));
  return entry && options.map(option => way(option, entry.ways[option]!.source, entry.ways[option]!.conditions));
}
