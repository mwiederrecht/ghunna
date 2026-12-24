import "../src/riwayat/registry.js";
import { beforeEach } from "vitest";

/** Whole-text tests are synchronous and long. Several in a row would keep the
 * worker from answering the runner for its limit of a minute. */
beforeEach(() => new Promise<void>((resolve) => { setTimeout(resolve, 5); }));
