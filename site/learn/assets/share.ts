/** Pass a page on: the phone's own share sheet, or copy the link. Nothing is counted or sent. */
document.querySelectorAll<HTMLButtonElement>("[data-send]").forEach((b) => b.addEventListener("click", async () => {
  const url = location.origin + location.pathname, said = b.parentElement!.querySelector("[role=status]")!;
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: document.title, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); said.textContent = b.dataset.send!; } catch { said.textContent = url; }
}));
document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => print()));
export {};
