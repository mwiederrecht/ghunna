exec(open('.shared.py').read().split("patch(c+'root-ha'")[0])
patch(c+'reading-rules','''  for (const [current, start, external] of [[reading, index + 1, false], ...(reading.following ? [[reading.following, 0, true] as const] : [])] as readonly (readonly [Reading, number, boolean])[]) {
   for (let i = start;''','''  for (let part = 0; part < 2; part++) {
   const external = part === 1;
   const current = external ? reading.following : reading;
   if (!current) break;
   for (let i = external ? 0 : index + 1;''')
patch(c+'reading-rules','export function emitRule(', 'const codepoints = new WeakMap<Reading, string[]>();\nexport function emitRule(')
patch(c+'reading-rules','  const meta = RULE_META[rule], letters = [...reading.text].slice', '''  let chars = codepoints.get(reading);
  if (!chars) { chars = [...reading.text]; codepoints.set(reading, chars); }
  const meta = RULE_META[rule], letters = chars.slice''')
patch(c+'modes','run: (boundaries: Boundaries) => Annotation[],','run: (boundaries: Boundaries, mode: "continue" | "stop") => Annotation[],')
patch(c+'modes','=> run(boundariesFor(verse, opts, mode));','=> run(boundariesFor(verse, opts, mode), mode);')
patch(c+'core','export interface SharedAnnotateOptions extends AnnotateOptions {','''/** The verse API owns this small cache alongside its private tokens.
 * Reuse concrete sound streams across repeat calls and mode "both".
 * Each pass emits fresh annotations. No caller-owned result is cached. */
export interface VerseReadings {
  key?: string;
  profile?: SharedProfile;
  continue?: Reading;
  stop?: Reading;
}
export interface SharedAnnotateOptions extends AnnotateOptions {
  readonly readings?: VerseReadings;''')
patch(c+'core','  return runModes(verse, opts, (boundaries) => {','''  const cache = opts.readings;
  if (cache) {
    const key = JSON.stringify([opts.verseRef, opts.nextSurah, opts.followingText, opts.precedingText, opts.precedingRef,
      opts.followingRef, opts.saktAfterWord, opts.stopAt, opts.startFresh, params]);
    if (cache.key !== key || cache.profile !== profile) {
      delete cache.continue;
      delete cache.stop;
      cache.key = key;
      cache.profile = profile;
    }
  }
  const annotate = (reading: Reading) => applyRulePasses(reading, params, profile.passes)
    .sort((a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1]);
  return runModes(verse, opts, (boundaries, mode) => {
    const cached = cache?.[mode];
    if (cached) return annotate(cached);''')
patch(c+'core','    return applyRulePasses(reading, params, profile.passes).sort((a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1]);','''    if (cache) cache[mode] = reading;
    return annotate(reading);''')
patch('verse','import type { SharedAnnotateOptions }', 'import type { SharedAnnotateOptions, VerseReadings }')
patch('verse','tokens: TokenizedVerse','readings?: VerseReadings; tokens: TokenizedVerse')
patch('verse','    ...(previousLast ?', '''    ...(shared && prepared && !opts.basmalah && !opts.alignedSourceGroups && !opts.alignedFollowingGroups && !opts.alignedPrecedingGroups
      ? {readings: prepared.readings ??= {}} : {}),
    ...(previousLast ?''')
