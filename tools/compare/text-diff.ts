/** Codepoint-level LCS diff, shared by the drift report and the index mapper. */

export type DiffOp = ["=" | "-" | "+", string];

/**
 * LCS diff over codepoint arrays. Verses are short (< ~1600 cps), so O(n·m)
 * DP is fine; only 309/6236 verses differ at all.
 */
export function diffOps(a: string[], b: string[]): DiffOp[] {
  const n = a.length, m = b.length;
  const dp: Uint16Array[] = [];
  for (let i = 0; i <= n; i++) dp.push(new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  const ops: DiffOp[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push(["=", a[i]!]); i++; j++; }
    else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) { ops.push(["-", a[i]!]); i++; }
    else { ops.push(["+", b[j]!]); j++; }
  }
  while (i < n) { ops.push(["-", a[i]!]); i++; }
  while (j < m) { ops.push(["+", b[j]!]); j++; }
  return ops;
}

export function toCodepoints(s: string): string[] {
  return [...s];
}
