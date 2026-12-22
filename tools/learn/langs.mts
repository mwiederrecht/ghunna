/**
 * The languages. English and Arabic live in the code; every other language is one file,
 * site/learn/lang/<code>.json, plus its pages in site/learn/content/<code>/ and its parts in
 * site/learn/parts/<name>.<code>.html. Quran text, references, examples and recordings always
 * come from the same data for every language.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { GROUPS, PAGES, type Lang } from "./pages.mts";
import { TEXT } from "./text.mts";
import { RULE_TEXT } from "./rule-text.mts";

export interface Pack {
  code: Lang; name: string; dir: "ltr" | "rtl"; /** numbering system for digits */ nu: string;
  /** which form of names of books, surahs and reciters this language reads: romanised or Arabic */ names: "en" | "ar";
  /** letters of the romanised reading, where they differ from English; null shows none */ translit: Record<string, string> | null;
  mushaf: string; font: string; /** the check passed: only then is the language published */ checked: boolean;
  poem: { tuhfah: string; jazariyyah: string }; ui: any; counts: (n: string) => string;
  groups: Record<string, string>; pages: Record<string, string>; slugs: Record<string, string>;
  rules: Record<string, [string, string]>; reciters: Record<string, string>;
  /** footnotes only this language uses: id -> html with its link */ sources?: Record<string, string>;
}
const pick = (o: Record<string, any>, l: string) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[l]]));
const own = (l: "en" | "ar", x: Partial<Pack>): Pack => ({
  code: l, dir: "ltr", nu: "latn", names: l, translit: null, mushaf: "", font: "atkinson", checked: true, poem: { tuhfah: "Tuhfat al-Atfal", jazariyyah: "al-Muqaddimah al-Jazariyyah" },
  ui: TEXT[l], counts: TEXT[l]!.counts, groups: pick(GROUPS, l), pages: Object.fromEntries(PAGES.map((p) => [p.id, p[l]])), slugs: Object.fromEntries(PAGES.map((p) => [p.id, p.slug])), rules: pick(RULE_TEXT, l), reciters: {}, name: "", ...x,
});
export const PACKS: Record<Lang, Pack> = {
  en: own("en", { name: "English", translit: {} }),
  ar: own("ar", { name: "العربية", dir: "rtl", nu: "arab", mushaf: "ar/", font: "cairo", poem: { tuhfah: "تحفة الأطفال", jazariyyah: "المقدمة الجزرية" } }),
};
const DIR = "site/learn/lang";
if (existsSync(DIR)) for (const f of readdirSync(DIR).filter((f) => /^[a-z]{2}\.json$/.test(f)).sort()) {
  const code = f.slice(0, 2), one = process.argv.find((a) => a.startsWith("--lang="))?.slice(7);
  // a language that is still being written must not stop the build: look at one with --lang=xx, at every one with --all
  if (!process.argv.includes("--all") && one !== code && !/"checked": *true/.test(readFileSync(`${DIR}/${f}`, "utf8"))) continue;
  const j = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8")), en = PACKS.en!;
  const same = (what: string, a: object, b: object) => { const x = Object.keys(a).filter((k) => !(k in b) && !["poems", "tuhfah", "jazariyyah", "poemFrom", "poemLesson", "poemSep", "poemAlso", "poemFor", "poemSend"].includes(k)) /* the poem pages are not in every language yet */, y = Object.keys(b).filter((k) => !(k in a)); if (x.length || y.length) throw new Error(`${f}: ${what}: missing ${x.join(", ") || "nothing"}; unknown ${y.join(", ") || "nothing"}`); };
  const { counts: _c, ...enUi } = en.ui; same("ui", enUi, j.ui); same("ui.dg", enUi.dg, j.ui.dg); same("ui.player", enUi.player, j.ui.player);
  for (const k of ["groups", "pages", "slugs", "rules"] as const) same(k, en[k], j[k]);
  for (const [k, v] of Object.entries(j.rules as Record<string, [string, string]>)) if (/\{n\}/.test(v[1]) !== /\{n\}/.test(en.rules[k]![1])) throw new Error(`${f}: rules.${k}: {n} differs from English`);
  const used = new Set<string>(); for (const [k, v] of Object.entries(j.slugs as Record<string, string>)) { if (k !== "home" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) throw new Error(`${f}: address ${k}: ${v}`); if (used.has(v)) throw new Error(`${f}: address ${v} used twice`); used.add(v); }
  const pr = new Intl.PluralRules(code);
  PACKS[code] = { translit: {}, reciters: {}, checked: false, ...j, code, counts: (n: string) => { const t = String(n), d = Number(t.split("–").pop()!.normalize("NFKC").replace(/\p{Nd}/gu, (c) => String([...c][0]!.codePointAt(0)! % 16 % 10))); const c = j.count[pr.select(d)] ?? j.count.other; return c.replace("{n}", t); } };
}
export const LANGS = Object.keys(PACKS);
export const digits = (l: Lang, n: number | string) => { const nu = PACKS[l]!.nu; return nu === "latn" ? String(n) : String(n).replace(/\d/g, (d) => new Intl.NumberFormat(`en-u-nu-${nu}`).format(+d)); };
export const href = (l: Lang, id: string) => { const s = PACKS[l]!.slugs[id]; if (s === undefined) throw new Error(`no page ${id}`); return l === "en" ? "/" + s : `/${l}/${s}`; };
