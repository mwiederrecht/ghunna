/** Part 3 of 3: the core's reading of every Qālūn word against the independent
 * derivation, joined, stopped on, started from, and with its labels. */
import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { KNOWN_DIFFERENCES } from "./qalun-word-proof-known.js";
import { HAFS_FILE, QALUN_FILE } from "./qalun-word-proof-text.js";

it.skipIf(!existsSync(HAFS_FILE) || !existsSync(QALUN_FILE))("the core reads each word as the sources give it, but for the known classes", async () => {
  const { joined, started, stopped } = await import("./qalun-word-proof-core.js");
  const known = new Set(Object.values(KNOWN_DIFFERENCES).flat());
  for (const run of [joined, stopped, started]) {
    const { words, differences } = run(2, 3);
    expect(words).toBeGreaterThan(600);
    expect(differences.filter((d) => !known.has(d.place))).toEqual([]);
  }
}, 120_000);
