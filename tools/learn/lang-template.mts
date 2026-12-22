/** Prints the English texts in the shape of a language file: npx tsx tools/learn/lang-template.mts > site/learn/lang/xx.json */
import { PACKS } from "./langs.mts";
const { code: _1, counts: _2, checked: _3, ui, ...p } = PACKS.en!; const { counts: _4, ...rest } = ui;
console.log(JSON.stringify({ ...p, name: "the language's own name for itself", checked: false, count: { one: "{n} count", other: "{n} counts" }, ui: rest }, null, 1));
