// Friendly screen for unexpected errors, so a child never sees a blank page.

let shown = false;

export function showError(err, goHome) {
  console.error(err);
  if (shown) return;
  shown = true;
  const d = document.createElement("div");
  d.className = "modal";
  d.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="eh" style="--c:#ff5a36">
    <span class="medal2">🙈</span>
    <h2 id="eh" style="margin:6px 0 10px!important">Oops! Something went wrong</h2>
    <p>Don't worry, your points and your streak are safe.</p>
    <p class="row" style="justify-content:center"><button class="btn tom big" id="errHome">Back to start</button><button class="btn ghost" id="errReload">Reload</button></p></div>`;
  document.body.appendChild(d);
  const close = () => {
    d.remove();
    shown = false;
  };
  d.querySelector("#errHome").onclick = () => {
    close();
    try {
      goHome();
    } catch {
      location.reload();
    }
  };
  d.querySelector("#errReload").onclick = () => location.reload();
  d.querySelector("#errHome").focus();
}
