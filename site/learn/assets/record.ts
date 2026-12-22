/** Record yourself and compare. The recording is kept in this page's memory only and is never uploaded. */
document.querySelectorAll<HTMLElement>("[data-record]").forEach((box) => {
  const go = box.querySelector<HTMLButtonElement>("[data-go]")!, mine = box.querySelector<HTMLButtonElement>("[data-mine]")!, msg = box.querySelector<HTMLElement>("[role=status]")!;
  if (!navigator.mediaDevices?.getUserMedia || !("MediaRecorder" in window)) { box.hidden = true; return; }
  let rec: MediaRecorder | null = null, url = "", timer = 0; const a = new Audio();
  const label = go.textContent!;
  go.addEventListener("click", async () => {
    if (rec) { rec.stop(); return; }
    (window as any).__ghunna?.audio.pause(); a.pause(); msg.textContent = "";
    let s: MediaStream;
    try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { msg.textContent = box.dataset.no!; return; }
    const parts: Blob[] = []; rec = new MediaRecorder(s);
    rec.ondataavailable = (e) => parts.push(e.data);
    rec.onstop = () => { clearTimeout(timer); s.getTracks().forEach((t) => t.stop()); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(parts, { type: rec!.mimeType })); rec = null; go.textContent = label; go.classList.remove("on"); mine.disabled = false; a.src = url; a.play().catch(() => {}); };
    rec.start(); go.textContent = box.dataset.stop!; go.classList.add("on"); timer = window.setTimeout(() => rec?.stop(), 15000);
  });
  mine.addEventListener("click", () => { a.currentTime = 0; a.play().catch(() => {}); });
});
export {};
