import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { greatIdgham, type Before, type LexicalCase, type Vowel } from "../src/riwayat/abu-amr/great-idgham.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Ref = { surah: number; ayah: number; index: number };
type Word = { reference: Ref; letters: Letter[] };
type Phrase = { id: string; firstKey: string; secondKey: string; first: string; second: string; firstVowel: Exclude<Vowel, "sukun">; secondVowel: Exclude<Vowel, "sukun">; before: Before; lexicalCase: LexicalCase; lines: readonly number[]; surah?: number; prefixes?: readonly string[]; previousKey?: string; expected?: "idgham" | "ikhfa" };
/** Al-Budūr's first source-named examples, using words only to locate the
 * phrase. These source descriptions, not the Susi print, select the rule. */
const phrases: readonly Phrase[] = [
  { id: "adam-min", firstKey: "ءادم", secondKey: "من", first: "م", second: "م", firstVowel: "u", secondVowel: "i", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "nahnu-nusabbihu", firstKey: "نحن", prefixes: ["و"], secondKey: "نسبح", first: "ن", second: "ن", firstVowel: "u", secondVowel: "u", before: "consonant-sukun", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "huda-allahi-huwa", firstKey: "الله", previousKey: "هدي", secondKey: "هو", first: "ه", second: "ه", firstVowel: "i", secondVowel: "u", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "ilmi-malaka", firstKey: "العلم", secondKey: "ما", first: "م", second: "م", firstVowel: "i", secondVowel: "a", before: "consonant-sukun", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "taamu-miskin", firstKey: "طعام", secondKey: "مسكين", first: "م", second: "م", firstVowel: "u", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "shahru-ramadan", firstKey: "شهر", secondKey: "رمضان", first: "ر", second: "ر", firstVowel: "u", secondVowel: "a", before: "consonant-sukun", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "yatabayyana-lakum", firstKey: "يتبين", secondKey: "لكم", first: "ن", second: "ل", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [150, 151], surah: 2 },
  { id: "haythu-thaqiftumuhum", firstKey: "حيث", secondKey: "ثقفتموهم", first: "ث", second: "ث", firstVowel: "u", secondVowel: "a", before: "lin", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "yaqulu-rabbana", firstKey: "يقول", secondKey: "ربنا", first: "ل", second: "ر", firstVowel: "u", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [150, 151], surah: 2 },
  { id: "yujibuka-qawluhu", firstKey: "يعجبك", secondKey: "قوله", first: "ك", second: "ق", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [139, 140], surah: 2 },
  { id: "ikhtalafa-fihi", firstKey: "اختلف", secondKey: "فيه", first: "ف", second: "ف", firstVowel: "a", secondVowel: "i", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "nikahi-hatta", firstKey: "النكاح", secondKey: "حتي", first: "ح", second: "ح", firstVowel: "i", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "qala-lahum", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "لهم", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qala-laha", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "لها", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qala-likullin", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "لكل", first: "ل", second: "ل", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qala-liman", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "لمن", first: "ل", second: "ل", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qila-linnasi", firstKey: "قيل", prefixes: ["و", "ف"], secondKey: "للناس", first: "ل", second: "ل", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qila-lahu", firstKey: "قيل", prefixes: ["و", "ف"], secondKey: "له", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qala-rabb", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "رب", first: "ل", second: "ر", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "qala-ra", lines: [150, 151] },
  { id: "qala-rabbi", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "ربي", first: "ل", second: "ر", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "qala-ra", lines: [150, 151] },
  { id: "qala-rabbana", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "ربنا", first: "ل", second: "ر", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "qala-ra", lines: [150, 151] },
  { id: "qala-rabbukum", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "ربكم", first: "ل", second: "ر", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "qala-ra", lines: [150, 151] },
  { id: "innahu-huwa", firstKey: "انه", prefixes: ["و", "ف"], secondKey: "هو", first: "ه", second: "ه", firstVowel: "u", secondVowel: "u", before: "moving", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "ladhahaba-bisamihim", firstKey: "لذهب", secondKey: "بسمعهم", first: "ب", second: "ب", firstVowel: "a", secondVowel: "i", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "numinu-laka", firstKey: "نومن", secondKey: "لك", first: "ن", second: "ل", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [150, 151], surah: 2 },
  { id: "israila-la", firstKey: "اسرءيل", secondKey: "لا", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "bayyinati-thumma", firstKey: "البينت", prefixes: ["ب"], secondKey: "ثم", first: "ت", second: "ث", firstVowel: "i", secondVowel: "u", before: "long-vowel", lexicalCase: "ordinary", lines: [146, 147, 148], surah: 2 },
  { id: "azimi-ma", firstKey: "العظيم", secondKey: "ما", first: "م", second: "م", firstVowel: "i", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "tabayyana-lahum", firstKey: "تبين", prefixes: ["و", "ف"], secondKey: "لهم", first: "ن", second: "ل", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [150, 151], surah: 2 },
  { id: "kadhalika-qala", firstKey: "كذلك", secondKey: "قال", first: "ك", second: "ق", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [139, 140], surah: 2 },
  { id: "yaqulu-lahu", firstKey: "يقول", prefixes: ["و", "ف"], secondKey: "له", first: "ل", second: "ل", firstVowel: "u", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "kitaba-bilhaqq", firstKey: "الكتب", secondKey: "بالحق", first: "ب", second: "ب", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "kada-tazighu", firstKey: "كاد", secondKey: "تزيغ", first: "د", second: "ت", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [144, 145], surah: 9 },
  { id: "bada-tawkidiha", firstKey: "بعد", secondKey: "توكيدها", first: "د", second: "ت", firstVowel: "a", secondVowel: "a", before: "consonant-sukun", lexicalCase: "ordinary", lines: [144, 145], surah: 16 },
  { id: "mutatahhirina-nisaukum", firstKey: "المتطهرين", secondKey: "نساوكم", first: "ن", second: "ن", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "allahi-huzuwan", firstKey: "الله", secondKey: "هزوا", first: "ه", second: "ه", firstVowel: "i", secondVowel: "u", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "an-yatiya-yawmun", firstKey: "ياتي", previousKey: "ان", secondKey: "يوم", first: "ي", second: "ي", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "qala-labithtu", firstKey: "قال", secondKey: "لبثت", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "tabayyana-lahu", firstKey: "تبين", prefixes: ["و", "ف"], secondKey: "له", first: "ن", second: "ل", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [150, 151], surah: 2 },
  { id: "allahu-yalamu-ma", firstKey: "يعلم", previousKey: "الله", secondKey: "ما", first: "م", second: "م", firstVowel: "u", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "adhaba-bilmaghfira", firstKey: "العذاب", prefixes: ["و"], secondKey: "بالمغفرة", first: "ب", second: "ب", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "masiru-la-yukallif", firstKey: "المصير", secondKey: "لا", first: "ر", second: "ل", firstVowel: "u", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [150, 151], surah: 2 },
  { id: "rahim-maliki", firstKey: "الرحيم", secondKey: "ملك", first: "م", second: "م", firstVowel: "i", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "fihi-huda", firstKey: "فيه", prefixes: ["و", "ف"], secondKey: "هدي", first: "ه", second: "ه", firstVowel: "i", secondVowel: "u", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qila-lahum", firstKey: "قيل", prefixes: ["و", "ف"], secondKey: "لهم", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "jaala-lakum", firstKey: "جعل", prefixes: ["و", "ف"], secondKey: "لكم", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qala-rabbuka", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "ربك", first: "ل", second: "ر", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "qala-ra", lines: [150, 151] },
  { id: "laka-qala", firstKey: "لك", secondKey: "قال", first: "ك", second: "ق", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [139, 140] },
  { id: "aalamu-ma", firstKey: "اعلم", prefixes: ["و"], secondKey: "ما", first: "م", second: "م", firstVowel: "u", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "yastahyuna-nisaakum", firstKey: "يستحيون", prefixes: ["و"], secondKey: "نساءكم", first: "ن", second: "ن", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "min-badi-dhalika", firstKey: "بعد", previousKey: "من", secondKey: "ذلك", first: "د", second: "ذ", firstVowel: "i", secondVowel: "a", before: "consonant-sukun", lexicalCase: "ordinary", lines: [144, 145] },
  { id: "yaktubuna-alkitaba-biaydihim", firstKey: "الكتب", previousKey: "يكتبون", secondKey: "بايديهم", first: "ب", second: "ب", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "nahnu-lahu", firstKey: "نحن", prefixes: ["و", "ف"], secondKey: "له", first: "ن", second: "ل", firstVowel: "u", secondVowel: "a", before: "consonant-sukun", lexicalCase: "nahnu-lam", lines: [150, 151] },
  { id: "yahkumu-baynahum-baqara", firstKey: "يحكم", prefixes: ["و", "ف"], secondKey: "بينهم", first: "م", second: "ب", firstVowel: "u", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [152], surah: 2, expected: "ikhfa" },
  { id: "qala-la", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "لا", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qala-lahu", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "له", first: "ل", second: "ل", firstVowel: "a", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "qala-libanihi", firstKey: "قال", prefixes: ["و", "ف"], secondKey: "لبنيه", first: "ل", second: "ل", firstVowel: "a", secondVowel: "i", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119] },
  { id: "jaala-rabbuka", firstKey: "جعل", prefixes: ["و", "ف"], secondKey: "ربك", first: "ل", second: "ر", firstVowel: "a", secondVowel: "a", before: "moving", lexicalCase: "ordinary", lines: [150, 151] },
  { id: "azlamu-mimman", firstKey: "اظلم", secondKey: "ممن", first: "م", second: "م", firstVowel: "u", secondVowel: "i", before: "moving", lexicalCase: "ordinary", lines: [118, 119] },
  // In these files Ibrāhīm's yāʾ is a small encoded sign, not a base letter.
  { id: "ibrahima-musalla", firstKey: "ابرهم", secondKey: "مصلي", first: "م", second: "م", firstVowel: "a", secondVowel: "u", before: "long-vowel", lexicalCase: "ordinary", lines: [118, 119], surah: 2 },
  { id: "ismailu-rabbana", firstKey: "اسمعيل", prefixes: ["و"], secondKey: "ربنا", first: "ل", second: "ر", firstVowel: "u", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [150, 151], surah: 2 },
  { id: "haythu-shitum", firstKey: "حيث", secondKey: "شيتم", first: "ث", second: "ش", firstVowel: "u", secondVowel: "i", before: "lin", lexicalCase: "ordinary", lines: [149] },
  { id: "haythu-shituma", firstKey: "حيث", secondKey: "شيتما", first: "ث", second: "ش", firstVowel: "u", secondVowel: "i", before: "lin", lexicalCase: "ordinary", lines: [149] },
  { id: "haythu-tumarun", firstKey: "حيث", secondKey: "تومرون", first: "ث", second: "ت", firstVowel: "u", secondVowel: "u", before: "lin", lexicalCase: "ordinary", lines: [149] },
  { id: "hadithi-sanastadrijuhum", firstKey: "الحديث", secondKey: "سنستدرجهم", first: "ث", second: "س", firstVowel: "i", secondVowel: "a", before: "long-vowel", lexicalCase: "ordinary", lines: [149] },
];
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const ch of word.normalize("NFD")) {
    if (BASE_LETTERS.has(ch.codePointAt(0)!)) result.push({ base: ch, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += ch;
  }
  return result;
}
const key = (word: Word) => word.letters.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");
const refKey = (r: Ref) => `${r.surah}:${r.ayah}:${r.index}`;
function words(rows: Row[]): Word[] {
  return rows.flatMap(row => row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length).map((word, index) => ({
    reference: { surah: row.sura_no ?? row.sora!, ayah: row.aya_no, index }, letters: word,
  })));
}

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates source-named great-idgham phrases and compares the Susi print", () => {
  const d = words(JSON.parse(readFileSync(paths.duri, "utf8")) as Row[]);
  const s = words(JSON.parse(readFileSync(paths.susi, "utf8")) as Row[]);
  const byRef = new Map(s.map((word, index) => [refKey(word.reference), { word, index }]));
  const observations: { phrase: string; lines: readonly number[]; transmitter: "susi"; first: Ref; second: Ref;
    firstLetter: string; firstVowel: Exclude<Vowel, "sukun">; secondLetter: string; secondVowel: Exclude<Vowel, "sukun">;
    before: Before; reading: "idgham" | "ikhfa"; susiFirst: Ref | null; susiSecond: Ref | null; susiPrint: string }[] = [];
  const evidenceErrors: string[] = [];
  for (const phrase of phrases) {
    const result = greatIdgham({ transmitter: "susi", boundary: "between-words", connected: true,
      first: phrase.first, second: phrase.second, firstVowel: phrase.firstVowel, secondVowel: phrase.secondVowel,
      before: phrase.before, firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: phrase.lexicalCase });
    expect(result, phrase.id).toMatchObject({ kind: "reading", readings: [phrase.expected ?? "idgham"] });
    expect(result.lines, phrase.id).toEqual(expect.arrayContaining([...phrase.lines]));
    const beforeCount = observations.length;
    for (let index = 0; index + 1 < d.length; index++) {
      const first = d[index]!, second = d[index + 1]!;
      const firstKey = key(first);
      const firstMatches = firstKey === phrase.firstKey || (phrase.prefixes ?? []).some(prefix => firstKey === prefix + phrase.firstKey);
      const previous = d[index - 1];
      const previousMatches = !phrase.previousKey || (!!previous && previous.reference.surah === first.reference.surah && key(previous) === phrase.previousKey);
      if (first.reference.surah !== second.reference.surah || (phrase.surah && first.reference.surah !== phrase.surah) || !firstMatches || !previousMatches || key(second) !== phrase.secondKey) continue;
      // The source phrase and grammar select the rule; compare the Duri
      // spelling and vowels only after that independent selection.
      const firstLetter = first.letters.at(-1)!, secondLetter = second.letters[0]!;
      const marks = { a: "\u064e", i: "\u0650", u: "\u064f" } as const;
      if (firstLetter.base !== phrase.first || secondLetter.base !== phrase.second ||
          !firstLetter.marks.includes(marks[phrase.firstVowel]) || !secondLetter.marks.includes(marks[phrase.secondVowel]))
        evidenceErrors.push(`${phrase.id} at ${refKey(first.reference)}: letters or vowels differ from the source identity`);
      let aligned = byRef.get(refKey(first.reference));
      let next = aligned && s[aligned.index + 1];
      if (!aligned || !next || refKey(next.reference) !== refKey(second.reference) || key(aligned.word) !== key(first) || key(next) !== key(second)) {
        // A split earlier in the Susi verse can shift both word indices.
        // Locate the two source-selected words by their verse and neighbors,
        // independently of the print's assimilation signs.
        const candidates = s.flatMap((word, susiIndex) => {
          const following = s[susiIndex + 1];
          return word.reference.surah === first.reference.surah && word.reference.ayah === first.reference.ayah && key(word) === key(first)
            && following && following.reference.surah === second.reference.surah && following.reference.ayah === second.reference.ayah && key(following) === key(second)
            ? [{ word, index: susiIndex }] : [];
        });
        aligned = candidates.length === 1 ? candidates[0] : undefined;
        next = aligned && s[aligned.index + 1];
      }
      let susiPrint = "unresolved-word-alignment";
      if (aligned && next && key(aligned.word) === key(first) && key(next) === key(second)) {
        const sf = aligned.word.letters.at(-1)!, sn = next.letters[0]!;
        const moving = /[\u064e\u064f\u0650]/u.test(sf.marks);
        susiPrint = !moving && sn.marks.includes("\u0651") ? "printed-merge" : moving && !sn.marks.includes("\u0651") ? "printed-distinct" : "ambiguous-print";
      }
      observations.push({ phrase: phrase.id, lines: phrase.lines, transmitter: "susi", first: first.reference, second: second.reference,
        firstLetter: phrase.first, firstVowel: phrase.firstVowel, secondLetter: phrase.second, secondVowel: phrase.secondVowel,
        before: phrase.before, reading: phrase.expected ?? "idgham", susiFirst: aligned?.word.reference ?? null, susiSecond: next?.reference ?? null, susiPrint });
    }
    if (observations.length === beforeCount) evidenceErrors.push(`${phrase.id}: no source-identified phrase found`);
  }
  expect(evidenceErrors).toEqual([]);
  const counts: Record<string, number> = {};
  for (const site of observations) counts[site.firstLetter] = (counts[site.firstLetter] ?? 0) + 1;
  expect(new Set(observations.map(site => refKey(site.first))).size).toBe(observations.length);
  expect(observations.filter(site => site.susiPrint !== "printed-merge")).toMatchObject([
    { phrase: "yahkumu-baynahum-baqara", reading: "ikhfa", susiPrint: "ambiguous-print" },
  ]);
  // Al-Budur, vol. 1, the al-Baqara section ending in 2:141, explicitly
  // counts four instances of nahnu lahu in that section.
  expect(observations.filter(site => site.phrase === "nahnu-lahu" && site.first.surah === 2 && site.first.ayah <= 141)).toHaveLength(4);
  // Al-Wafi on 144–145 explicitly says these are the only two places with
  // open dal after a sakin before ta; the first uses Abu Amr's tazighu form.
  expect(observations.filter(site => site.phrase === "kada-tazighu" || site.phrase === "bada-tawkidiha")).toHaveLength(2);
  if (process.env.ABU_AMR_WRITE_SOURCE_IDGHAM === "1") writeFileSync("src/riwayat/abu-amr/source-phrase-idgham-audit.json", JSON.stringify({
    status: "Sixty-five source-selected phrase families, not a complete great-idgham census. Susi marks are observations only.",
    source: "al-Shatibiyyah 118–119 and 139–151 with al-Wafi; al-Budur al-Zahira vol. 1, first al-Baqara sections", counts, sites: observations,
  }) + "\n");
});
