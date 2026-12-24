/** Morphologically identified a-wa junctions in the supplied Basran
 * editions. The references identify lexical phrases, not printed vowels.
 * Each tuple is [surah, Basran ayah, zero-based word index]. They certify
 * the prefix only; the remaining sounds still require their own rules. */
const group = (lexeme: string, refs: readonly (readonly [number, number, number])[], lines: readonly number[]) =>
  refs.map(ref => ({ lexeme, ref, lines }));
export const INTERROGATIVE_PREFIX_IDENTITIES = [
  ...group("a-wa-la", [[2,76,0],[19,66,0]], [216,217]),
  ...group("a-wa-kullama", [[2,99,0]], [216,217]),
  ...group("a-wa-man", [[6,123,0],[43,17,0]], [216,217]),
  ...group("a-wa-amina", [[7,97,0]], [216,217,692]),
  ...group("a-wa-laysa", [[29,9,24],[36,80,0]], [216,217]),
  ...group("a-wa-abauna", [[56,51,0]], [216,217,789,790,791,792,793,996]),
  ...group("a-wa-lam", [
    [2,259,9],[7,99,0],[13,42,0],[14,46,17],[15,70,1],[16,48,0],[17,99,0],
    [20,132,6],[21,30,0],[26,6,0],[26,197,0],[28,48,12],[28,57,8],[28,78,6],
    [29,18,0],[29,51,0],[29,67,0],[30,7,0],[30,8,0],[30,36,0],[32,26,0],
    [32,27,0],[35,37,11],[35,44,0],[36,70,0],[36,76,0],[39,49,0],[40,50,1],
    [41,14,12],[41,52,11],[46,32,0],[67,19,0],
  ], [216,217]),
];
