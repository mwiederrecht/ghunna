/** The core must carry the other recitations by tables and parameters. Each
 * block builds the smallest profile for one trait of a reader and checks it
 * against the poem; none of them is a complete recitation. */
import { describe, expect, it } from "vitest";
import { ALEF_MAKSURA, BEH, DAGGER_ALIF, HEH, KAF, LAM, MEEM, QAF, REH, SAD, TEH, YEH } from "../src/chars.js";
import { QALUN, type RiwayahParams } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateWithProfile, recitationOutput, type SharedAnnotateOptions, type SharedProfile } from "../src/riwayat/common/core.js";
import { greatMergerRules, withGreatMergers, type GreatMergerPolicy } from "../src/riwayat/common/great-merger.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { inclinationRules, withInclinations, type InclinationPolicy } from "../src/riwayat/common/inclination.js";
import { HAFS_MERGER_PAIRS } from "../src/riwayat/common/mergers.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { mimJamRules, withMimJam } from "../src/riwayat/common/mim-jam.js";
import { openingReading } from "../src/riwayat/common/opening-reading.js";
import { PRONOMINAL_MIM } from "../src/riwayat/common/plural-mim.js";
import { isPronominalHa } from "../src/riwayat/common/pronominal-ha.js";
import { PLAIN_EXCEPTIONS } from "../src/riwayat/common/resolve-word.js";
import { stopPerformance } from "../src/riwayat/common/stop-performance.js";
import { wordReader, type ReaderTables } from "../src/riwayat/common/word-reader.js";
import type { ReadingPass, RulePass } from "../src/riwayat/common/phonology.js";

// A neutral parameter set; the traits under test are set in each profile.
const { mimJam: _mim, tawrah: _tawrah, ...NEUTRAL } = QALUN;
const params = (change: Partial<RiwayahParams>): RiwayahParams => ({ ...NEUTRAL, id: "test", ...change });
function reader(tables: Partial<ReaderTables>, transforms: readonly ReadingPass[], passes: readonly RulePass[] = [], riwayah = params({})) {
  const profile: SharedProfile = { inputProfile: "kfgqpc",
    read: wordReader({ params: riwayah, words: [], families: [], exceptions: PLAIN_EXCEPTIONS, haPolicy: () => ({ isKinayah: isPronominalHa }), ...tables }),
    transforms: [...transforms, stopPerformance, (reading, chosen) => withMergerPartners(reading, HAFS_MERGER_PAIRS, chosen)],
    ...recitationOutput(HAFS_MERGER_PAIRS, passes) };
  return (text: string, lexical: string, opts: SharedAnnotateOptions = {}, following?: [string, string]) => {
    const verse = tokenize(text, { profile: "kfgqpc" });
    return annotateWithProfile(verse, { alignedSourceWords: tokenize(lexical).words, riwayah, verseRef: { surah: 2, ayah: 2 }, ...opts,
      ...(following ? { followingText: following[0], alignedFollowingWords: tokenize(following[1]).words } : {}) }, profile)
      .map((a) => ({ ...a, text: [...text].slice(...a.range).join("") }));
  };
}

describe("the great merger of al-Sūsī (116–157)", () => {
  const policy: GreatMergerPolicy = ({ first, second, acrossWords, afterSoundSakin }) => {
    if (first.base === second.base && acrossWords) return "idgham-mithlayn"; // 118
    if (first.base === LAM && second.base === REH && acrossWords) return { rule: "idgham-mutaqaribayn", poemLines: [150, 151] };
    if (first.base === QAF && second.base === KAF && !afterSoundSakin) return { rule: "idgham-mutaqaribayn", poemLines: [132, 133, 134] };
    if (first.base === MEEM && second.base === BEH && acrossWords && !afterSoundSakin) return { rule: "hidden", poemLines: [152] };
    return undefined;
  };
  const susi = (change: Partial<RiwayahParams> = {}) => reader({}, [(reading, chosen) => withGreatMergers(reading, policy, chosen)], [], params(change));

  it("merges a moving letter and offers two, four and six counts on the long vowel before it", () => {
    for (const maddArid of [2, 4, 6] as const) {
      const result = susi({ maddArid })("قَالَ رَبِّ", "قَالَ رَبِّ");
      expect(result).toContainEqual(expect.objectContaining({ rule: "idgham-riwayah", idghamFamily: "mutaqaribayn", text: "لَ رَ", wajh: { selected: "sukun", options: ["sukun"] } }));
      expect(result).toContainEqual(expect.objectContaining({ rule: "madd-arid-lissukun", counts: maddArid,
        wajh: { selected: `${maddArid} ḥarakāt`, options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] } }));
    }
  });
  it("gives ishmām and rawm by the vowel, and neither between the lip letters (155)", () => {
    expect(susi()("يَقُولُ رَبَّنَا", "يَقُولُ رَبَّنَا").find((a) => a.rule === "idgham-riwayah")?.wajh).toEqual({ selected: "sukun", options: ["sukun", "ishmam", "rawm"] });
    expect(susi()("كَمَثَلِ رِيحٖ", "كَمَثَلِ رِيحٍ").find((a) => a.rule === "idgham-riwayah")?.wajh).toEqual({ selected: "sukun", options: ["sukun", "rawm"] });
    expect(susi()("يَعْلَمُ مَا", "يَعْلَمُ مَا").find((a) => a.rule === "idgham-mithlayn")?.wajh).toEqual({ selected: "sukun", options: ["sukun"] });
    // Rawm is no merger, so nothing is left for the long vowel to rest on.
    const rawm = susi({ greatMergerVowel: "rawm", maddArid: 6 })("يَقُولُ رَبَّنَا", "يَقُولُ رَبَّنَا");
    expect(rawm.find((a) => a.rule === "idgham-riwayah")?.wajh?.selected).toBe("rawm");
    expect(rawm.some((a) => a.rule === "madd-arid-lissukun")).toBe(false);
  });
  it("prefers rawm after a sound sākin (156)", () => {
    // 157 gives al-ʿilmi mā and al-ʿafwa wa-ʾmur as examples of this very rule,
    // so neither the lips nor the fatḥah takes the shortened vowel away here.
    expect(susi()("مِنَ اَ۬لْعِلْمِ مَا", "مِنَ ٱلْعِلْمِ مَا").find((a) => a.text.startsWith("مِ مَ"))?.wajh?.options).toEqual(["rawm", "sukun"]);
    expect(susi()("خُذِ اِ۬لْعَفْوَ وَأْمُرْ", "خُذِ ٱلْعَفْوَ وَأْمُرْ").find((a) => a.rule === "idgham-mithlayn")?.wajh?.options).toEqual(["rawm", "sukun"]);
    expect(susi()("شَهْرُ رَمَضَانَ", "شَهْرُ رَمَضَانَ").find((a) => a.rule === "idgham-mithlayn")?.wajh).toEqual({ selected: "rawm", options: ["rawm", "sukun", "ishmam"] });
  });
  it("hides a moving mīm before bāʾ and merges qāf into kāf inside a word", () => {
    expect(susi()("أَعْلَمُ بِكُمْ", "أَعْلَمُ بِكُمْ")).toContainEqual(expect.objectContaining({ rule: "ikhfa-shafawi", text: "مُ بِ", citation: { text: "shatibiyyah", lines: [152] } }));
    const inside = susi()("خَلَقَكُمْ", "خَلَقَكُمْ");
    expect(inside).toContainEqual(expect.objectContaining({ rule: "idgham-riwayah", citation: { text: "shatibiyyah", lines: [132, 133, 134] } }));
    expect(inside.some((a) => a.rule === "tafkhim-istila" && a.text.startsWith("ق"))).toBe(false);
  });
  it("keeps both ways of a word that is also transmitted without the merger", () => {
    const both: GreatMergerPolicy = ({ acrossWords }) => acrossWords ? { rule: "idgham-mithlayn", poemLines: [123, 124], twoWays: true } : undefined;
    const read = (change: Partial<RiwayahParams>) => reader({}, [(reading, chosen) => withGreatMergers(reading, both, chosen)], [], params(change))("يَبْتَغِ غَيْرَ", "يَبْتَغِ غَيْرَ");
    expect(read({}).find((a) => a.rule === "idgham-mithlayn")?.wajh).toEqual({ selected: "sukun", options: ["sukun", "rawm", "izhar"] });
    const clear = read({ greatMergerNamed: "izhar" });
    expect(clear.find((a) => a.rule === "izhar-riwayah")?.wajh?.selected).toBe("izhar");
    expect(clear.some((a) => a.rule === "idgham-mithlayn")).toBe(false);
  });
  it("merges across the verse edge, is undone by a stop, and needs no printed vowel", () => {
    const read = susi();
    const joined = read("اِ۬لرَّحِيمِ", "ٱلرَّحِيمِ", {}, ["مَلِكِ", "مَلِكِ"]);
    expect(joined).toContainEqual(expect.objectContaining({ rule: "idgham-mithlayn", text: "مِ" }));
    expect(read("اِ۬لرَّحِيمِ", "ٱلرَّحِيمِ", { mode: "stop" }).some((a) => a.rule === "idgham-mithlayn")).toBe(false);
    // The Sūsī edition leaves the merged letter bare; the lexical word has it.
    expect(read("يَعۡلَم مَا", "يَعْلَمُ مَا")).toContainEqual(expect.objectContaining({ rule: "idgham-mithlayn" }));
  });
});

describe("the vowel before waṣl of Abū ʿAmr (495–497)", () => {
  const read = reader({}, [], [], params({ waslSakinVowel: "qul-aw-damma" }));
  const joined = (text: string) => read(text, text).filter((a) => a.rule === "lam-jalalah-tafkhim" || a.rule === "lam-jalalah-tarqiq").map((a) => a.rule);
  it("has ḍammah in qul and aw before a start with ḍammah, and kasrah in the others", () => {
    const reading = (text: string) => { const verse = tokenize(text); const read = wordReader({ params: params({ waslSakinVowel: "qul-aw-damma" }), words: [], families: [], exceptions: PLAIN_EXCEPTIONS, haPolicy: () => ({ isKinayah: isPronominalHa }) });
      return read(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { alignedSourceWords: verse.words }).items.filter((i) => i.kind === "vowel" && i.origin.word === 0).at(-1); };
    expect(reading("قُلِ ٱدْعُوا۟")).toMatchObject({ vowel: "damma" });
    expect(reading("أَوِ ٱخْرُجُوا۟")).toMatchObject({ vowel: "damma" });
    expect(reading("قُلِ ٱللَّهُ")).toMatchObject({ vowel: "kasra" });
    expect(reading("مَنِ ٱضْطُرَّ")).toMatchObject({ vowel: "kasra" });
  });
  it("leaves the light lām of the Name after kasrah", () => expect(joined("قُلِ ٱللَّهُ")).toEqual(["lam-jalalah-tarqiq"]));
});

describe("the ṣilah of Ibn Kathīr (111, 159)", () => {
  const ibnKathir = reader({}, [
    (reading, chosen) => withMimJam(reading, { ...chosen, mimJam: "sila" }, { ...PRONOMINAL_MIM, options: ["sila"] }),
    (reading) => withHaKinayah(reading, { isKinayah: isPronominalHa, linkAfterSakin: true }),
  ], [mimJamRules, haKinayahRules], params({ maddMunfasil: 2, maddMunfasilOptions: [2] }));

  it("links the pronoun after a sākin before a moving letter only", () => {
    for (const [text, lexical, vowel] of [["فِيهِۦ هُدىٗ", "فِيهِ هُدًى", "ۦ"], ["مِنۡهُۥ ءَايَٰتٌ", "مِنْهُ ءَايَٰتٌ", "ۥ"]] as const) {
      const result = ibnKathir(text, lexical);
      expect(result, text).toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
      expect(result.some((a) => /^madd-(tabii|munfasil)$/u.test(a.rule) && a.text.startsWith(vowel)), text).toBe(true);
    }
    expect(ibnKathir("مِنۡهُ ٱلۡأَنۡهَٰرُ", "مِنْهُ ٱلْأَنْهَٰرُ").some((a) => a.rule === "sila-ha-kinayah")).toBe(false);
  });
  it("links the plural mīm as his only way, and drops the link at a stop", () => {
    const result = ibnKathir("عَلَيۡهِمُۥ غَيۡرِ", "عَلَيْهِمْ غَيْرِ");
    expect(result).toContainEqual(expect.objectContaining({ rule: "sila-mim-jam", wajh: { selected: "sila", options: ["sila"] } }));
    expect(result.some((a) => a.rule === "madd-tabii" && a.text === "ۥ")).toBe(true);
    expect(ibnKathir("عَلَيۡهِمُۥ غَيۡرِ", "عَلَيْهِمْ غَيْرِ", { stopAt: 0 }).some((a) => a.rule === "sila-mim-jam")).toBe(false);
  });
});

describe("the inclinations of Abū ʿAmr (311–316)", () => {
  // Alif after rāʾ in full imālah, the fuʿlā pattern in taqlīl.
  const policy: InclinationPolicy = (vowel, reading) => {
    if (vowel.vowel !== "fatha" || vowel.length !== "long") return undefined;
    const before = reading.items.filter((item) => item.kind === "consonant" && item.origin.word === vowel.origin.word && item.origin.letter < vowel.origin.letter).at(-1);
    if (before?.kind !== "consonant") return undefined;
    return before.base === REH ? { rule: "imala-kubra", selected: "imala", options: ["imala"], poemLines: [311] } :
      { rule: "taqlil", selected: "taqlil", options: ["taqlil"], poemLines: [316] };
  };
  const abuAmr = reader({}, [(reading) => withInclinations(reading, policy)], [inclinationRules]);
  it("inclines from the lexical vowel where the edition prints a dot instead", () => {
    const imala = abuAmr("ذِكۡر۪ىٰ", "ذِكْرَىٰ"), taqlil = abuAmr("مُوسۭيٰ", "مُوسَىٰ");
    expect(imala).toContainEqual(expect.objectContaining({ rule: "imala-kubra", wajh: { selected: "imala", options: ["imala"] } }));
    expect(imala).toContainEqual(expect.objectContaining({ rule: "ra-tarqiq" }));
    expect(imala.some((a) => a.rule === "ra-tafkhim")).toBe(false);
    expect(taqlil).toContainEqual(expect.objectContaining({ rule: "taqlil" }));
  });
  it("gives the plural mīm kasrah before waṣl after a kasrah (113–114)", () => {
    let vowel: string | undefined;
    const read = reader({}, [(reading, chosen) => withMimJam(reading, chosen, { ...PRONOMINAL_MIM, options: ["sukun"], junctionVowel: () => "kasra" }),
      (reading) => { vowel = reading.items.flatMap((item) => item.kind === "vowel" && item.origin.word === 0 ? [item.vowel] : []).at(-1); return reading; }], [mimJamRules]);
    const result = read("عَلَيۡهِمِ اِ۬لۡقِتَالُ", "عَلَيْهِمُ ٱلْقِتَالُ");
    expect(vowel).toBe("kasra");
    expect(result.some((a) => a.rule === "sila-mim-jam")).toBe(false);
  });
});

describe("the doubled tāʾ of al-Bazzī (526–535)", () => {
  const isTayammamu = (word: readonly { base: number }[]) => word[0]?.base === TEH && word[1]?.base === YEH;
  const isTalahha = (word: readonly { base: number }[]) => word[0]?.base === TEH && word[1]?.base === LAM && word[2]?.base === HEH;
  const bazzi = reader({ families: [{ edits: (target, _source, { start }) => !start && (isTayammamu(target) || isTalahha(target)) ? [{ index: 0, vowel: "fatha", shadda: true }] : undefined }] },
    [(reading) => withHaKinayah(reading, { isKinayah: isPronominalHa, linkAfterSakin: true, treatment: () => "sila" })], [haKinayahRules], params({ maddMunfasil: 2, maddMunfasilOptions: [2] }));
  it("lengthens the vowel before it fully in connection, and is single at a start", () => {
    expect(bazzi("وَلَا تَّيَمَّمُواْ", "وَلَا تَيَمَّمُوا۟")).toContainEqual(expect.objectContaining({ rule: "madd-lazim-kalimi-muthaqqal", counts: 6 }));
    const started = bazzi("وَلَا تَّيَمَّمُواْ", "وَلَا تَيَمَّمُوا۟", { stopAt: 0 });
    expect(started.some((a) => a.rule.startsWith("madd-lazim"))).toBe(false);
  });
  it("keeps the ṣilah before it (533)", () => {
    const result = bazzi("عَنۡهُۥ تَّلَهَّىٰ", "عَنْهُ تَلَهَّىٰ");
    expect(result).toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-lazim-kalimi-muthaqqal", counts: 6 }));
  });
});

describe("Shuʿbah's opening letters (281, 738–740)", () => {
  const opening = reader({ words: [({ ref, index, positions }) => ref?.ayah === 1 && index === 0 ? { items: openingReading(positions.map((p) => ({ ...p, vowel: null, shadda: false, silent: null }))) } : undefined] },
    [(reading) => withInclinations(reading, (vowel, r) => {
      const letter = vowel.opening && vowel.length === "long" ? [...r.text][vowel.origin.range[0]]!.codePointAt(0) : undefined;
      return letter === YEH || letter === HEH || letter === REH ? { rule: "imala-kubra", selected: "imala", options: ["imala"], poemLines: [738, 739] } : undefined;
    })], [inclinationRules], params({ noonYasin: "idgham", saadDhikr: "idgham" }));
  it("inclines the letter names and merges the nūn of yāʾ sīn", () => {
    const yasin = opening("يسٓ وَٱلۡقُرۡءَانِ", "يسٓ وَٱلْقُرْءَانِ", { verseRef: { surah: 36, ayah: 1 } });
    expect(yasin).toContainEqual(expect.objectContaining({ rule: "imala-kubra", text: "ي" }));
    expect(yasin).toContainEqual(expect.objectContaining({ rule: "idgham-bighunnah", text: "سٓ وَ" }));
  });
  it("merges the dāl of ṣād into dhikr where a reader does (282)", () => {
    const maryam = opening("كٓهيعٓصٓ ذِكۡرُ", "كٓهيعٓصٓ ذِكْرُ", { verseRef: { surah: 19, ayah: 1 } });
    expect(maryam).toContainEqual(expect.objectContaining({ rule: "idgham-riwayah", idghamFamily: "mutajanisayn", citation: { text: "shatibiyyah", lines: [282] } }));
  });
});

describe("a sākin hamzah read as a madd letter (216–221)", () => {
  it("is one edit in a table and gives the long vowel", () => {
    let sounds = "";
    const read = reader({ families: [{ edits: (_target, source) => {
      const index = source.letters.findIndex((letter, i) => i > 0 && letter.base === 0x0624 && !letter.vowel);
      return index < 0 ? undefined : [{ index, role: "hamza-replaced" }];
    } }] }, [(reading) => { sounds = reading.items.map((item) => item.kind === "vowel" ? `${item.vowel}:${item.length}` : item.kind).join(" "); return reading; }]);
    const result = read("يُومِنُ", "يُؤْمِنُ");
    expect(sounds).toContain("damma:short hamzah damma:long");
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-tabii", text: "و" }));
  });
});
