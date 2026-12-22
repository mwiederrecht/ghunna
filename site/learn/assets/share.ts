/** Pass a page on: the phone's own share sheet, or copy the link. Nothing is counted or sent. */
document.querySelectorAll<HTMLButtonElement>("[data-send]").forEach((b) => b.addEventListener("click", async () => {
  const url = location.origin + location.pathname, said = b.parentElement!.querySelector("[role=status]")!;
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: document.title, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); said.textContent = b.dataset.send!; } catch { said.textContent = url; }
}));
// One line of a poem: the line, what it says, and the link to it.
document.querySelectorAll<HTMLButtonElement>("[data-line]").forEach((b) => b.addEventListener("click", async () => {
  const l = b.closest(".pl")!, url = `${location.origin}${location.pathname}#${l.id}`, said = b.parentElement!.querySelector("[role=status]")!;
  const text = [...l.querySelectorAll(".pt span"), ...l.querySelectorAll(".ptr")].map((e) => e.textContent!.trim()).join("\n");
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ text: `${text}\n${url}` }); } catch {} return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); said.textContent = document.querySelector<HTMLElement>("[data-send]")!.dataset.send!; } catch { said.textContent = url; }
}));
document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => print()));
// A chart can be printed on its own.
document.querySelectorAll<HTMLElement>(".sheet").forEach((sheet) => {
  const b = document.createElement("button"); b.className = "btn noprint"; b.textContent = document.querySelector<HTMLElement>("[data-sheet]")!.dataset.sheet!; b.type = "button";
  b.onclick = () => { document.body.classList.add("one"); sheet.classList.add("now"); print(); document.body.classList.remove("one"); sheet.classList.remove("now"); };
  sheet.append(b);
});
// A link to one line opens at that line, also after the fonts arrive and move the text. Not once the reader has moved.
const at = /^#[\w-]+$/.test(location.hash) ? document.querySelector(location.hash) : null;
if (at) {
  let moved = false; for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(e, () => { moved = true; }, { once: true, passive: true });
  const again = () => { if (!moved) at.scrollIntoView(); };
  void document.fonts.ready.then(again); addEventListener("load", () => setTimeout(again, 100));
}
export {};
