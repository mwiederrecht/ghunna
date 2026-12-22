/** Find your count: tap a steady "ba ba ba"; one tap apart is one count at your speed. Nothing is stored. */
const root = document.querySelector<HTMLElement>("[data-count]");
if (root) {
  const tap = root.querySelector<HTMLButtonElement>("[data-tap]")!, out = root.querySelector<HTMLElement>("[data-out]")!, bars = [...root.querySelectorAll<HTMLElement>("[data-n]")];
  const T = root.dataset as Record<string, string>;
  let taps: number[] = [], one = 0, raf = 0;
  tap.addEventListener("click", () => {
    const t = performance.now();
    if (taps.length && t - taps[taps.length - 1]! > 2500) taps = [];
    taps.push(t); if (taps.length > 9) taps.shift();
    if (taps.length < 5) { out.textContent = T.more!.replace("{n}", new Intl.NumberFormat(`${document.documentElement.lang}-u-nu-${document.documentElement.dataset.nu}`).format(5 - taps.length)); return; }
    const d = taps.slice(1).map((x, i) => x - taps[i]!).sort((a, b) => a - b);
    one = d[Math.floor(d.length / 2)]!;
    const f = new Intl.NumberFormat(`${document.documentElement.lang}-u-nu-${document.documentElement.dataset.nu}`, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    out.textContent = T.done!.replace("{s}", f.format((2 * one) / 1000));
    bars.forEach((b) => (b.disabled = false));
  });
  bars.forEach((b) => b.addEventListener("click", () => {
    if (!one) return;
    cancelAnimationFrame(raf); bars.forEach((x) => x.style.removeProperty("--p"));
    const n = Number(b.dataset.n), t0 = performance.now();
    const step = () => { const p = Math.min(1, (performance.now() - t0) / (n * one)); b.style.setProperty("--p", String(p)); if (p < 1) raf = requestAnimationFrame(step); else setTimeout(() => b.style.removeProperty("--p"), 500); };
    step();
  }));
}
export {};
