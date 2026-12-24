import { surahJoinPass } from "../common/surah-join.js";

/** Al-Wāfī on Shāṭibiyyah 100 and 105: Qālūn separates ordinary sūrahs with
 * basmalah, which is unavailable before Barāʾah. */
export const qalunSurahJoin = surahJoinPass({
  regular: ["basmalah"], beforeBaraa: ["waqf", "sakt", "wasl"], poemLines: [100, 105],
});
