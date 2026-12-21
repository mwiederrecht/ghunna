# Warsh work status — incomplete

This work adds a standalone caller-supplied KFGQPC record loader, a pinned
development-data fetcher and a reproducible Warsh v10 codepoint inventory. It
does **not** implement or expose Warsh annotations. The loader is not wired to
`annotateVerse`; merely loading text does not establish annotation support.

## Requirements 1–7

1. **Ḥafṣ preservation:** no existing engine, tokenizer, rule, riwāyah or verse
   implementation was changed. `nice -n 15 npm test`: 120 tests passed,
   including all 117 existing tests and the full-corpus Ḥafṣ hint-removal test.
   The requested per-verse × mode golden comparison was not run.
2. **Architecture:** the independent loader is under `src/riwayat/common/`;
   there is no KFGQPC tokenizer profile or Warsh rule architecture yet.
3. **Input and API:** `loadRiwayahCorpus` accepts parsed records or a JSON
   string and validates suffixes and duplicate references; its test loads all
   6,214 Warsh records. `WARSH_AZRAQ`, annotation options, verse integration,
   and the corpus-wide mode checks are not implemented.
4. **Derivation and marks:** `python3 tools/riwayat/inventory.py` inventories
   all 6,214 records and 66 distinct content codepoints. Not all mark meanings
   are established. No Warsh derivation or mark comparison has been run; see
   `RESIDUE-WARSH.md`.
5. **Citations:** no Warsh rules have been implemented or cited. The requested
   source extracts remain to be prepared and checked.
6. **Awjuh:** choice parameters, annotation fields, defaults and taḥrīrāt have
   not been implemented or verified.
7. **Tests and census:** loader tests include the full locally supplied corpus
   and suffix edge cases. The teacher-facing rule tests, Warsh mode sweep,
   mark comparison and rule census do not exist yet.

## Other verification

- `npm run riwayat:fetch` verified the hashes of all eight pre-existing local
  files; the network download and GitHub path discovery were not exercised.
- `nice -n 15 npm run typecheck` reported the seven known errors in
  `tools/build-site.mts` and no other errors.
- `nice -n 15 npm run build` failed when `tsx` could not open its IPC socket
  (`EPERM`). `nice -n 15 node --import tsx tools/gen-corpus-module.ts` followed
  by `nice -n 15 npm run build --ignore-scripts` succeeded. This sandbox printed
  `nice: setpriority: Operation not permitted` on each attempted nice command.
- `npm pack --dry-run --ignore-scripts --cache /private/tmp/ghunna-npm-cache
  --json` listed 12 package files and no KFGQPC files. The loader imports no
  KFGQPC data; the local data remains ignored by Git. The standard npm cache
  was inaccessible, so the dry run used a temporary cache.

## Still open:

- Warsh annotations, tokenizer, all specific rules, exceptions and stopping modes.
- Scholar-verified parameter defaults, alternative awjuh and taḥrīrāt.
- Numbered classical citations, source excerpts and English/Arabic rule documentation.
- Full mark interpretation, mark comparison and evidence-backed mismatch verdicts.
- Teacher-facing tests and corpus-wide mode/rule census.
- Full Ḥafṣ golden hash comparison and normal `npm run build` in an unrestricted environment.
- Real network verification of upstream repository discovery and downloads.
