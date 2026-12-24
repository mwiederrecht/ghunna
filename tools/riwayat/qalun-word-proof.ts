/** Prints, by class, where the core's reading of Qālūn differs from the
 * independent derivation in test/qalun-word-proof-*.ts: words joined, stopped
 * on and started from, and the labels of lengths, links and hamzahs.
 * node --import tsx tools/riwayat/qalun-word-proof.ts [PART/PARTS] */
import { joined, started, stopped } from "../../test/qalun-word-proof-core.js";

// PART/PARTS runs one part, so that parts can run side by side.
const [part, parts] = (process.argv[2] ?? "0/1").split("/").map(Number) as [number, number];
for (const [name, run] of Object.entries({ joined, stopped, started })) {
  const { words, differences } = run(part, parts), classes = new Map<string, string[]>();
  for (const d of differences) classes.set(d.kind, [...(classes.get(d.kind) ?? []), d.place]);
  console.log(`${name}: ${words} words, ${differences.length} differences`);
  for (const [kind, places] of classes) console.log(`  ${places.length} ${kind}  ${places.slice(0, 6).join(" ")}`);
}
