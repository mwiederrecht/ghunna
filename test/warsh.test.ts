import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate, annotateTokens } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";
import { renderWarshMarkAudit } from "../tools/riwayat/mark-audit.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const opts = { riwayah: WARSH_AZRAQ };

describe("experimental Warsh nūn pass", () => {
  it("recognizes the five explicitly implemented cases", () => {
    const examples = [
      ["مِنْ خَيْرٍ", "izhar-halqi"],
      ["مِنْ يَّعْمَلْ", "idgham-bighunnah"],
      ["مِن رَّبِّهِمْ", "idgham-bila-ghunnah"],
      ["مِنۢ بَعْدِ", "iqlab"],
      ["مِن قَبْلِ", "ikhfa-haqiqi"],
    ];
    for (const [text, expected] of examples) {
      const result = annotate(text!, opts);
      const ann = result.find((a) => a.rule === expected);
      expect(ann).toBeDefined();
      expect(ann!.confidence).toBe("certain");
      expect(ann!.citation.text).toBe("shatibiyyah");
    }
  });

  it("does not invent cross-word idghām within a word or across a stop", () => {
    // Near miss: nūn and yāʾ are in the same word, not two words.
    expect(annotate("اَلدُّنْيَا", opts).some((a) => a.rule === "izhar-mutlaq")).toBe(true);
    expect(annotate("مِن رَّبِّهِمْ", { ...opts, stopAt: 0 }).some((a) => a.rule === "idgham-bila-ghunnah")).toBe(false);
    expect(annotate("مِن رَّبِّهِمْ", { ...opts, mode: "both" }).some((a) => a.rule === "idgham-bila-ghunnah")).toBe(true);
  });

  it("reports six counts for the supported connected-madd shape", () => {
    const results = annotate("شَآءَ", opts);
    const madd = results.find((a) => a.rule === "madd-muttasil")!;
    expect(madd.counts).toBe(6);
    expect(madd.name.english).not.toContain("4–5");
    expect(madd.citation).toEqual({ text: "shatibiyyah", lines: [168, 170] });
    expect(annotate("يَا أَيُّهَا", opts).some((a) => a.rule === "madd-muttasil")).toBe(false); // separate words
  });

  it("recognizes a narrow fixed-sukūn madd subset", () => {
    const text = "اَ۬لضَّآلِّينَ";
    const ann = annotate(text, opts).find((a) => a.rule === "madd-lazim-kalimi-muthaqqal")!;
    expect(ann.counts).toBe(6);
    expect(annotate(text, { ...opts, mode: "stop" }).some((a) => a.rule === ann.rule)).toBe(true);
    expect(annotate("فَاتَّقُواْ", opts).some((a) => a.rule === ann.rule)).toBe(false); // connective alif, not madd
    expect(annotate("اَ۬لَايَّامُ", opts).some((a) => a.rule === ann.rule)).toBe(false); // alif is a seat following naql
  });

  it("reports six counts for the supported separated-madd shape", () => {
    const text = "بِمَآ أُنزِلَ";
    expect(annotate(text, opts).find((a) => a.rule === "madd-munfasil")!.counts).toBe(6);
    expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "madd-munfasil")).toBe(false);
    expect(annotate("شَآءَ", opts).some((a) => a.rule === "madd-munfasil")).toBe(false); // same word
  });

  it("lists all three badal lengths for the supported ʾāmana family", () => {
    const text = "ءَامَنَ";
    for (const counts of [2, 4, 6] as const) {
      const ann = annotate(text, { riwayah: { ...WARSH_AZRAQ, maddBadal: counts, dhawatAlYa: counts === 4 ? "taqlil" : "fath" } }).find((a) => a.rule === "madd-badal")!;
      expect(ann.counts).toBe(counts);
      expect(ann.wajh!.options).toEqual(counts === 4 ? ["4 ḥarakāt", "6 ḥarakāt"] : ["2 ḥarakāt", "6 ḥarakāt"]);
    }
    expect(annotate("ءَآنذَرْتَهُمْ", opts).some((a) => a.rule === "madd-badal")).toBe(false); // the second hamzah is treated differently
    expect(() => annotate(text, { riwayah: { ...WARSH_AZRAQ, maddBadal: 3 as 2 } })).toThrow(RangeError);
  });

  it("exposes both lengths for the supported shayʾ case", () => {
    const text = "شَےْءٖ";
    const longOpts = { riwayah: { ...WARSH_AZRAQ, maddBadal: 6 as const, maddLinMahmuz: 6 as const } };
    const long = annotate(text, longOpts).find((a) => a.rule === "madd-lin-mahmuz")!;
    expect(long.counts).toBe(6);
    expect(long.wajh).toEqual({ selected: "6 ḥarakāt", options: ["4 ḥarakāt", "6 ḥarakāt"] });
    const short = annotate(text, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, maddLinMahmuz: 4 } }).find((a) => a.rule === "madd-lin-mahmuz")!;
    expect(short.counts).toBe(4);
    expect(annotate(text, { ...longOpts, mode: "stop" }).find((a) => a.rule === "madd-lin-mahmuz")!.wajh).toEqual(long.wajh);
    expect(annotate("شَيْنٍ", opts).some((a) => a.rule === "madd-lin-mahmuz")).toBe(false); // no hamzah
    expect(annotate("مَوْئِلاٗ", opts).some((a) => a.rule === "madd-lin-mahmuz")).toBe(false); // transmitted exception
    expect(annotate("اَ۬لْمَوْءُۥدَةُ", opts).some((a) => a.rule === "madd-lin-mahmuz")).toBe(false); // transmitted exception
    expect(() => annotate(text, { riwayah: { ...WARSH_AZRAQ, maddLinMahmuz: 2 as 4 } })).toThrow(RangeError);
  });

  it("enforces the reported sawʾāt līn–badal restriction", () => {
    const text = "سَوْءَٰتُهُمَا";
    const short = annotate(text, opts).find((a) => a.rule === "madd-lin-mahmuz")!;
    expect(short.wajh).toEqual({ selected: "qasr", options: ["qasr", "tawassut"] });
    expect(short.counts).toBeUndefined(); // no extra extension in this qasr
    const medium = annotate(text, { riwayah: { ...WARSH_AZRAQ, sawatLin: "tawassut", maddBadal: 4, dhawatAlYa: "taqlil" } });
    expect(medium.find((a) => a.rule === "madd-lin-mahmuz")!.counts).toBe(4);
    expect(medium.find((a) => a.rule === "madd-badal")!.wajh!.options).toEqual(["4 ḥarakāt"]);
    expect(() => annotate(text, { riwayah: { ...WARSH_AZRAQ, sawatLin: "tawassut", maddBadal: 2 } })).toThrow(RangeError);
    expect(() => annotate(text, { riwayah: { ...WARSH_AZRAQ, sawatLin: "tawassut", maddBadal: 6 } })).toThrow(RangeError);
    expect(annotate("سَوْءَةَ", { riwayah: { ...WARSH_AZRAQ, maddBadal: 6 } }).find((a) => a.rule === "madd-lin-mahmuz")!.wajh!.options).toEqual(["4 ḥarakāt", "6 ḥarakāt"]); // ordinary sawʾah
  });

  it("recognizes explicit tanwīn on the final consonant and on an alif seat", () => {
    expect(annotate("غِشَٰوَةٞ وَ", opts).some((a) => a.rule === "idgham-bighunnah")).toBe(true);
    expect(annotate("هُدىٗ لِّ", opts).some((a) => a.rule === "idgham-bila-ghunnah")).toBe(true);
    expect(annotate("عَظِيمٌ خَبِيرٞ", opts).some((a) => a.rule === "izhar-halqi")).toBe(true);
    expect(annotate("غِشَٰوَةٞ وَ", { ...opts, stopAt: 0 }).some((a) => a.rule === "idgham-bighunnah")).toBe(false);
  });

  it("merges word-final mīm with a following mīm when connected", () => {
    const text = "عَلَيْهِم مَّا";
    expect(annotate(text, opts).find((a) => a.rule === "idgham-shafawi")!.citation.lines).toEqual([276]);
    expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "idgham-shafawi")).toBe(false);
    expect(annotate("عَلَيْهِم بَعْدَ", opts).some((a) => a.rule === "idgham-shafawi")).toBe(false); // following bāʾ, not mīm
  });

  it("handles a narrow qalqalah subset and stop-only qalqalah", () => {
    expect(annotate("يَجْعَلُ", opts).some((a) => a.rule === "qalqalah-sughra")).toBe(true);
    expect(annotate("يَجْعَلُ", { ...opts, mode: "stop" }).some((a) => a.rule === "qalqalah-sughra")).toBe(true);
    expect(annotate("أَحَدٌ", opts).some((a) => a.rule === "qalqalah-kubra")).toBe(false);
    expect(annotate("أَحَدٌ", { ...opts, mode: "stop" }).some((a) => a.rule === "qalqalah-kubra")).toBe(true);
    expect(annotate("أَحَدٌ", { ...opts, mode: "both" }).find((a) => a.rule === "qalqalah-kubra")!.appliesIn).toBe("waqf");
    expect(annotate("قَلَبَ", opts).some((a) => a.rule === "qalqalah-sughra")).toBe(false); // no internal sukūn
  });

  it("lists stop options on the selected original-vowel words", () => {
    const text = "اِ۬لْحَمْدُ";
    expect(annotate(text, opts).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
    const stopped = annotate(text, { ...opts, mode: "stop" });
    expect(stopped.find((a) => a.rule === "waqf-vowel")!.wajh).toEqual({ selected: "sukun", options: ["sukun", "rawm", "ishmam"] });
    expect(stopped.some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
    const rawm = { ...WARSH_AZRAQ, stopVowel: "rawm" as const };
    expect(annotate(text, { riwayah: rawm, mode: "both" }).find((a) => a.rule === "rawm")!.appliesIn).toBe("waqf");
    expect(annotate("رَبِّ", { riwayah: rawm, mode: "stop" }).some((a) => a.rule === "rawm")).toBe(true);
    expect(() => annotate("رَبِّ", { riwayah: { ...WARSH_AZRAQ, stopVowel: "ishmam" }, mode: "stop" })).toThrow(/not available/);
    expect(annotate(text, { riwayah: { ...WARSH_AZRAQ, stopVowel: "ishmam" }, mode: "stop" }).some((a) => a.rule === "ishmam")).toBe(true);
    expect(annotate("رَحْمَةِ", { ...opts, mode: "stop" }).some((a) => a.rule === "rawm")).toBe(false); // tāʾ marbūṭah
  });

  it("offers three stop-induced madd lengths for the selected words", () => {
    const text = "اِ۬لْعَٰلَمِينَ";
    expect(annotate(text, opts).some((a) => a.rule === "madd-arid-lissukun")).toBe(false);
    for (const counts of [2, 4, 6] as const) {
      const a = annotate(text, { riwayah: { ...WARSH_AZRAQ, maddArid: counts }, mode: "stop" }).find((item) => item.rule === "madd-arid-lissukun")!;
      expect(a.counts).toBe(counts);
      expect(a.wajh!.options).toEqual(["6 ḥarakāt", "4 ḥarakāt", "2 ḥarakāt"]);
    }
    expect(annotate(text, { ...opts, mode: "both" }).find((a) => a.rule === "madd-arid-lissukun")!.appliesIn).toBe("waqf");
    expect(annotate("اِ۬لْعَٰلَمِ", { ...opts, mode: "stop" }).some((a) => a.rule === "madd-arid-lissukun")).toBe(false); // no final madd yāʾ + nūn
  });

  it("reports clearly vocalized istiʿlāʾ letters", () => {
    const found = annotate("قَالَ", opts).find((a) => a.rule === "tafkhim-istila")!;
    expect(found.citation).toEqual({ text: "shatibiyyah", lines: [1155] });
    expect(annotate("كَانَ", opts).some((a) => a.rule === "tafkhim-istila")).toBe(false); // kāf is not istiʿlāʾ
  });

  it("distinguishes the two fawātiḥ nūn treatments", () => {
    const yasin = "يَسِٓۖ وَالْقُرْءَانِ";
    const qalam = "نُّٓۖ وَالْقَلَمِ";
    expect(annotate(yasin, opts).find((a) => a.citation.lines.includes(281))!.rule).toBe("idgham-bighunnah");
    const normal = annotate(qalam, opts).find((a) => a.citation.lines.includes(281))!;
    expect(normal.wajh).toEqual({ selected: "idgham", options: ["idgham", "izhar"] });
    const clear = annotate(qalam, { riwayah: { ...WARSH_AZRAQ, noonQalam: "izhar" } }).find((a) => a.citation.lines.includes(281))!;
    expect(clear.rule).toBe("izhar-mutlaq");
    expect(clear.wajh!.selected).toBe("izhar");
    expect(annotate(qalam, { ...opts, stopAt: 0 }).some((a) => a.citation.lines.includes(281))).toBe(false);
    expect(annotate("نُّٓ وَالْقَمَرِ", opts).some((a) => a.citation.lines.includes(281))).toBe(false); // different following word
  });

  it("recognizes selected article naql forms without reading outcome marks", () => {
    const text = "اِ۬لَارْضِ";
    expect(annotate(text, opts).find((a) => a.rule === "naql")!.citation.lines).toEqual([226]);
    expect(annotate("بِالَاخِرَةِ", opts).some((a) => a.rule === "naql")).toBe(true);
    expect(annotate(text, { ...opts, mode: "stop" }).some((a) => a.rule === "naql")).toBe(true);
    expect(annotate("اَ۬لَآ", opts).some((a) => a.rule === "naql")).toBe(false); // unrelated particle alā
  });

  it("recognizes written ibdāl in the selected ʾ-m-n forms", () => {
    expect(annotate("يُومِنُونَ", opts).find((a) => a.rule === "ibdal-hamzah")!.citation.lines).toEqual([214]);
    expect(annotate("يُومِنُونَ", { ...opts, mode: "stop" }).some((a) => a.rule === "ibdal-hamzah")).toBe(true);
    expect(annotate("يَوْمِ", opts).some((a) => a.rule === "ibdal-hamzah")).toBe(false); // ordinary wāw after fatḥah, not the ʾ-m-n root
  });

  it("exposes the two treatments of the written aʾandhartahum form", () => {
    const text = "ءَآنذَرْتَهُمُۥٓ";
    const a = annotate(text, opts).find((ann) => ann.rule === "hamzatayn-kalima")!;
    expect(a.counts).toBe(6);
    expect(a.wajh).toEqual({ selected: "ibdal", options: ["ibdal", "tashil"] });
    const b = annotate(text, { riwayah: { ...WARSH_AZRAQ, doubleHamzaFath: "tashil" } }).find((ann) => ann.rule === "hamzatayn-kalima")!;
    expect(b.wajh!.selected).toBe("tashil");
    expect(b.counts).toBeUndefined();
    expect(annotate("أَنذَرْتَهُمْ", opts).some((ann) => ann.rule === "hamzatayn-kalima")).toBe(false); // one hamzah
    expect(() => annotate(text, { riwayah: { ...WARSH_AZRAQ, doubleHamzaFath: "other" as "ibdal" } })).toThrow(RangeError);
  });

  it("recognizes the selected kasrah-rāʾ taqlīl forms", () => {
    const text = "اُ۬لنّ۪ارِ";
    expect(annotate(text, opts).find((a) => a.rule === "taqlil")!.citation.lines).toEqual([321, 322, 324]);
    expect(annotate(text, { ...opts, mode: "stop" }).some((a) => a.rule === "taqlil")).toBe(true);
    expect(annotate("اَلنَّارَ", opts).some((a) => a.rule === "taqlil")).toBe(false); // rāʾ is not kasrah
  });

  it("recognizes a conservative subset of heavy lām", () => {
    expect(annotate("صَلَوٰةَ", opts).find((a) => a.rule === "lam-taghliz")!.citation.lines).toEqual([359, 360]);
    expect(annotate("صَلَوٰةَ", { ...opts, mode: "stop" }).some((a) => a.rule === "lam-taghliz")).toBe(true);
    expect(annotate("ظُلِمَ", opts).some((a) => a.rule === "lam-taghliz")).toBe(false); // both vowels fail the conditions
  });

  it("recognizes the selected light-rāʾ forms", () => {
    expect(annotate("قِرَدَةً", opts).find((a) => a.rule === "ra-tarqiq")!.citation.lines).toEqual([343]);
    expect(annotate("قِرَدَةً", { ...opts, mode: "stop" }).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    expect(annotate("قَرَدَةً", opts).some((a) => a.rule === "ra-tarqiq")).toBe(false); // preceding vowel is fatḥah
  });

  it("shows Warsh's clear bāʾ at irkab maʿanā in continuation", () => {
    const text = "اِ۪رْكَبْ مَعَنَا";
    expect(annotate(text, opts).find((a) => a.rule === "izhar-mutajanisayn")!.citation.lines).toEqual([284]);
    expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "izhar-mutajanisayn")).toBe(false);
    expect(annotate("اِ۪رْكَبْ مَرَّةً", opts).some((a) => a.rule === "izhar-mutajanisayn")).toBe(false); // not the specified phrase
  });

  it("requires the caller's corpus for Warsh verse references", () => {
    expect(() => annotateVerse(1, 1, opts)).toThrow(/corpus/);
    const corpus = loadRiwayahCorpus([{ sura_no: 1, aya_no: 1, aya_text: "مِن قَبْلِ ١" }]);
    expect(annotateVerse(1, 1, { ...opts, corpus }).annotations[0]!.rule).toBe("ikhfa-haqiqi");
  });

  it("does not silently route another profile through the Ḥafṣ engine", () => {
    expect(() => annotateTokens(tokenize("مِن رَّبِّهِمْ"), opts)).toThrow(/KFGQPC/);
    expect(() => annotate("مِن رَّبِّهِمْ", { riwayah: { ...WARSH_AZRAQ, id: "unsupported" } })).toThrow(/Unsupported/);
  });

  it.skipIf(!existsSync(path))("recognizes three corpus examples of each implemented case", () => {
    const rows = JSON.parse(readFileSync(path, "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    for (const surah of [36, 68]) {
      expect(annotateVerse(surah, 1, { ...opts, corpus }).annotations.some((ann) => ann.citation.lines.includes(281))).toBe(true);
    }
    for (const [surah, ayah] of [[2, 5], [36, 9]] as const) {
      expect(annotateVerse(surah, ayah, { ...opts, corpus }).annotations.some((ann) => ann.rule === "hamzatayn-kalima")).toBe(true);
    }
    for (const ayah of [19, 21, 25]) {
      expect(annotateVerse(7, ayah, { ...opts, corpus }).annotations.some((ann) => ann.rule === "madd-lin-mahmuz" && ann.wajh?.selected === "qasr")).toBe(true);
    }
    expect(annotateVerse(11, 42, { ...opts, corpus }).annotations.some((ann) => ann.rule === "izhar-mutajanisayn")).toBe(true);
    const cases: Record<string, string[]> = {
      "izhar-halqi": ["2:73", "2:77", "2:78"],
      "idgham-bighunnah": ["2:7", "2:22", "2:25"],
      "idgham-bila-ghunnah": ["2:4", "2:11", "2:12"],
      iqlab: ["2:26", "2:50", "2:51"],
      "ikhfa-haqiqi": ["2:3", "2:20", "2:22"],
      "izhar-mutlaq": ["2:84", "2:85", "2:113"],
      "madd-muttasil": ["2:5", "2:12", "2:16"],
      "madd-lazim-kalimi-muthaqqal": ["1:7", "2:75", "2:163"],
      "madd-munfasil": ["2:3", "2:8", "2:11"],
      "madd-badal": ["2:12", "2:13", "2:25"],
      "idgham-shafawi": ["2:9", "2:18", "2:19"],
      "madd-lin-mahmuz": ["2:19", "2:28", "2:105"],
      naql: ["2:7", "2:10", "2:93"],
      "ibdal-hamzah": ["2:3", "2:5", "2:12"],
      taqlil: ["2:38", "2:80", "2:125"],
      "lam-taghliz": ["2:2", "2:19", "2:53"],
      "ra-tarqiq": ["2:64", "5:62", "7:166"],
    };
    for (const [rule, refs] of Object.entries(cases)) for (const ref of refs) {
      const [s, a] = ref.split(":").map(Number);
      expect(annotateVerse(s!, a!, { ...opts, corpus }).annotations.some((ann) => ann.rule === rule), `${rule} ${ref}`).toBe(true);
    }
    const tanwinCases: Record<string, string[]> = {
      "idgham-bila-ghunnah": ["2:1", "2:16", "2:21"],
      "idgham-bighunnah": ["2:4", "2:6", "2:9"],
      "izhar-halqi": ["2:5", "2:6", "2:17"],
      "ikhfa-haqiqi": ["2:9", "2:16", "2:17"],
    };
    for (const [rule, refs] of Object.entries(tanwinCases)) for (const ref of refs) {
      const [s, a] = ref.split(":").map(Number);
      expect(annotateVerse(s!, a!, { ...opts, corpus }).annotations.some(
        (ann) => ann.rule === rule && /[ًٌٍٖٗٞ]/u.test(ann.trigger.letters)
      ), `${rule} tanwīn ${ref}`).toBe(true);
    }
    const otherCases: Record<string, string[]> = {
      "tafkhim-istila": ["1:5", "1:6", "1:7"],
      "qalqalah-sughra": ["2:2", "2:3", "2:6"],
      "qalqalah-kubra": ["2:124", "2:164", "2:165"],
      rawm: ["1:2", "2:36", "2:53"],
      ishmam: ["2:36", "2:53", "2:127"],
      "madd-arid-lissukun": ["1:1", "2:46", "2:121"],
    };
    for (const [rule, refs] of Object.entries(otherCases)) for (const ref of refs) {
      const [s, a] = ref.split(":").map(Number);
      const riwayah = rule === "rawm" || rule === "ishmam" ? { ...WARSH_AZRAQ, stopVowel: rule as "rawm" | "ishmam" } : WARSH_AZRAQ;
      expect(annotateVerse(s!, a!, { riwayah, corpus, mode: "stop" }).annotations.some((ann) => ann.rule === rule), `${rule} ${ref}`).toBe(true);
    }
  });

  it.skipIf(!existsSync(path))("runs all modes for all 6,214 locally supplied verses", async () => {
    const rows = JSON.parse(readFileSync(path, "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    let processed = 0;
    for (const row of rows) {
      if (++processed % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      for (const mode of ["continue", "stop", "both"] as const) annotateVerse(row.sura_no, row.aya_no, { ...opts, corpus, mode });
      annotateVerse(row.sura_no, row.aya_no, { ...opts, corpus, stopAt: 0 });
      annotateVerse(row.sura_no, row.aya_no, { ...opts, corpus, startFresh: true });
    }
    expect(corpus.size).toBe(6214);
  }, 180_000);

  it.skipIf(!existsSync(path))("derives its partial annotations independently of outcome marks", async () => {
    const rows = JSON.parse(readFileSync(path, "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    const hints = new Set([0x0653, 0x06e2, 0x06ea, 0x06ec, 0x06df]);
    const strip = (text: string) => [...text].filter((ch) => !hints.has(ch.codePointAt(0)!)).join("");
    const signature = (text: string, mode: "continue" | "stop") => annotate(text, { ...opts, mode }).map(
      (a) => [a.rule, strip(a.trigger.letters), a.counts, a.confidence]
    );
    const mismatches: string[] = [];
    let processed = 0;
    for (const row of rows) {
      if (++processed % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus.get(row.sura_no, row.aya_no)!;
      for (const mode of ["continue", "stop"] as const) {
        if (JSON.stringify(signature(text, mode)) !== JSON.stringify(signature(strip(text), mode))) mismatches.push(`${row.sura_no}:${row.aya_no}:${mode}`);
      }
    }
    expect(mismatches).toEqual([]);
  }, 180_000);

  it.skipIf(!existsSync(path))("records every uncovered mark in the reproducible corpus audit", async () => {
    expect(readFileSync("RESIDUE-WARSH.md", "utf8")).toBe(await renderWarshMarkAudit());
  }, 180_000);
});
