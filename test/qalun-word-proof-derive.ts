/** Derives the joined form of every Qālūn word from the Ḥafṣ word, the table
 * of forms and the general chapters of al-Shāṭibiyyah. Numbers are poem lines.
 * The printed Qālūn text is not read here. */
import { FORMS, type FormEntry } from "./qalun-word-proof-forms.js";
import { plain, type PrintedWord } from "./qalun-word-proof-text.js";

export interface Derived {
  readonly source: PrintedWord;
  /** Words of the preferred joined reading; empty where Nāfiʿ has no word. */
  text: string;
  /** Other transmitted joined forms, after the preferred one. */
  others: string[];
  /** The form at a stop, where it is not the joined form without its vowel. */
  stop?: string[];
  /** Lines used, for the record. */
  lines: number[];
  tags: Set<string>;
  /** Entries of the table used here. */
  forms: FormEntry[];
}

const at = (w: PrintedWord): string => `${w.surah}:${w.ayah}`;
const form = (s: string): string => s.split(" ").map((x) => plain(x, "hafs")).join(" ");

const PLACED = new Map<string, { e: FormEntry; nth: number }[]>();
const EVERYWHERE: FormEntry[] = [];
for (const e of FORMS) {
  if (e.hafs === "*") { EVERYWHERE.push(e); continue; }
  for (const place of e.hafs.split(",")) {
    const [ref, nth] = place.split("#");
    PLACED.set(ref!, [...(PLACED.get(ref!) ?? []), { e, nth: Number(nth ?? 0) }]);
  }
}
export const unusedForms = new Set(FORMS);

/** 387–419: the yāʾ of possession, by the sound that follows. */
const SAKIN_BEFORE_HAMZA = new Set(["7:143", "9:49", "19:43", "11:47", "40:26", "40:60", "2:152", "27:19", "46:15",
  "12:100", "28:34", "7:14", "15:36", "38:79", "63:10", "12:33", "40:41", "40:43", "2:40", "18:96"]);
const SAKIN_WORDS = /^(?:ءaرiنI|تaفتiننI|فa\^تتaبiعنI|وaتaرحaمنI|ذaرUنI|\^دعUنI|فa\^ذكuرUنI|ءaوزiعنI|ءiخوaتI|يuصaددiق(?:u)?نI|ءaنظiرنI|فaءaنظiرنI|ءaخخaرتaنI|ذuررiييaتI|يaدعUنaنI|(?:وa)?تaدعUنaنI|بiعaهدI|ءAتUنI)$/u;

/** 420–441: the added yāʾs Qālūn reads when joined and drops at a stop. */
const ADDED: Record<string, [RegExp, number]> = {
  "89:4": [/^يaسرi$/u, 423], "54:8": [/^\^لددAعi$/u, 423], "42:32": [/^\^لجaوAرi$/u, 423], "50:41": [/لمuنAدi$/u, 423],
  "18:24": [/^يaهدiيaنi$/u, 423], "18:40": [/^يuءتiيaنi$/u, 423], "18:66": [/^تuعaللiمaنi$/u, 423],
  "17:62": [/^ءaخخaرتaنi$/u, 424], "20:93": [/^تaتتaبiعaنi$/u, 424], "18:64": [/^نaبغi$/u, 424], "11:105": [/^يaءتi$/u, 425],
  "40:38": [/^\^تتaبiعUنi$/u, 425], "18:39": [/^تaرaنi$/u, 426], "27:36": [/^ءaتuمiددUنaنi$/u, 426],
  "89:15": [/^ءaكرaمaنi$/u, 428], "89:16": [/^ءaهAنaنi$/u, 428], "17:97": [/^\^لمuهتaدi$/u, 430], "18:17": [/^\^لمuهتaدi$/u, 430],
  "3:20": [/^\^تتaبaعaنi$/u, 431],
};

const THREE_HAMZAS = new Set(["7:123", "20:71", "26:49"]);

export function derive(hafs: readonly PrintedWord[]): Derived[] {
  const base = hafs.map((w) => ({ source: w, text: plain(w.text, "hafs"), others: [] as string[], lines: [] as number[], tags: new Set<string>(), forms: [] as FormEntry[] }) as Derived);
  // The forms of single words.
  const counts = new Map<string, number>();
  for (const d of base) {
    const w = d.source, original = d.text;
    for (const { e, nth } of PLACED.get(at(w)) ?? []) {
      const from = form(e.from), to = form(e.to);
      const key = `${at(w)}|${e.line}|${e.from}`;
      if (!original.includes(from)) continue;
      const seen = (counts.get(key) ?? 0) + 1; counts.set(key, seen);
      if (nth && nth !== seen) continue;
      d.text = d.text.replace(from, to); d.lines.push(e.line); d.forms.push(e); unusedForms.delete(e);
    }
    for (const e of EVERYWHERE) {
      const from = form(e.from);
      if (e.line === 677 ? d.text === from : d.text.includes(from)) { d.text = d.text.replace(from, form(e.to)); d.lines.push(e.line); unusedForms.delete(e); }
    }
  }
  const mark = (d: Derived, line: number, text: string): void => { if (d.text !== text) { d.text = text; d.lines.push(line); } };
  const place = (d: Derived, ...refs: string[]): boolean => refs.includes(at(d.source));
  for (const d of base) mark(d, 538, d.text.replace(/([يت]a)حسaب/u, "$1حسiب"));
  // 1064, 1010: words Nāfiʿ does not have.
  base.forEach((d, i) => {
    if (place(d, "57:24") && d.text === "هuوa") mark(d, 1064, "");
    // 692, 996: aw stands alone.
    if (place(d, "7:98", "37:17", "56:48") && d.text.startsWith("ءaو")) d.text = d.text.replace(/^ءaوa?ء/u, "ءaو ء");
    // Two words written as one in the Ḥafṣ print.
    if (place(d, "72:16") && d.text === "وaءaللaوi") d.text = "وaءaن لaوi";
    if (place(d, "15:7") && d.text === "لaومA") d.text = "لaو مA";
    if (place(d, "27:20", "36:22") && /^(?:وa)?مAل/u.test(d.text)) d.text = d.text.replace("مAل", "مA ل");
    // 765: the sākin nūn before hamzat al-waṣl.
    if (place(d, "20:77", "26:52") && d.text === "ءaن") mark(d, 765, "ءaنi");
    if (place(d, "40:26") && d.text === "ءaو") { mark(d, 1010, ""); mark(base[i + 1]!, 1010, "وaءaن"); }
  });
  for (const d of base) {
    let t = d.text;
    // 449: huwa and hiya after wāw, fāʾ and lām.
    t = t.replace(/^((?:وa|فa)?لa|وa|فa)ه[ui]([وي])a$/u, "$1ه$2a"); mark(d, 449, t);
    // 458: the hamzah of prophecy. 459: two joins of al-Aḥzāb keep the yāʾ.
    if (/نaبiيي|ءaنبiيAء|نuبuووaت/u.test(t)) {
      if (place(d, "33:50") && t === "لiلنaبiييi" || place(d, "33:53") && t === "^لننaبiييi" && base[base.indexOf(d) + 1]!.text === "ءiللA") {
        d.lines.push(459); d.tags.add("nabi-ya"); d.stop = [t.replace("بiييi", "بIءi")];
      } else mark(d, 458, t.replace("نuبuووaت", "نuبUءaت").replace("ءaنبiيAء", "ءaنبiءAء").replace(/نaبiيي([aiuIU])/u, "نaبIء$1"));
      t = d.text;
    }
    // 524: the noun ukul before a pronoun or in the genitive.
    // 638: raʾayta after the hamzah of a question; the second hamzah softened.
    mark(d, 638, t.replace(/^((?:ءa)(?:فa)?)رaءaيت/u, "$1رa~aيت")); t = d.text;
    // 559–562: hā antum with its alif, the hamzah softened.
    mark(d, 559, t.replace(/^هAءaنتuم/u, "هA~aنتuم")); t = d.text;
    // 199: aʾimmah, softened without an alif for Qālūn.
    if (/^(?:وa)?ءaءiممaت/u.test(t)) { mark(d, 199, t.replace("ءaءi", "ءa~i")); t = d.text; d.tags.add("aimmah"); }
    // 189, 1026: three hamzahs, no alif between (194).
    if (THREE_HAMZAS.has(at(d.source)) && t === "ءAمaنتuم") { mark(d, 189, "ءa~Aمaنتuم"); d.tags.add("three"); }
    else if (at(d.source) === "43:58" && t.startsWith("ءaءAلi")) { mark(d, 1026, t.replace("ءaءA", "ءa~A")); d.tags.add("three"); }
    // 183, 196, 200: two hamzahs in one word, softened after an alif.
    else if (/^ءaءuشهiدU$/u.test(t)) { mark(d, 1022, "ءA~uشهiدU"); d.others.push("ءa~uشهiدU"); d.tags.add("ashhadu"); }
    else if (/^ءaء[aiu]/u.test(t)) { mark(d, 196, t.replace(/^ءaء/u, "ءA~")); d.tags.add("two"); }
    t = d.text;
    // 229: al-ān of Yūnus with the vowel of its hamzah on the lām.
    if (place(d, "10:51", "10:91") && t === "ءAلءAنa") { mark(d, 229, "ءAلAنa"); d.tags.add("alan"); }
    // 862: the way of Abū Nashīṭ in al-Taysīr is the hamzah, that of al-Ḥulwānī the yāʾ.
    if (place(d, "19:19") && t === "لiءaهaبa") { d.others.push("لiيaهaبa"); d.lines.push(862); }
    // 163: the short vowel, and the link as the other way.
    if (place(d, "20:75") && t === "يaءتiهI") { mark(d, 163, "يaءتiهi"); d.others.push("يaءتiهI"); }
  }
  // 230–232: ʿādan al-ūlā, the tanwīn merged into the lām, a hamzah on the wāw.
  base.forEach((d, i) => {
    if (place(d, "53:50") && d.text === "^لءUلA") { mark(d, 231, "^لuءلA"); d.tags.add("ula"); base[i - 1]!.tags.add("ula-tanwin"); }
  });
  // yuḥyī is written with one yāʾ for its two beside a sākin; a stop has the long
  // vowel (al-Nashr, the end of the chapter on stopping by the script).
  for (const d of base) if (/(?:u|تa)حيi$/u.test(d.text)) d.text = d.text.replace(/i$/u, "I");
  const next = (i: number): Derived | undefined => { let j = i + 1; while (base[j]?.text === "") j++; return base[j]?.source.surah === base[i]!.source.surah ? base[j] : undefined; };
  // 420–441 first: an added yāʾ before a hamzah then keeps its sukūn.
  base.forEach((d, i) => {
    const rule = ADDED[at(d.source)];
    if (rule && rule[0].test(d.text)) { d.stop = [d.text.replace(/i$/u, "")]; mark(d, rule[1], d.text.replace(/i?$/u, "I")); d.tags.add("added"); }
    if (place(d, "27:36") && /^ءAتAنi(?:يa)?$/u.test(d.text)) { d.text = "ءAتAنiيa"; d.lines.push(429); d.tags.add("added"); d.stop = ["ءAتAنI", "ءAتAن"]; }
    if (place(d, "40:15") && d.text === "^تتaلAقi" || place(d, "40:15") && d.text === "^لتتaلAقi" || place(d, "40:32") && /تتaنAدi$/u.test(d.text)) { d.others.push(d.text.replace(/i$/u, "I")); d.lines.push(435); }
    if (place(d, "2:186") && /^(?:\^لددAعi|دaعAنi)$/u.test(d.text)) { d.others.push(d.text.replace(/i$/u, "I")); d.lines.push(436); }
    void i;
  });
  // 387–419: yāʾ of possession.
  base.forEach((d, i) => {
    const w = d.source, n = next(i), t = d.text;
    if (d.tags.has("added") || !POSSESSIVE(d)) return;
    const open = t.replace(/I$/u, "iيa"), closed = t.replace(/iيa$/u, "I");
    if (!n) return;
    if (/^[ء~]/u.test(n.text) || n.text.startsWith("ءa~")) {
      const v = n.text[1];
      const sakin = SAKIN_BEFORE_HAMZA.has(at(w)) && SAKIN_WORDS.test(closed) || place(d, "46:15") && /^ذuررiييaتI$/u.test(closed) || place(d, "38:79", "15:36", "7:14") && /ءaنظiرنI$/u.test(closed);
      mark(d, v === "a" || v === "A" ? 390 : v === "i" || v === "I" ? 400 : 406, sakin ? closed : /[AI]$/u.test(t) || t.endsWith("iيa") ? open : t);
      if (place(d, "41:50") && t.startsWith("رaبب")) { d.others.push(closed); d.lines.push(1017); }
    } else if (/^\^ل/u.test(n.text) && /^\^لل?/u.test(n.text) && !/^\^لت/u.test(n.text.slice(0, 0))) mark(d, 407, open);
    else if (n.text.startsWith("^")) {
      // 411–412
      if (place(d, "20:41", "20:42", "25:30", "61:6")) mark(d, 412, open);
      else mark(d, 411, closed);
    } else {
      // 413–419
      if (place(d, "3:20", "6:79") && /^وaجهI$/u.test(closed) || place(d, "2:125", "22:26") && /^بaيتI$/u.test(closed) || place(d, "109:6", "36:22") && /لI$/u.test(closed) || place(d, "6:162") && t.startsWith("وaمaمAت")) mark(d, 414, open);
      else mark(d, 417, closed);
    }
  });
  base.forEach((d) => { if (place(d, "6:162") && /^وaمaحيAيa$/u.test(d.text)) { mark(d, 413, "وaمaحيAي"); } });
  base.forEach((d) => { if (place(d, "43:68") && /^يAعiبAدi?$/u.test(d.text)) { d.stop = ["يAعiبAدI"]; mark(d, 418, "يAعiبAدI"); } });
  base.forEach((d, i) => {
    const n = next(i);
    if (!n) return;
    // 521: anā before a hamzah.
    if (/(?:^|[وف]a)ءaنa°$/u.test(d.text) && /^ء/u.test(n.text)) {
      if (/^ء[aAuU]/u.test(n.text)) mark(d, 521, d.text.replace("a°", "A"));
      // al-Taysīr gives Abū Nashīṭ the long vowel alone; 521 adds the short one.
      else { d.others.push(d.text); mark(d, 521, d.text.replace("a°", "A")); d.tags.add("ana-kasra"); }
    }
    // 495–497: the first of two sākins before a third letter with an original ḍammah.
    if (/^\^/u.test(n.text) && DAMMA_START(n.text)) {
      if (/[نتد]i$|[لو]i$/u.test(d.text) && HELPING.test(d.text)) mark(d, 495, d.text.replace(/i$/u, "u"));
    }
  });
  // 202–213: two hamzahs that meet between two words.
  base.forEach((d, i) => {
    const n = next(i);
    if (!n || d.tags.has("added")) return;
    const a = /ء([aiu])$/u.exec(d.text), b = /^ء([aiuAIU])/u.exec(n.text);
    if (!a || !b || n.text.startsWith("ءa~") || n.text.startsWith("ءA~")) { if (!a || !b) return; }
    const x = a[1]!, y = b[1]!.toLowerCase();
    d.tags.add(`cross-${x}${y}`);
    if (x === y) {
      // 212: at a stop the first hamzah is no longer beside the second.
      d.stop = [d.text.slice(0, -1)];
      if (x === "a") mark(d, 204, d.text.replace(/ءa$/u, ""));
      else if (/Uءi$/u.test(d.text)) { d.others.push(d.text.replace(/ءi$/u, "~i")); mark(d, 205, d.text.replace(/Uءi$/u, "uووi")); }
      else if (/Iءi$/u.test(d.text)) { mark(d, 459, d.text.replace(/Iءi$/u, "iييi")); }
      else mark(d, 204, d.text.replace(/ء([iu])$/u, "~$1"));
    } else {
      const rest = n.text.slice(1);
      if (x === "a") mark(n, 209, `~${rest}`);
      else if (y === "a") mark(n, 211, (x === "u" ? "و" : "ي") + rest);
      // Both stand in al-Taysīr. The softened one is al-Dānī's reading on the
      // way of Abū Nashīṭ (al-Nashr); the wāw he calls the better transmitted.
      else { n.others.push(`و${rest}`); mark(n, 212, `~${rest}`); }
    }
  });
  return base;
}
const HELPING = /^(?:فaمaن|ءaن|وaءaن|فaءaن|قuل|وaقuل|ءaو|وaلaقaد|وaقAلaت|قAلaت|لaقaد|لAكiن|وaلAكiن|.*N)i$/u;
/** The third letter of the verb has a ḍammah of its own. */
const DAMMA_START = (s: string): boolean => /^\^[^aiuAIU]{1,2}[uU]/u.test(s) && !/^\^(?:ل(?!ءuخ)|مشU|ءتU|قضU|بنU|مرuءU)/u.test(s);
/** A final yāʾ that is the speaker (387–388). These words end in another yāʾ:
 * the root, the plural of a construct, the feminine command, the relatives. */
const OTHER_YA = new Set(`تuحيI نuحيI لaمuحيI وaءuحيI وaيuحيI يAبaنI نuرI تaحزaنI فaنaسI وaنaسI يaهəددI حaيI ^بتuلI ^بلaعI ^تتaخiذI ^دخuلI ^رجiعI ^قنuتI ^لءaيدI ^لتتaرAقI ^لددAعI ^لززAنI ^للAءI ^للAتI ^للaتI ^للaذI
^لمaثAنI ^لمaوAلI ^لمuقIمI ^لمuهتaدI ءAتI ءAوI ءI ءUتI ءUحI ءUذI ءUفI ءaءuلقI ءaبتaغI ءaبغI ءaتaهتaدI ءaدرI
ءaعصI ءaفI ءaقلiعI ءaكرiمI ءaمضI ءaنaجزI ءaووiبI ءaيدI ءiييI ءuحيI ءuخفI ءuغنI ءuلI ءuلقI بAدI بaقI بaنI
بi^للaتI بi^للaذI بi^لننaوAصI بiءaيدI بiبaنI بiتAرiكI بiرAددI بiمuصرiخiييI بiهAدI بuغI تaءتI تaبتaغI تaبغI
تaجرI تaجزI تaخAفI تaدرI تaرمI تaزدaرI تaستaوI تaسقI تaشتaهI تaغنI تaقضI تaمشI تaهدI تaهوI تuءتI تuبقI تuخفI
تuرجI تuغنI تuلقI ثAنI ثaمAنI حAضiرI خaشI دAعI دuعI ذI ذaوI رaضI رaوAسI سaءAوI سaءuلقI سaنaجزI سaنuلقI ظAلiمI
عAبiرI عaدuووI عaمI عuفI فI فa^دخuلI فa^سلuكI فa^نظuرI فaءuلقI فaءuوAرI فaفI فaقUلI فaكuلI فaنuججI فaهI فaيUحI
فaيaستaحيI فaيaسقI فaيuحيI قuضI كUنI كa^للaتI كa^للaذI كuلI كuلuI لaتaهدI لaتuبدI لaفI لaقuضI لaللaذI لaهI
لaيAلI لaيaبغI لiءuلI لiبaنI لiتaجرI لiتaفتaرI لiذI لiللaتI لiللaذI لiنaهتaدI لiنuحيI لiيaجزI لiيaقضI لiيuبدI
مaثAنI مaوAلI مuتتaخiذI مuحiللI مuخزI مuعجiزI مuقنiعI مuهلiكI نUحI نUدI نaءتI نaبتaغI نaبغI نaجزI نaدرI نaسI
نaسقI نaشتaرI نaطوI نaهدI نuجAزI نuحيI نuخفI نuسaووI نuملI نuنaججI نuنجI نuوaللI هAدI هI هuدI وUرI وa^دخuلI
وa^ركaعI وa^ستaغفiرI وa^سجuدI وa^شرaبI وa^لززAنI وa^للAءI وa^للAتI وa^للaتI وa^للaذI وa^لمuقIمI وaءUحI وaءaيدI
وaءuلI وaءuلقI وaءuملI وaبi^للaذI وaبiذI وaتaشتaكI وaتaهدI وaتuءوI وaتuخفI وaخaشI وaذI وaرaضI وaسaنaجزI
وaسaيaجزI وaفI وaقaررI وaقuضI وaلiتaجرI وaلiذI وaلiيaبتaلI وaلiيuبلI وaلiيuخزI وaنaستaحيI وaنuرI وaهI وaهuززI
وaيaجزI وaيaستaحيI وaيaمشI وaيaهدI وaيuربI وaيuنaججI يAءuلI يUحI يUصI يaءتI يaتتaقI يaجتaبI يaجرI يaجزI
يaستaحيI يaستaوI يaشتaرI يaشرI يaشوI يaصطaفI يaغلI يaفتaدI يaفتaرI يaقضI يaمشI يaنبaغI يaهiددI يaهتaدI يaهدI
يuءتI يuءذI يuحيI يuخزI يuزaككI يuزجI يuصaللI يuغشI يuغنI يuلقI يuنAدI يuوAرI`.split(/\s+/u));
const POSSESSIVE = (d: Derived): boolean => {
  const closed = d.text.replace(/iيa$/u, "I");
  if (!closed.endsWith("I") || OTHER_YA.has(closed)) return false;
  return !/هI$/u.test(closed) || /وaجهI$/u.test(closed);
};
