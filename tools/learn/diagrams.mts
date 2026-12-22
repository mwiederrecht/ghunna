/**
 * Plain cross-sections of mouth and nose, facing left, drawn from parts so each
 * sound changes only what really moves: tongue, lips, soft palate, airflow.
 * What each state shows is described in words beside it (never picture only).
 */
type Tongue = "ridge" | "flat" | "back" | "middle";
type Lips = "open" | "closed" | "round" | "near";
export interface State { tongue: Tongue; lips: Lips; velum: "down" | "up"; nose: boolean; mouth: boolean }

export const STATES: Record<string, State> = {
  noon: { tongue: "ridge", lips: "open", velum: "down", nose: true, mouth: false },
  meem: { tongue: "flat", lips: "closed", velum: "down", nose: true, mouth: false },
  ikhfa: { tongue: "flat", lips: "open", velum: "down", nose: true, mouth: true },
  ikhfaBack: { tongue: "back", lips: "open", velum: "down", nose: true, mouth: true },
  vowel: { tongue: "flat", lips: "open", velum: "up", nose: false, mouth: true },
};

const TONGUE: Record<Tongue, string> = {
  // root at the lower right, tip toward the teeth on the left
  ridge: "M214 262 C214 214 206 184 180 176 C152 168 134 176 120 164 C112 156 108 148 104 147 C99 147 98 154 101 162 C107 180 120 196 128 210 C140 232 150 252 156 262 Z",
  flat: "M214 262 C214 214 206 188 180 182 C152 176 128 184 112 184 C103 184 98 188 101 194 C107 204 120 210 128 218 C140 234 150 252 156 262 Z",
  back: "M214 262 C216 214 214 172 194 160 C176 152 160 172 140 180 C126 186 108 184 102 190 C100 196 112 204 124 214 C138 232 150 252 156 262 Z",
  middle: "M214 262 C214 214 208 180 184 164 C162 152 144 152 132 160 C120 170 108 182 102 190 C100 196 112 204 124 214 C138 232 150 252 156 262 Z",
};
const LIPS: Record<Lips, [string, string]> = {
  open: ["M74 150 C60 148 54 156 60 162 C66 166 76 164 84 160 Z", "M76 196 C62 192 54 184 60 179 C67 176 78 182 86 188 Z"],
  near: ["M74 150 C58 150 52 160 58 168 C64 172 76 168 84 162 Z", "M76 192 C60 190 52 180 58 173 C66 171 78 176 86 184 Z"],
  closed: ["M74 148 C54 148 48 160 54 172 C64 173 76 172 84 160 Z", "M76 194 C56 192 48 184 54 172 C64 171 78 172 88 186 Z"],
  round: ["M74 150 C54 148 44 158 50 164 C58 168 74 164 84 160 Z", "M76 196 C56 194 44 184 50 178 C60 176 78 182 86 188 Z"],
};

export function diagram(name: string, label: string, t: { nose: string; mouth: string; tongue: string; palate: string; lips: string }, rtl = false): string {
  const s = STATES[name];
  if (!s) throw new Error(`no diagram ${name}`);
  const velum = s.velum === "down"
    ? "M170 138 C188 138 200 146 206 160 C210 170 208 180 203 182 C197 182 197 172 192 164 C186 154 178 150 170 150 Z"
    : "M170 138 C188 134 210 124 238 118 L238 136 C216 142 196 150 170 150 Z";
  const [up, low] = LIPS[s.lips];
  const font = rtl ? 14 : 12.5;
  return `<svg class="dg" viewBox="0 0 320 290" role="img" aria-label="${label}">
<path class="dg-head" d="M96 18 C60 34 62 62 58 80 C54 96 36 108 32 120 C30 128 40 132 52 132 C56 138 56 144 60 150 L60 196 C62 204 60 212 66 222 C74 236 96 238 112 246 C126 254 130 270 132 290 L262 290 C260 250 286 214 290 160 C296 90 262 24 190 12 C152 6 118 8 96 18 Z"/>
<path class="dg-air" d="M54 129 C64 108 78 92 104 86 C146 76 196 80 220 96 C236 110 236 140 236 170 L236 290 L156 290 C156 262 150 246 132 222 C116 206 98 202 84 194 L60 184 L60 164 C76 162 84 158 90 152 C104 140 132 136 170 138 L170 128 C132 124 96 126 76 131 C70 134 58 134 54 129 Z"/>
<path class="dg-head" d="M76 131 C96 125 132 122 172 127 L172 150 C140 146 116 148 104 154 C98 158 92 160 84 162 L74 150 C70 144 70 136 76 131 Z"/>
<path class="dg-tooth" d="M85 153 L97 149 L94 170 L88 170 Z M88 180 L94 180 L100 208 L87 204 Z"/>
<path class="dg-head" d="${up}"/><path class="dg-head" d="${low}"/>
<path class="dg-head" d="M120 208 L156 258 L213 258 C215 270 216 280 216 290 L140 290 Z"/>
<path class="dg-tongue" d="${TONGUE[s.tongue]}"/>
<path class="dg-velum" d="${velum}"/>
${s.nose ? `<path class="dg-flow" d="M226 282 C226 220 228 150 208 118 C184 98 120 100 92 108 C74 114 60 122 44 146"/><path class="dg-arrow" d="M38 158 L39 142 L51 148 Z"/>` : ""}
${s.mouth ? `<path class="dg-flow${s.nose ? " faint" : ""}" d="M226 282 C228 210 212 176 182 168 C150 160 118 172 ${s.lips === "open" ? "30 172" : "92 170"}"/>${s.lips === "open" ? `<path class="dg-arrow${s.nose ? " faint" : ""}" d="M20 172 L34 165 L34 179 Z"/>` : ""}` : ""}
<g class="dg-t" font-size="${font}"><text x="150" y="70" text-anchor="middle">${t.nose}</text><text x="172" y="232" text-anchor="middle">${t.tongue}</text>
<path class="dg-lead" d="M206 152 L268 116"/><text x="272" y="108" text-anchor="middle">${t.palate}</text>
<path class="dg-lead" d="M56 172 L30 214"/><text x="30" y="230" text-anchor="middle">${t.lips}</text></g>
</svg>`;
}

/** Bars whose length is the length of the sound, one block per count. */
export function lengths(rows: Array<{ n: number | [number, number]; fam: string; label: string; note?: string }>, unit: (n: string) => string, digits: (n: number | string) => string): string {
  return `<div class="lens">${rows.map((r) => {
    const [lo, hi] = Array.isArray(r.n) ? r.n : [r.n, r.n];
    return `<div class="len"><span class="len-l">${r.label}</span><span class="len-b" aria-hidden="true">${Array.from({ length: hi }, (_, i) => `<i class="b-${r.fam}${i >= lo ? " opt" : ""}"></i>`).join("")}</span><span class="len-n">${unit(digits(lo === hi ? lo : `${lo}–${hi}`))}${r.note ? `<small>${r.note}</small>` : ""}</span></div>`;
  }).join("")}</div>`;
}
