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
export function renderWarshMarkAudit(): string {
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
for (const row of rows) {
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
  `At 43:58 the independently supplied KFGQPC Ḥafṣ text writes tanwīn/iqlāb in the same phrase; the Warsh small mīm is absent. ` +
  `At 6:70 the six-count separated madd crosses a written stop sign and has no maddah. ` +
  `Both deserve qāriʾ review; the mark itself is not used as a rule trigger.\n\n`;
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
  `The independently indexed fatḥah-plus-sākin-hamzah forms implement the rule of 214–215, but individual matches other than the three regression examples remain flagged pending lexical review. ` +
  `Naql after tanwīn and sākin consonants is derived from independent qaṭʿ and predecessor word-form lists (226); the written initial vowel can also represent the fresh start. ` +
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
const flaggedSection = `## Flagged annotations by rule\n\n` + [...flagged.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([rule, refs]) => {
  const lines: string[] = [];
  for (let i = 0; i < refs.length; i += 25) lines.push(refs.slice(i, i + 25).join(", "));
  return `### ${rule} (${refs.length})\n\n${lines.join("\n\n")}\n`;
}).join("\n");
const flaggedStopSection = `\n## Flagged stop-dependent annotations at verse endings\n\n` +
  `These are emitted by the default verse-end stop. Arbitrary internal \`stopAt\` positions are not enumerated here; the original-vowel and lexical stop classifications still require review.\n\n` +
  [...flaggedStops.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([rule, refs]) => {
    const lines: string[] = [];
    for (let i = 0; i < refs.length; i += 25) lines.push(refs.slice(i, i + 25).join(", "));
    return `### ${rule} (${refs.length})\n\n${lines.join("\n\n")}\n`;
  }).join("\n");
  const ledgerSection = "\n## Letter-level diagnostic (run 5)\n\nThe provisional two-mode ledger and every candidate verse and offset are in [reports/warsh-letter-ledger.md](reports/warsh-letter-ledger.md). It uses the same tokenizer as the engine, over-approximates some categories, does not classify every letter phonologically, and is not an independent Ḥafṣ alignment. Its nonzero candidate lists are unresolved; they are not certified errors or evidence of correctness.\n";
  return intro + ledgerSection + body + "\n" + alternativeSection + joinedIqlabSection + unmarkedNaqlSection + unmarkedSection + crossLazimSection + unmarkedInclinationSection + haSaktSection + comparisonSection + runFourDecisions + flaggedSection + flaggedStopSection;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  writeFileSync("RESIDUE-WARSH.md", renderWarshMarkAudit());
  console.log("Wrote RESIDUE-WARSH.md");
}
