/** Provisional marker coverage audit; no source verse text is written. */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ALEF } from "../../src/chars.js";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { tokenize } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";

type Bucket = { title: string; marker: number; refs: string[]; matched: number; deferred: string[] };
export async function renderWarshMarkAudit(): Promise<string> {
  const rows: Array<{ sura_no: number; aya_no: number }> = JSON.parse(
    readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")
  );
  const corpus = loadRiwayahCorpus(rows);
  const flagged = new Map<string, string[]>();
  const flaggedStops = new Map<string, string[]>();
  const unmarked: string[] = [];
  const unmarkedCrossLazim: string[] = [];
  const unmarkedInclination: string[] = [];
  const unmarkedNaql: string[] = [];
  const unmarkedWawNaql: string[] = [];
  const unmarkedBadalNaql: string[] = [];
  const unmarkedIiNaql: string[] = [];
  const joinedBoundary: string[] = [];
  const joinedIqlab: string[] = [];
  const markedMaddRules = new Set(["madd-munfasil", "madd-muttasil", "madd-lazim-kalimi-muthaqqal", "madd-lazim-kalimi-mukhaffaf", "madd-lazim-harfi-muthaqqal", "madd-lazim-harfi-mukhaffaf", "hamzatayn-kalima"]);
  const buckets: Bucket[] = [
  { title: "U+06EA: inclined-vowel mark", marker: 0x06ea, refs: [], matched: 0, deferred: [] },
  { title: "U+06EC: non-initial-alif uses", marker: 0x06ec, refs: [], matched: 0, deferred: [] },
  { title: "U+0653: maddah", marker: 0x0653, refs: [], matched: 0, deferred: [] },
  { title: "U+06E2: small mīm", marker: 0x06e2, refs: [], matched: 0, deferred: [] },
  { title: "U+06DF: rounded zero", marker: 0x06df, refs: [], matched: 0, deferred: [] },
];
for (const [rowIndex,row] of rows.entries()) {
  if(rowIndex%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
  const text = corpus.get(row.sura_no, row.aya_no)!;
  const chars = [...text];
  const tokens = tokenize(text, { profile: "kfgqpc" });
  const annotations = annotateVerse(row.sura_no, row.aya_no, { riwayah: WARSH_AZRAQ, corpus }).annotations;
  const stopAnnotations = annotateVerse(row.sura_no, row.aya_no, { riwayah: WARSH_AZRAQ, corpus, mode: "stop" }).annotations;
  for (const ann of stopAnnotations) if (ann.confidence === "flagged" && ann.waqfDependent) {
    const refs = flaggedStops.get(ann.rule) ?? [];
    refs.push(`${row.sura_no}:${row.aya_no}@${ann.range[0]}`);
    flaggedStops.set(ann.rule, refs);
  }
  for (const ann of annotations) {
    const ref = `${row.sura_no}:${row.aya_no}@${ann.range[0]}`;
    if (ann.confidence === "flagged") {
      const refs = flagged.get(ann.rule) ?? [];
      refs.push(ref);
      flagged.set(ann.rule, refs);
    }
    const span = chars.slice(ann.range[0], ann.range[1]);
    if (ann.rule === "iqlab" && !span.includes("ۢ")) unmarked.push(`${ref} iqlab`);
    if (ann.rule === "silent" && ann.derivation.includes("naql") && !span.includes("۟")) {
      if (ann.derivation.includes("wāw al-līn")) unmarkedWawNaql.push(ref);
      else if (ann.derivation.includes("written badal letter")) unmarkedBadalNaql.push(ref);
      else if (ann.derivation.includes("qul ī")) unmarkedIiNaql.push(ref);
      else unmarkedNaql.push(ref);
    }
    if (markedMaddRules.has(ann.rule) && !ann.citation.lines.includes(966) && (ann.rule !== "hamzatayn-kalima" || ann.counts === 6) && !span.includes("ٓ")) {
      if (ann.rule.startsWith("madd-lazim-") && ann.citation.lines.includes(206)) unmarkedCrossLazim.push(`${ref} ${ann.rule}`);
      else unmarked.push(`${ref} ${ann.rule}`);
    }
    const inclined = ann.rule === "taqlil" || ann.rule === "imala-kubra" || (ann.rule === "dhawat-al-ya" && ann.wajh?.selected === "taqlil");
    if (inclined && !span.includes("۪")) {
      const prior = tokens.words.flatMap((w) => w.letters).find((l) => l.end === ann.range[0]);
      if (!prior?.hints.includes(0x06ea)) unmarkedInclination.push(`${ref} ${ann.rule}`);
    }
  }
  for (const word of tokens.words) for (let j = 0; j < word.letters.length; j++) {
    const letter = word.letters[j]!;
    for (let offset = letter.start; offset < letter.end; offset++) {
      const cp = chars[offset]?.codePointAt(0);
      const bucket = buckets.find((b) => b.marker === cp);
      if (!bucket) continue;
      // Initial alif signs have other orthographic roles. They are not treated
      // as inclination/tashīl outcomes in this provisional comparison.
      if ((cp === 0x06ea || cp === 0x06ec) && letter.base === ALEF && letter.start === word.start) {
        if (annotations.some((a) => (a.rule === "hamzat-wasl" || a.rule === "hamzatayn-kalimatayn") && a.range[0] <= offset && offset < a.range[1])) bucket.matched++;
        else bucket.deferred.push(`${row.sura_no}:${row.aya_no}@${offset}`);
        continue;
      }
      const next = word.letters[j + 1];
      const covered = annotations.some((ann) => {
        if (cp === 0x0653) return (ann.rule.startsWith("madd-") || (ann.rule === "hamzatayn-kalima" && ann.counts === 6)) && ann.range[0] <= offset && offset < ann.range[1];
        if (cp === 0x06e2) return ann.rule === "iqlab" && ann.range[0] <= offset && offset < ann.range[1];
        if (cp === 0x06ea) return (ann.rule === "taqlil" || ann.rule === "imala-kubra" || ann.rule === "tashil-hamzah" || ann.rule === "hamzatayn-kalima" || (ann.rule === "dhawat-al-ya" && ann.wajh?.selected === "taqlil")) &&
          ((ann.range[0] <= offset && offset < ann.range[1]) || ann.range[0] === next?.start);
        if (cp === 0x06df) return (ann.rule === "silent" || ann.rule === "hamzat-wasl" || ann.rule === "hamzatayn-kalimatayn" || ann.rule === "hamzatayn-kalima") && ann.range[0] <= offset && offset < ann.range[1];
        if (cp === 0x06ec) return (ann.rule === "ishmam-vowel" || ann.rule === "ibdal-hamzah" || ann.rule === "taamanna" || ann.rule === "hamzatayn-kalima" || ann.rule === "hamzat-wasl") && ann.range[0] <= offset && offset < ann.range[1];
        return false; // no U+06EC outcome pass yet
      });
      if (covered) bucket.matched++;
      else {
        const ref = `${row.sura_no}:${row.aya_no}@${offset}`;
        bucket.refs.push(ref);
        if ((cp === 0x0653 || cp === 0x06e2) && corpus.get(row.sura_no, row.aya_no + 1) === undefined && corpus.get(row.sura_no + 1, 1) !== undefined) {
          const alternative = annotateVerse(row.sura_no, row.aya_no, {
            riwayah: { ...WARSH_AZRAQ, surahBoundary: "wasl", beforeBaraa: "wasl" }, corpus,
          }).annotations;
          if (alternative.some((a) => a.rule.startsWith("madd-") && a.range[0] <= offset && offset < a.range[1])) joinedBoundary.push(ref);
          if (alternative.some((a) => a.rule === "iqlab" && a.range[0] <= offset && offset < a.range[1])) joinedIqlab.push(ref);
        }
      }
    }
  }
}
const body = buckets.map((b) => {
  const lines: string[] = [];
  for (let i = 0; i < b.refs.length; i += 25) lines.push(b.refs.slice(i, i + 25).join(", "));
  const deferred: string[] = [];
  for (let i = 0; i < b.deferred.length; i += 25) deferred.push(b.deferred.slice(i, i + 25).join(", "));
  return `## ${b.title}\n\n${b.matched} covered; ${b.refs.length} uncovered; ${b.deferred.length} initial-alif marks deferred.\n\n${lines.join("\n\n") || "No uncovered marks in this limited comparison."}\n` +
    (deferred.length ? `\nDeferred initial-alif references:\n\n${deferred.join("\n\n")}\n` : "");
}).join("\n");
const intro = `# Warsh mark audit: unresolved coverage\n\n` +
  `Generated by \`node --import tsx tools/riwayat/mark-audit.ts\` from ${corpus.size} supplied records. ` +
  `References use Madani numbering; offsets are zero-based codepoint indices into the text after the verse-number suffix is removed. ` +
  `Uncovered marks are potential mismatches, not automatically adjudicated errors; the boundary alternatives below explain the remaining defaults. ` +
  `A covered mark is only a span match, not independent proof of the derivation. ` +
  `Initial-alif U+06EA/U+06EC signs are checked separately against the derived waṣl or two-hamzah annotations; an overlapping span alone does not prove the contextual role. ` +
  `The audit checks unmarked predictions in selected categories but does not adjudicate every site.\n\n`;
const unmarkedSection = `## Derived sites without the expected mark\n\n` +
  `${unmarked.length} selected-category annotations have no corresponding mark: ${unmarked.join(", ") || "none"}. ` +
  `At 43:58 the position-aligned Tanzil word confirms tanwīn before bāʾ, so the iqlāb is retained despite the missing small mīm (Shāṭibiyyah 290, al-Wāfī c172). ` +
  `At 6:70 the six-count separated madd crosses a written stop sign and has no maddah; that difference remains unresolved. ` +
  `The mark itself is not used as a rule trigger.\n\n`;
const crossLazimSection = `## Cross-word ibdāl madd without a written maddah\n\n` +
  `${unmarkedCrossLazim.length} selected six-count annotations lack U+0653 in their span: ${unmarkedCrossLazim.join(", ") || "none"}. ` +
  `At the examples 2:30, 4:5 and 4:22 the supplied text writes the second hamzah position as a bare alif after the preceding hamzah; ` +
  `al-Wāfī c129 on Shāṭibiyyah 206–207 states six counts on the ibdāl wajh before original sukūn. ` +
  `Three contexts with a temporary following vowel also permit qaṣr; their alternatives are explicit. ` +
  `These mark differences do not themselves establish every lexical analysis, which remains subject to review.\n\n`;
const unmarkedInclinationSection = `## Selected inclinations without U+06EA\n\n` +
  `${unmarkedInclination.length} selected inclinations lack the mark in or immediately before their annotation: ${unmarkedInclination.join(", ") || "none"}. ` +
  `The listed yāʾ-derived alifs and verse-ending forms followed by the feminine pronoun have fatḥ/taqlīl alternatives in al-Wāfī on 291–297, 314–315 and 361–362; ` +
  `the supplied muṣḥaf appears to write fatḥ at these occurrences whereas the default selects the taqlīl wajh. ` +
  `This is a transmitted alternative, not proof that every unmarked prediction is correct; each listed occurrence remains available for review.\n\n`;
const haSaktSection = `## Coupled hāʾ junctions and the printed default\n\n` +
  `At 69:18–19 the text writes the sākin hāʾ of kitābiyah and the hamzah of innī, while at 69:28–29 it writes a doubled hāʾ for māliyah halaka. ` +
  `Al-Wāfī on 234 couples kitābiyah sukūn with māliyah sakt, and kitābiyah naql with māliyah idghām. ` +
  `The default selects the sukūn/sakt pair, following the reading al-Wāfī calls stronger; consequently its second junction differs from the written shaddah. ` +
  `The other valid pair is selectable, and incompatible combinations are rejected. Neither the sign nor this audit selects a rule.\n\n`;
const comparisonSection = `## Independent-comparison adjudication\n\n` +
  `The compared example 2:12 *alā* follows the final hamzah of *al-sufahāʾu*. Its initial hamzah is moving, not an originally sākin fāʾ-hamzah; the cross-word ḍamm/fatḥ hamzah pass covers it instead (al-Wāfī on 209–212). ` +
  `The indexed sākin first-radical families implement 214–215: the separate KFGQPC Ḥafṣ comparison corroborates all 842 emitted annotations at the same letter and preceding vowel; 24 other ibdāl positions remain incomparable in that audit. ` +
  `Naql after tanwīn and sākin consonants is checked against the aligned original word and initial qaṭʿ; lexical forms provide a conservative fallback when no source alignment is available (226). The written initial vowel can also represent the fresh start. ` +
  `The tests for *yatāmā* and the divine name check the consonant categories separately from the recitation marks.\n\n`;
const runFourDecisions = `## Decisions on the eleven later comparison groups\n\n` +
  `These decisions use the Madani references of the supplied Warsh text. The reference comparison is not treated as an authority. The source citations refer to the numbered poem and al-Wāfī's local section identifiers.\n\n` +
  `1. **Rāʾ after a preposition:** retain heavy rāʾ in 2:104, 2:130, 2:86 and 2:226. The attached *bi-* or *li-* is separate in meaning; its kasrah is excluded from al-Azraq's same-word lightening. Shāṭibiyyah 343–344; al-Wāfī c189.\n` +
  `2. **Other rāʾ:** correct the article-start classification at 1:2 and 2:186 because the alif's waṣl vowel is not an original same-word kasrah. Retain light rāʾ in connected *fanẓuri ilā* at 2:258, since a rāʾ actually bearing kasrah is light even when the kasrah is temporary; stopping restores its stop rule. Retain heavy second rāʾ in *aqrartum* at 2:83. Shāṭibiyyah 343–344, 355–357; al-Wāfī c189, c199.\n` +
  `3. **Article after li- and lookalikes:** add the article lām in 2:1, 2:23 and 2:29; exclude the qat-hamzah verbs at 4:93, 20:64 and 7:116 and *alwān* at 16:13 and 16:69. The basic article distinction is in Tuḥfah 24–28; Shāṭibiyyah 226 and al-Wāfī c142 govern the naql context.\n` +
  `4. **Article before lām:** classify 2:158 and 2:223 as sun-lām rather than a duplicate general mithlayn; classify *allāhumma* at 3:26 under the divine-name lām. Shāṭibiyyah 276, 363–364; al-Wāfī c168, c203. The article/divine-name ownership is the library's annotation convention.\n` +
  `5. **Additional yāʾ at a stop:** remove the yāʾ in 14:17, 14:42, 22:42 and 28:34; where the preceding stem has its own madd, annotate its stop cause. The supplied 22:44 ends in *al-ṣudūr*; *nakīrī* is at 22:42 in this corpus. Retain connected madd on the hamzah in 14:42: deleting the later yāʾ does not delete that cause. Shāṭibiyyah 421–422, 425, 438; al-Wāfī c232, c233, c237.\n` +
  `6. **Stop madd:** add ʿāriḍ after inclined alif at 2:166 and 2:269. Retain six-count connected madd, rather than an additional weaker ʿāriḍ label, at 3:5. Shāṭibiyyah 168–170, 176, 321–324; al-Wāfī c113, c115, c183.\n` +
  `7. **Two hamzahs before original sukūn:** add six-count madd on the ibdāl reading at 2:30, 4:5, 4:22, 4:24 and 7:46. The *hāʾulāʾi in* case additionally has a moving-yāʾ reading; *al-bighāʾi in aradna* has that reading and two lengths for ibdāl after temporary movement. Shāṭibiyyah 176, 206–208; al-Wāfī c115, c129.\n` +
  `8. **Naql:** add the cited *qul*, *law*, jussive *taʿlam* and tanwīn-plus-badal contexts, including 2:79, 2:102, 2:105–106 and 2:125. Shāṭibiyyah 226; al-Wāfī c142.\n` +
  `9. **Single and double hamzah:** add independently sourced wāw and final-vowel-insensitive alif forms such as 2:47 and 2:66; emit the selected treatment for the identified same-word open pair. At 54:25 classify *a-ulqiya* as two hamzahs in one word, not as an article or waṣl. Shāṭibiyyah 183–184, 200–201, 214–215; al-Wāfī c119, c127, c133. Individual unverified lexical matches remain flagged.\n` +
  `10. **Different-vowel hamzahs:** retain tashīl at 2:132, 5:15 and 5:103; their second hamzah is softened towards yāʾ. The cited *aʾinnakum* at 6:20 is a pair inside one word and is now separately recognized. Shāṭibiyyah 183–184, 209–212; al-Wāfī c119, c131.\n` +
  `11. **Consonant mergers:** recognize the written silent-alif form of *ʿaṣaw wa-kānū* and describe sourced particle and feminine-tāʾ mergers by articulatory family; retain separation of a long wāw from a following wāw. Shāṭibiyyah 274–276; al-Wāfī c168.\n\n`;
const alternativeSection = `## Marks explained by a different boundary wajh\n\n` +
  `${joinedBoundary.length} default-sakt maddah sites are covered when the reader selects joining between sūrahs: ${joinedBoundary.join(", ") || "none"}. ` +
  `The corpus's next sūrah begins with qaṭʿ hamzah at these sites; the mark is consistent with joining, while the default is the breathless pause preferred by al-Wāfī on verse 103. ` +
  `They remain listed as uncovered by the default selected wajh, and the alternative is derived without consulting the mark.\n\n`;
const joinedIqlabSection = `## Iqlāb at a different boundary wajh\n\n` +
  `${joinedIqlab.length} default-pause small-mīm sites are covered by selecting joining at the sūrah boundary: ${joinedIqlab.join(", ") || "none"}. ` +
  `The following sūrah starts with bāʾ; the default before Barāʾah is sakt, while waṣl is an explicit alternative.\n\n`;
const unmarkedNaqlSection = `## Inferred naql carriers without a rounded zero\n\n` +
  `${unmarkedNaql.length} inferred naql-carrier annotations lack U+06DF in their span: ${unmarkedNaql.join(", ") || "none"}. ` +
  `In the separate final wāw al-līn spelling, ${unmarkedWawNaql.length} inferred carriers lack U+06DF: ${unmarkedWawNaql.join(", ") || "none"}. ` +
  `In this spelling the following alif retains a vowel for a fresh start (for example 2:13); the lexical form and the moved vowel identify the connected naql without relying on U+06DF. ` +
  `A further ${unmarkedBadalNaql.length} inferred carriers precede a written badal alif and lack U+06DF: ${unmarkedBadalNaql.join(", ") || "none"}. ` +
  `Al-Wāfī on 171–175 and 226 names this changed-hamzah class, including min āmana and ibnayy Ādam; the individual inferred sites still require review. ` +
  `In the separately named qul ī context, ${unmarkedIiNaql.length} initial carriers lack U+06DF: ${unmarkedIiNaql.join(", ") || "none"}; its written kasrah represents the fresh-start vowel. ` +
  `The sign was compared only after derivation; this reverse check does not prove the underlying lexical inference.\n\n`;
const flaggedReason = (rule: string, ref: string): string => {
  if (ref.startsWith("41:43@") && ["hamzatayn-kalima", "ibdal-hamzah", "madd-lazim-kalimi-mukhaffaf"].includes(rule))
    return "the general two readings and this word's specific tashīl description have not been reconciled (183–185; al-Wāfī c119–c120)";
  if (ref.startsWith("70:1@") && rule === "ibdal-hamzah") return "the underlying hamzah etymology remains disputed (1081; al-Wāfī f465)";
  if (rule === "madd-tabii") return "the shorter written form's identification with the source plural relative remains unverified (387–388; al-Wāfī c220)";
  if (["waqf-vowel", "rawm", "ishmam"].includes(rule)) return "the source does not yet establish whether the stop vowel is original or introduced at a junction (365–370; al-Wāfī stop chapter)";
  if (rule === "madd-iwad") return "the inferred tanwīn fatḥ and resulting stop vowel have not both been independently established (Jazariyyah 103; Shāṭibiyyah 385 gives a particular example)";
  if (rule === "madd-arid-lissukun") return "the underlying vowel and the stop boundary have not both been independently established (176; al-Wāfī c115)";
  if (rule === "waqf-ta-maftuha") return "the morphological identification of the open tāʾ at this stop is unverified (376, 378; Jazariyyah 93–99)";
  return "the lexical or contextual correspondence required for this ruling remains unverified; consult the annotation's source citation";
};
const flaggedSection = `## Flagged annotations by rule\n\n` + [...flagged.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([rule, refs]) => {
  return `### ${rule} (${refs.length})\n\n${refs.map(ref => `- ${ref} — ${flaggedReason(rule, ref)}`).join("\n")}\n`;
}).join("\n");
const flaggedStopSection = `\n## Flagged stop-dependent annotations at verse endings\n\n` +
  `These are emitted by the default verse-end stop. Arbitrary internal \`stopAt\` positions are not enumerated here; the original-vowel and lexical stop classifications still require review.\n\n` +
  [...flaggedStops.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([rule, refs]) => {
    return `### ${rule} (${refs.length})\n\n${refs.map(ref => `- ${ref} — ${flaggedReason(rule, ref)}`).join("\n")}\n`;
  }).join("\n");
  const ledgerSection = "\n## Letter-level and alignment diagnostics (run 6)\n\nThe historical run 6 two-mode ledger is in [reports/warsh-letter-ledger.md](reports/warsh-letter-ledger.md); it has not been regenerated for run 7. It lists the verse, mode and codepoint offsets for every provisional class, along with detected violations and unresolved seats. It uses the same tokenizer as the engine and does not yet establish every letter’s phonological role. At 27:21@45 the extra alif in *la-adhbaḥannahu* is silent: the independently checked Tanzil sign confirms the source-attested aḏbaḥ stem (1000; al-Wāfī f397). The engine discards that source sign before deriving the rule; the evidence matrix records one agreement, 1,093 matching non-sites, no mixed sites and 14 unaligned positions. The historical separately aligned word comparison is in [reports/warsh-alignment-ledger.md](reports/warsh-alignment-ledger.md); it reports unclassified differences rather than presuming that they are valid. The historical sign and source comparisons are in [reports/warsh-evidence-audit.md](reports/warsh-evidence-audit.md); rerun the tools for current results. Nonzero candidate lists remain unresolved and are not certificates of correctness.\n";
  const runSixDecisions = "\n## Additional source decisions\n\n" +
    "For article naql, the separate aligned-source matrix has 1,268 rule/evidence agreements, 10,664 no-rule/no-evidence agreements, and no mixed cells: the source has a sākin article lām followed by qaṭʿ with the same vowel written on the Warsh lām (226; al-Wāfī c142). Those source-confirmed annotations are certain. The diagnostic lists 431 candidate positions without a corresponding anchored source article; they are outside that proof and are not presumed errors. Fourteen unaligned occurrences of *al-ākhirah* are covered separately by al-Wāfī's explicitly named word and fresh-start options (230–233; c145). The unaligned *al-āyāt* at 10:5 follows the verb *nufaṣṣil*; al-Wāfī explicitly gives that word pair in f204 on 742. The other exclusions are not automatically promoted. The evidence report records the denominator and every excluded reference.\n\n" +
    "For the contracted article after *li-* or *la-*, the separately aligned comparison finds 22 transfers and 535 non-transfers, no mixed or differing-vowel cases, and seven positions without a comparable source. At the three *lil-īmān* positions 3:167, 3:193 and 49:17 the lexical and source-aligned passes had avoided a duplicate naql span but still emitted a second badal on the preceding hamzah seat. The contracted-article pass now retains one badal on the sounded yāʾ; the naql remains a separate rule (171–172, 226; al-Wāfī c114, c142). The seat-regression comparison against the pre-fix source finds six confined-seat violations before (these three verses in continuation and stop) and none after; run `node --import tsx tools/riwayat/seat-regression.ts /path/to/pre-fix-source` with the corpora present. The evidence audit checks that no naql span is duplicated throughout the default connected corpus.\n\n" +
    "For aligned adjacent words within a verse, the cross-word naql matrix has 1,868 rule/evidence agreements and 10,621 no-rule/no-evidence agreements. Its four mixed cases are Nāfiʿ's waṣl in the two *isri* imperatives, imperative *qul a-walaw*, and tanwīn in *bālighun amrahu* (765, 1023, 1074; al-Wāfī f223, f415, f458). Eleven vowel differences are listed individually in the evidence report: Nāfiʿ's declarative second *innā* in seven repeated questions (791–792; f241), *in kuntum* (1020; f412), the two *ussisa* forms (735; f200), and opening *alif-lām-mīm aḥasiba* (176, 226; c142). The report also names the farsh of anjaytanā/anjānā and the hamzah of kufuʾan (644, 460–461; f141, f11). Forty-four pairs lack an anchored source and remain outside the comparison. A separate comparison of adjacent verses within one sūrah finds 329 matching transfers and 215 matching non-transfers, no mixed or differing-vowel cases, and three unaligned or incomparable pairs. The source-confirmed transfers with matching written vowels, including final wāw al-līn, and named farsh cases are certain; other inferences remain flagged. At 58:13 the first hamzah's transfer is established independently of the following ibdāl or tashīl; that following letter is not described as an original badal (183–184, 226; c119, c142).\n\n" +
    "The independent KFGQPC Ḥafṣ comparison for pronominal hāʾ before qaṭʿ finds 316 matching linkages and 444 matching non-linkages, no unaligned sites, and one explained difference: Ḥafṣ reads *fa-alqih* with sukūn, whereas Warsh links its hāʾ (161–163; al-Wāfī c110). The feminine demonstrative *hādhihi* has a long final vowel but is not the masculine pronominal hāʾ defined in 158–159 (c109). Twenty-three erroneous ṣilah labels on this demonstrative were removed; its natural or separated length remains. The broad small-letter evidence table lists the resulting mark differences by reference.\n\n" +
    "The written alif before līn yāʾ in *tayʾas* and *shayʾ* is an unpronounced seat. The independent source comparison finds four matching sites and 330 non-sites, without mixed or unaligned cases; al-Wāfī c117 on 179–181 explicitly gives the sounded forms. The four silent annotations are certain under that rule.\n\n" +
    "For the verse-boundary iqlāb at 4:136, 4:156, 25:10, 32:9, 37:11, 37:36, 37:45, 48:11, 50:4, 74:50, 80:14 and 85:20, the aligned source independently supplies the same tanwīn and the following verse begins with bāʾ. At 16:12 the target *musakhkharāt* has Nāfiʿ's accusative feminine-plural inflection, while the aligned Ḥafṣ word is nominative (Shāṭibiyyah 687–688; al-Wāfī f166). The iqlāb rule is in 290 (c172). The evidence table records both the 43:58 sign omission and the 8:76 boundary alternative; the test also checks each verse-boundary case at a stop. Raw text without an aligned source remains flagged when its tanwīn must be inferred.\n\n" +
    "The six opening rāʾ letters 10:1–15:1 are light with their inclined letter-name vowel: Shāṭibiyyah 741, al-Wāfī f203 on 738–741. The four instances of *arsalnā* listed in the later comparison (30:50, 36:13, 51:38, 51:41) retain heavy sākin rāʾ following the original fatḥah, rather than an original kasrah: Shāṭibiyyah 349, al-Wāfī c194.\n\n" +
    "At 19:18 *li-ahaba*, the moving hamzah does not meet the general sākin-hamzah rule of 214, but Warsh reads it as yāʾ in this individual transmitted word (Shāṭibiyyah 862; al-Wāfī f290). This corrects the brief's use of the word as a near miss for ibdāl as a whole.\n\n" +
    "The reported substitution after the preceding word at 2:282, 6:71, 7:76, 9:49, 10:15, 10:79, 12:50, 12:54, 12:59, 20:63, 26:9, 29:29, 45:24 and 46:3 also applies in connection: the first-radical hamzah is replaced by a long vowel matching the preceding vowel, while a preceding long vowel before the resulting sākin is dropped. At a fresh start, the word takes its own starting vowel; the source-derived annotation names ibdāl and two-count badal (Shāṭibiyyah 173–174, 214; al-Wāfī c114 and c133). At 41:10 the moving article lām is instead naql (226; c142). At 9:37 al-nasīʾ receives the special yāʾ substitution and merger (224; c140), and at 36:22 the two-hamzah annotation lists ibdāl and tashīl (183–184; c119).\n\n" +
    "The word-level length comparison leaves twelve apparent cases: at 2:282, 9:49 and 10:15 the source-derived first-radical substitution has two counts in connection as well as at a fresh start, with the carrier determined by the respective preceding vowel (173–174, 214; c114, c133). At 20:3, 20:6, 53:30 and 92:17 the inclined ending returns when stopping, while it meets a sākin in connection (315, 335–338; c180, c186). The moving yāʾ at 20:13, 20:39, 20:41 and 20:86 is lengthened upon a normal stop (365–366; al-Wāfī on the stop chapter). At 67:17 the two-count substitution is stated on the two-hamzah annotation itself, with tashīl as its alternative (183–184; c119). These comparisons concern word-level coverage and do not by themselves certify every letter span.\n\n" +
    "Among the reported extra-length words, the following retain the word-internal *raʾā* badal before a moving sound: 6:77, 12:24, 12:28, 20:9, 21:36, 27:10, 27:41, 28:31, 35:8, 37:55, 53:13, 53:18, 81:23 and 96:7. Al-Wāfī c114 on 171–175 distinguishes this original vowel from the form dropped before a following sākin; f142 on 646–649 discusses the *raʾā* forms. At 17:5 the yāʾ in *al-diyār* is the consonant immediately before the inclined alif, not a separate long vowel; the unnecessary natural-madd annotation was removed (321–326; c183). At 20:4, 20:79, 20:118, 53:1–3, 53:6, 70:16 and 79:39 the two-count natural length describes the same inclined final vowel (168, 314–315; c113, c180). At 26:82 the long vowel before the hamzah and the possessive yāʾ are separate (168–170; c113). Both *al-bariyyah* words 98:6–7 are read with hamzah and connected madd by Nāfiʿ (1116; f492). The cross-word substitution before sākin at 33:50, 40:77, 47:19, 57:13 and 80:22 retains its selected six-count ibdāl (206–207; c129). At 41:43 *aʿjamiyyun*, the interaction of the two general readings (183–184; c119) and the specific tashīl description (185; c120) remains flagged; the supplied muṣḥaf writes a maddah at the site. These are span-level decisions, not a claim that every unrelated annotation in those words has been proven.\n\n" +
    "Other reported extra-length words retain a different sounded alif: the first alif of munādiyan, wādiyan, rābiyan, hādiyan, thāwiyan, dāʿiyan and ʿāliyan (3:193, 9:122, 13:19, 25:31, 28:45, 33:46, 44:30), the first alif of lākinna (18:37), the final alif of the nā suffix in diyārinā (2:244), and the alif after nūn in al-anām (55:8), rather than the preceding naql seat (168, 226; al-Wāfī c113, c142). The alif in the source words ālihatan and āyatan at 21:98 and 26:3 follows a changed hamzah and retains the transmitted badal choices (171–172; c114). In the other diyār forms the inclined alif is governed by the original kasrah-rāʾ (321–326; c183). The written small link in 60:8 has a separate munfaṣil cause (158–159, 168–170; c109, c113).\n\n" +
    "The four *al-lāʾī* words (33:4, 58:2, 65:4 twice) are not instances of alif inclination. Their softened hamzah in connection and three stop options are given by Shāṭibiyyah 965–966, al-Wāfī f370; the small sign is not a rule predicate.\n\n" +
    "Source-aligned plural *al-lātī* spellings receive a flagged two-count lām vowel where the Warsh text does not separately write that alif. Al-Wāfī c220 on 387–388 identifies the plural relative form, while the source alignment supplies the vowel; the Warsh orthographic equivalence is not independently settled here. At 70:1 *sāla* is read with alif; its derivation from hamzah, wāw or yāʾ is disputed (Shāṭibiyyah 1081; al-Wāfī f465), so the hamzah annotation is flagged. The flagged-annotation list below gives every reference.\n\n" +
    "The reported badal at 5:3 *āmmīn* is superseded by six-count lāzim before the original doubled mīm (Shāṭibiyyah 176, al-Wāfī c115). The interrogative article forms at 6:144, 6:145, 10:59 and 27:61 are annotated as the selected six-count ibdāl or tashīl, not ordinary badal (193–194, al-Wāfī c123). In 67:17 *a-amintum*, the two-count ibdāl and tashīl are named in the two-hamzah annotation (183–184, c119).\n\n" +
    "The alif before the final hamzah in 2:90, 2:263, 3:112, 3:181, 4:38, 4:154, 5:22 and 8:48 has the stronger six-count muttaṣil cause; 9:64, 11:69, 12:16 and 30:9 have a following qaṭʿ hamzah and six-count munfaṣil (Shāṭibiyyah 168–172, al-Wāfī c113–c114). In 15:61 and 54:41 the selected ibdāl is two counts, while the tashīl option retains badal (206–207, c129). The substitution at 46:31 is two counts and the following written wāw is silent (206–207, c129). At 60:4 the final wāw is a hamzah seat and the following alif a separator, not a second long vowel (171–175, c114).\n\n" +
    "The badal annotations at 21:98 *hāʾulāʾi ālihatan* and 26:3 *mina s-samāʾi āyatan* are retained: al-Wāfī c114 explicitly cites both as badal after a changed hamzah (Shāṭibiyyah 171–175). Al-Wāfī c129 on 206–207 explicitly gives the five *jāʾa āli* readings at 15:61 and 54:41; the selected and compatible alternatives are stated in the annotation. At 53:49 *ʿādan al-ūlā*, the annotation lists both qaṣr-only and ordinary badal transmissions (171–175 and 230–233, al-Wāfī c114 and c145); the default is qaṣr-only.\n\n" +
    "At 33:53, *al-nabīʾi illā* joins two kasrah hamzahs. Nāfiʿ retains the first hamzah (458–459; al-Wāfī f10); the second has ibdāl or tashīl (206–207; c129). With ibdāl, the following doubled lām gives six counts. The reverse independent source alignment found the previously missing junction. For the remaining generic two-word junctions, the Tanzil and separately aligned KFGQPC Ḥafṣ vowels agree at 119 sites, with no mixed cases; 33:6 has an anchored Tanzil source, giving the second hamzah fatḥah, but the independent KFGQPC Ḥafṣ source remains unanchored and is excluded from the two-source agreement count. The evidence report lists all skipped source alignments.\n\n" +
    "For an open same-word pair followed by an original sākin, the two separately aligned source forms agree on 17 pairs and 691 non-pairs, with no source-agreement mixed cells. The rule-versus-independent-source comparison additionally lists nine special treatments and three unaligned candidate words; it did not find an unannotated pair in its aligned candidate set. These checks exclude other written shapes and do not establish every same-word rule (183–185; al-Wāfī c119–c120).\n\n" +
    "At 54:25 *a-ulqiya* is an interrogative verb, not the definite article; the second hamzah is softened: Shāṭibiyyah 183–184 and 200–201, al-Wāfī c119 and c127. The other listed *al-layl* article occurrences have sun-lām annotations under the existing article rule (Tuḥfah 24–28).\n\n" +
    "At 43:18 Nāfiʿ reads *a-ushhidū* with two hamzahs; the second is softened for Warsh: Shāṭibiyyah 1022 and 183–184, al-Wāfī f414 and c119. At 41:8 *a-innakum* the first hamzah undergoes naql while the second receives tashīl: Shāṭibiyyah 183–184 and 226, al-Wāfī c119 and c142.\n\n" +
    "The three ṣilah signs unmatched under the default boundary reading, 47:39, 98:8 and 99:9, are emitted when joining to the next sūrah; the default sakt suppresses the linkage. The boundary choices are in Shāṭibiyyah 103–104, al-Wāfī c73, and the respective mīm and hāʾ rules in 112 and 158–159, al-Wāfī c80 and c109.\n\n";
  const runSevenDecisions = `\n## Run 7 source decisions\n\n` +
    `A corpus search found sixteen aligned waṣl-initial words whose original first radical is sākin hamzah. In connection its replacement follows the preceding vowel; on a fresh start it follows the starting vowel (214–215; al-Wāfī c133). The prior word's dropped long vowel and its stop restoration are handled separately. ` +
    `The nūn after a changed second hamzah is classified against the following consonant by the general nūn rules, including the four ikhfāʾ examples (286–290).\n\n` +
    `The previously flagged rāʾ examples are settled only where the aligned original or an explicitly named word supports the vowel and the listed options (343–357; al-Wāfī c189, c191, c192, c195, c199). Source-backed same-word hamzah pairs retain both transmitted alternatives; 41:43 remains flagged (183–185; c119–c120). ` +
    `The original badal candidates are source-confirmed where the written vowel and underlying hamzah agree; 27:89 follows Nāfiʿ's separately stated long form (171–175, 943; c114, f348). ` +
    `For 33:6 the Tanzil source confirms the original second-hamzah vowel, but the separately aligned KFGQPC Ḥafṣ word is unavailable; this is not a two-source agreement (209–212; c131).\n\n` +
    `The four muttaṣil candidates have source-confirmed fatḥ tanwīn; the opening ʿayn has the stated four- and six-count options and the source-confirmed *maḥyāya* form retains both yāʾ readings (168–170, 177, 413; c113, c116, c230). ` +
    `Stop-vowel choices with independently confirmed explicit tanwīn are certain about their listed options; inferred original vowels remain flagged (367–370; stop chapter). ` +
    `The three source-confirmed final nūn words named in al-Wāfī c115 receive ʿāriḍ (176).\n\n`;
  return intro + ledgerSection + body + "\n" + alternativeSection + joinedIqlabSection + unmarkedNaqlSection + unmarkedSection + crossLazimSection + unmarkedInclinationSection + haSaktSection + comparisonSection + runFourDecisions + runSixDecisions + runSevenDecisions + flaggedSection + flaggedStopSection;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  writeFileSync("RESIDUE-WARSH.md", await renderWarshMarkAudit());
  console.log("Wrote RESIDUE-WARSH.md");
}
