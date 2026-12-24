#!/bin/zsh
tests=(test/qalun-*.test.ts test/riwayat-*.test.ts test/{engine,letters,input-policy,tokenizer,spec-sync,verse,waqf}.test.ts)
node_modules/.bin/vitest run ${tests[@]} --maxWorkers=1 --no-isolate > .alltest 2>&1
