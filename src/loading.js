// One place for loading feedback: a top bar for slow requests, and a spinner on the button that started one.
let pending = 0, timer = null, bar = null, clicked = null, clickedAt = 0;
document.addEventListener("click", (e) => { clicked = e.target.closest?.("button") || null; clickedAt = Date.now(); }, true);
export function startLoading() {
  const btn = clicked && Date.now() - clickedAt < 400 ? clicked : null;
  if (btn) { btn.dataset.busy = String(Number(btn.dataset.busy || 0) + 1); btn.classList.add("is-busy"); }
  if (++pending === 1) timer = setTimeout(() => { bar = document.createElement("div"); bar.className = "net-bar top-loadbar"; document.body.appendChild(bar); }, 250);
  return () => {
    if (btn) { btn.dataset.busy = String(Number(btn.dataset.busy) - 1); if (btn.dataset.busy === "0") btn.classList.remove("is-busy"); }
    if (--pending === 0) { clearTimeout(timer); bar?.remove(); bar = null; }
  };
}
