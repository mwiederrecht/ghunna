/** Prints every English sentence of the developer pages' frame, for site/pages/lang/<code>.json */
import { buildDevelopers, USED } from "../build-site.mts";
import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
buildDevelopers(mkdtempSync(join(tmpdir(), "ghunna-dev-")), true);
console.log(JSON.stringify({ name: "the language's own name for itself", dir: "ltr", locale: "xx_XX", checked: false, text: Object.fromEntries([...USED].map((x) => [x, ""])) }, null, 1));
