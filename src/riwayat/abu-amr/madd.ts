import type { Transmitter } from "./great-idgham.js";

/** The Shāṭibiyyah measures as explained by al-Wāfī on 168–170. These
 * pairs describe one consistent reading, not independent per-word choices. */
export function ordinaryMaddPairs(transmitter: Transmitter): readonly {
  munfasil: 2 | 4; muttasil: 4;
}[] {
  return transmitter === "susi" ? [{ munfasil: 2, muttasil: 4 }] : [
    { munfasil: 2, muttasil: 4 }, { munfasil: 4, muttasil: 4 },
  ];
}

/** Al-Wāfī on 208: when a madd originally caused by hamza meets an
 * independently selected munfaṣil, keep the permitted length pairs.
 * The source prefers shortening when the hamza is dropped, but prefers
 * extension when it is softened and its trace remains. The caller must
 * first establish that this particular changed-hamza rule applies. */
export function changedHamzaMaddPairs(input: {
  transmitter: Transmitter; treatment: "dropped" | "tashil";
}): readonly { otherMunfasil: 2 | 4; changedHamzaMadd: 2 | 4 }[] {
  const onTwo = input.treatment === "dropped" ? [2, 4] as const : [4, 2] as const;
  const result: { otherMunfasil: 2 | 4; changedHamzaMadd: 2 | 4 }[] = onTwo.map(length => ({ otherMunfasil: 2, changedHamzaMadd: length }));
  if (input.transmitter === "duri") result.push({ otherMunfasil: 4, changedHamzaMadd: 4 });
  return result;
}

/** The ha of ha-antum (559 to 562; Al Imran 66 and 119, al-Nisa 109, Muhammad
 * 38 in the Kufan count) stands before a softened hamza. It may be short
 * whatever the munfasil is, but it is not longer than the munfasil: Ghayth
 * al-Naf I 142 to 143 gives al-Duri the three pairs and al-Susi the first. */
export function haAntumMaddPairs(transmitter: Transmitter): readonly { munfasil: 2 | 4; ha: 2 | 4 }[] {
  return transmitter === "susi" ? [{ munfasil: 2, ha: 2 }]
    : [{ munfasil: 2, ha: 2 }, { munfasil: 4, ha: 2 }, { munfasil: 4, ha: 4 }];
}
