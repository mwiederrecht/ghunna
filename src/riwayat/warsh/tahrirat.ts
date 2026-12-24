import type { RiwayahParams } from "../../riwayah.js";
import type { Annotation } from "../../annotation.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { aridMadd } from "./arid.js";

export type Badal = 2 | 4 | 6;
export type Lin = 4 | 6;
export type Dhawat = "fath" | "taqlil";
export type Choices = { badal: Badal; lin: Lin; dhawat: Dhawat; sawat: "qasr" | "tawassut"; stricter: boolean };

/** Al-Qāḍī states these pairings in al-Budūr, al-Baqarah, on l-Ādam and min āyah. */
export const TAHRIRAT_SOURCE = "al-Shāṭibiyyah 171–182, 291–315; al-Wāfī c114–118, c180; al-Qāḍī, al-Budūr al-zāhirah, al-Baqarah";

/** Al-Qāḍī's pairwise practice in al-Budūr (al-Baqarah), not a restriction
 * explicitly stated in the Shāṭibiyyah or al-Wāfī.
 * Badal 2 pairs with fatḥ, 4 with taqlīl, and 6 with either; līn 6
 * pairs with badal 6, while līn 4 pairs with all three. He gives the same
 * four badal/yāʾ pairings in either order. This table does
 * not constrain the independently selectable exception arākahum. */
const badalDhawat = (badal: Badal, dhawat: Dhawat) =>
  (badal === 2 && dhawat === "fath") || (badal === 4 && dhawat === "taqlil") || badal === 6;
const badalLin = (badal: Badal, lin: Lin) => lin === 4 || badal === 6;

export function warshChoices(params: RiwayahParams | undefined): Choices {
  const badal = params?.maddBadal ?? 4;
  const lin = params?.maddLinMahmuz ?? 4;
  const dhawat = params?.dhawatAlYa ?? "taqlil";
  const sawat = params?.sawatLin ?? "qasr";
  const stricter = params?.stricterTahrirat ?? true;
  const arakahum = params?.arakahum;
  if (badal !== 2 && badal !== 4 && badal !== 6) throw new RangeError("maddBadal must be 2, 4 or 6");
  if (lin !== 4 && lin !== 6) throw new RangeError("maddLinMahmuz must be 4 or 6");
  if (dhawat !== "fath" && dhawat !== "taqlil") throw new RangeError("dhawatAlYa must be fath or taqlil");
  if (sawat !== "qasr" && sawat !== "tawassut") throw new RangeError("sawatLin must be qasr or tawassut");
  if (typeof stricter !== "boolean") throw new RangeError("stricterTahrirat must be a boolean");
  if (arakahum !== undefined && arakahum !== "fath" && arakahum !== "taqlil") throw new RangeError("arakahum must be fath or taqlil");
  if (stricter && !badalDhawat(badal, dhawat)) throw new RangeError("al-Qāḍī, al-Budūr: forbidden madd al-badal × dhawāt al-yāʾ combination");
  if (stricter && !badalLin(badal, lin)) throw new RangeError("al-Qāḍī, al-Budūr: forbidden madd al-badal × līn mahmūz combination");
  // Al-Wāfī c118 explicitly relates the two vowels within sawʾāt itself.
  if (sawat === "tawassut" && badal !== 4) throw new RangeError("al-Wāfī c118: sawʾāt tawassuṭ requires badal tawassuṭ (4)");
  return { badal, lin, dhawat, sawat, stricter };
}

/** Available alternatives with the other two selections held fixed. */
export function availableBadal(c: Choices): Badal[] {
  return ([2, 4, 6] as const).filter((n) => (!c.stricter || (badalDhawat(n, c.dhawat) && badalLin(n, c.lin))) && (c.sawat === "qasr" || n === 4));
}
export function availableLin(c: Choices): Lin[] {
  return ([4, 6] as const).filter((n) => !c.stricter || badalLin(c.badal, n));
}
export function availableDhawat(c: Choices): Dhawat[] {
  return (["fath", "taqlil"] as const).filter((n) => !c.stricter || badalDhawat(c.badal, n));
}

/** Apply the sourced, passage-dependent pairings after badal recognition.
 * Existing annotation objects are updated in place so that their alternatives
 * remain compatible with the rāʾ and stop choices already selected. Newly
 * returned ʿāriḍ annotations are consumed by the ordinary stop pass. */
export function applyQadiPassageChoices(
  verse: TokenizedVerse, opts: AnnotateOptions, prior: readonly Annotation[], ra: readonly Annotation[],
): Annotation[] {
  const choices = warshChoices(opts.riwayah);
  // The local alternatives must hold the global badal selection fixed.
  // Al-Wāfī c129 gives the five readings of jāʾa āli across all lengths.
  for (const a of prior) {
    if (a.rule !== "hamzatayn-kalimatayn" || !a.citation.lines.includes(206) || !a.wajh ||
        !a.wajh.options.some(x => x.startsWith("tashil-"))) continue;
    a.wajh = { ...a.wajh, options: a.wajh.options.filter(x => !x.startsWith("tashil-") || x === `tashil-${choices.badal}`) };
  }

  // Al-Qāḍī, al-Budūr, Yūnus on āl-āna: when connecting, a short
  // replacement of the first hamzah requires a short second alif. At a
  // stop on the word he allows all three ʿāriḍ lengths with each treatment.
  for (const first of prior) {
    if (first.rule !== "hamzatayn-kalima" || !first.citation.lines.includes(193) || !first.wajh) continue;
    const word = verse.words.find(w => w.start <= first.range[0] && first.range[0] < w.end);
    if (!word) continue;
    const second = prior.find(a => a.rule === "madd-badal" && a.citation.lines.includes(193) &&
      word.start <= a.range[0] && a.range[0] < word.end && a.wajh);
    const stopped = opts.stopAt === word.index || (opts.stopAt === undefined && opts.mode === "stop" && word.index === verse.words.length - 1);
    const constrained = choices.stricter && !stopped;
    const stop = opts.stopAt === undefined ? undefined : verse.words[opts.stopAt];
    const earlierBadal = prior.some(a => a.rule === "madd-badal" && a.range[0] < word.start &&
      a.counts === choices.badal && !(stop && a.range[0] < stop.end && stop.end <= word.start));
    if (stopped) {
      first.wajh = { ...first.wajh, options: ["ibdal-2", "ibdal-4", "ibdal-6", "tashil"] };
      if (earlierBadal && choices.badal === 6 && first.wajh.selected === "ibdal-4") {
        first.confidence = "flagged";
        first.derivation += "; Ghayth p. 292 states that only two stopped lengths remain with preceding six and first-alif four, without identifying them in this passage";
      }
      continue;
    }
    if (!second?.wajh || second.counts === undefined) continue;
    // Al-Ṣafāqusī, Ghayth al-nafʿ, Yūnus pp. 293–296: four counts on
    // the first alif pair with 2 or 4 on the second in connection; when
    // joined to the preceding āman-tum they require medium badal there.
    // Ibn al-Jazarī, al-Nashr I:357–358, also gives the isolated pairing.
    const fourAllowed = second.counts <= 4 && (!constrained || !earlierBadal || choices.badal === 4);
    if (first.wajh.selected === "ibdal-4" && !fourAllowed)
      throw new RangeError("al-Ṣafāqusī, Ghayth al-nafʿ; al-Nashr: this four-count āl-āna combination is not transmitted");
    first.derivation = "in interrogative āl-āna al-Budūr gives tashīl or ibdāl with two or six counts; al-Ṣafāqusī and al-Nashr additionally describe ibdāl-4 with 2 or 4 on the second vowel in isolation, on the obligatory-badal analysis";
    first.wajh = { ...first.wajh, options: ["ibdal-2", ...(fourAllowed ? ["ibdal-4"] : []), "ibdal-6", "tashil"] };
    if (constrained && first.wajh.selected === "ibdal-2" && second.counts > 2)
      throw new RangeError("al-Qāḍī, al-Budūr: connected āl-āna with short first replacement requires a short second alif");
    first.wajh = { ...first.wajh, options: first.wajh.options.filter(x => !(second.counts! > 2 && x === "ibdal-2")) };
    second.wajh = { ...second.wajh, options: [`qasr-only: 2 ḥarakāt`, `three-lengths: ${choices.badal} ḥarakāt`]
      .filter(x => !(x.startsWith("three-lengths:") &&
        (first.wajh!.selected === "ibdal-2" && choices.badal > 2 || first.wajh!.selected === "ibdal-4" && choices.badal > 4))) };
    if (constrained) {
      const source = "al-Qāḍī, al-Budūr al-zāhirah, Yūnus on āl-āna; al-Ṣafāqusī, Ghayth al-nafʿ, Yūnus pp. 293–296; al-Nashr I:357–358";
      first.tahrirat = source;
      second.tahrirat = source;
    }
    if (!stopped && earlierBadal && choices.badal === 2 && first.wajh.selected === "ibdal-6" && second.counts === 2) {
      first.confidence = "flagged";
      first.derivation += "; Ghayth p. 294 permits this preceding-short, first-long, second-short combination, while al-Ṣafāqusī's teacher forbids it";
    }
  }
  const passageIsJoined = (first: number, second: number) => {
    const stop = opts.stopAt === undefined ? undefined : verse.words[opts.stopAt];
    return !stop || !(first < stop.end && stop.end <= second);
  };
  const alanReadings = prior.filter(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193));
  const alanWords = alanReadings.length ? verse.words.filter(w => alanReadings.some(a =>
    w.start <= a.range[0] && a.range[0] < w.end)) : [];
  const badals = prior.filter(a => a.rule === "madd-badal" && a.counts === choices.badal &&
    (a.wajh?.selected === `${choices.badal} ḥarakāt` || a.wajh?.selected === `three-lengths: ${choices.badal} ḥarakāt`) &&
    // The badal package currently also emits a generic annotation on this
    // word. It is not a second, independent earlier badal.
    !(a.wajh?.selected === `${choices.badal} ḥarakāt` && alanWords.some(w => w.start <= a.range[0] && a.range[0] < w.end)));
  const raSource = "al-Qāḍī, al-Budūr al-zāhirah, al-Baqarah on dhikran; al-Ṣafāqusī, Ghayth al-nafʿ, al-Aḥzāb on dhikran";
  if (choices.stricter) for (const reading of ra) {
    if (!reading.citation.lines.includes(346) || !reading.wajh) continue;
    const earlier = badals.filter(a => a.range[0] < reading.range[0] && passageIsJoined(a.range[0], reading.range[0]));
    if (!earlier.length) continue;
    if (choices.badal === 4) {
      if (reading.wajh.selected === "tarqiq") throw new RangeError("al-Qāḍī, al-Budūr: medium badal cannot be joined with light rāʾ in the dhikran class");
      reading.wajh = { ...reading.wajh, options: ["tafkhim"] };
    }
    if (reading.wajh.selected === "tarqiq") for (const a of earlier) {
      if (a.wajh?.options.every(x => /^\d ḥarakāt$/.test(x)))
        a.wajh = { ...a.wajh, options: a.wajh.options.filter(x => x !== "4 ḥarakāt") };
      a.tahrirat = raSource;
    }
    reading.tahrirat = raSource;
  }

  // The ordinary stop pass runs immediately after the rāʾ pass. Preview its
  // annotations so that the restriction is enforced before the caller sees
  // them and their option lists can be adjusted without editing that pass.
  const existing = prior.filter(a => a.rule === "madd-arid-lissukun" && a.waqfDependent);
  const preview = opts.stopAt !== undefined || opts.mode === "stop" || opts.mode === "both" ?
    aridMadd(verse, opts, [...prior, ...ra]) : [];
  const sourced = [...existing, ...preview];
  const emitted: Annotation[] = [];
  for (const a of sourced) {
    // Al-Qāḍī explicitly gives all three stopped lengths for āl-āna,
    // even with a preceding badal (Yūnus, his fourth case).
    const word = verse.words.find(w => w.start <= a.range[0] && a.range[0] < w.end);
    if (word && alanWords.includes(word)) continue;
    // A short-selected āl-āna may offer the global badal length as an
    // alternative. That alternative must also fit the later stop length.
    if (choices.stricter && a.counts !== undefined && a.counts < choices.badal) {
      for (const b of prior) {
        if (b.rule !== "madd-badal" || !b.citation.lines.includes(193) || b.counts !== 2 ||
            !b.wajh || b.range[0] >= a.range[0] || !passageIsJoined(b.range[0], a.range[0])) continue;
        b.wajh = { ...b.wajh, options: b.wajh.options.filter(x => !x.startsWith("three-lengths:")) };
        b.tahrirat = "al-Qāḍī, al-Budūr al-zāhirah, Yūnus on āl-āna; al-Raʿd on maʾāb";
      }
    }
    const earlier = badals.filter(b => b.range[0] < a.range[0] && passageIsJoined(b.range[0], a.range[0]));
    if (!earlier.length || a.counts === undefined || !a.wajh) continue;
    const conflict = a.counts < choices.badal;
    const disputed = opts.verseRef?.surah === 2 && opts.verseRef.ayah === 30;
    if (!choices.stricter && !(disputed && conflict)) continue;
    const source = disputed ? "al-Qāḍī, al-Budūr al-zāhirah, al-Baqarah on ṣādiqīn; al-Ṣafāqusī, Ghayth al-nafʿ, al-Baqarah on ṣādiqīn (different combinations)" :
      "al-Qāḍī, al-Budūr al-zāhirah, al-Raʿd on maʾāb; al-Ṣafāqusī, Ghayth al-nafʿ, al-Baqarah on mustahziʾūn";
    if (choices.stricter && conflict) {
      const aridOptions = [2, 4, 6].filter(n => n >= choices.badal).join(" or ");
      const badalOptions = [2, 4, 6].filter(n => n <= a.counts!).map(n => n === 2 ?
        "maddBadal 2 with dhawatAlYa fath, maddLinMahmuz 4 and sawatLin qasr" : n === 4 ?
          "maddBadal 4 with dhawatAlYa taqlil and maddLinMahmuz 4" :
          "maddBadal 6 with sawatLin qasr").join("; or ");
      throw new RangeError(`al-Qāḍī, al-Budūr: stopped ʿāriḍ cannot be shorter than the earlier badal (maddArid ${a.counts}, maddBadal ${choices.badal}); use maddArid ${aridOptions}, or ${badalOptions}; stricterTahrirat: false lifts this pairing${disputed ? "; al-Ṣafāqusī permits this at 2:30" : ""}`);
    }
    if (choices.stricter) {
      a.wajh = { ...a.wajh, options: a.wajh.options.filter(x => Number.parseInt(x, 10) >= choices.badal) };
      for (const b of earlier) if (b.wajh?.options.every(x => /^\d ḥarakāt$/.test(x))) {
        const options = b.wajh.options.filter(x => Number.parseInt(x, 10) <= a.counts!);
        if (options.length !== b.wajh.options.length) {
          b.wajh = { ...b.wajh, options };
          b.tahrirat = source;
        }
      }
    } else {
      a.confidence = "flagged";
      a.derivation += "; al-Qāḍī excludes this pairing, while al-Ṣafāqusī permits it in this verse";
    }
    a.tahrirat = source;
    if (preview.includes(a)) emitted.push(a);
  }
  return emitted;
}
