// Seletor de tema do cabeçalho padrão (resumo, semanal e diaristas). As outras páginas têm o mesmo seletor no próprio código.
// Avisa a página com o evento 'taff-tema' quando a cor muda.
(() => {
  const TEMAS = [["auto", "Automático (sistema)", null], ["claro", "Claro", ["#f3f5f8", "#ffffff", "#2563eb"]], ["areia", "Areia", ["#f4efe6", "#fffdf8", "#0f766e"]],
    ["escuro", "Escuro", ["#0b0c0f", "#15171c", "#4f8ff7"]], ["grafite", "Grafite", ["#1d2026", "#262a31", "#5aa9e6"]], ["noite", "Azul-noite", ["#0a1120", "#101a2e", "#5b9cff"]]];
  const $ = id => document.getElementById(id);
  const mq = matchMedia("(prefers-color-scheme: dark)");
  let pref = "auto";
  try { pref = localStorage.getItem("taff_tema") || "auto"; } catch (e) {}
  const real = p => p === "auto" ? (mq.matches ? "escuro" : "claro") : p;
  const sw = t => ((TEMAS.find(x => x[0] === real(t)) || TEMAS[1])[2]).map(c => `<i style="background:${c}"></i>`).join("");
  function desenha() {
    const at = TEMAS.find(x => x[0] === pref) || TEMAS[0];
    $("temaSw").innerHTML = sw(pref);
    $("temaNome").textContent = at[0] === "auto" ? "Automático" : at[1];
    $("temaPop").innerHTML = '<div class="tt">Tema de cores</div>' + TEMAS.map(([k, n]) =>
      `<button type="button" class="tema-op${k === pref ? " on" : ""}" data-t="${k}"><span class="sw">${sw(k)}</span>` +
      `<span class="nm">${n}${k === "auto" ? `<br><span class="meta">segue o sistema (agora: ${mq.matches ? "escuro" : "claro"})</span>` : ""}</span><span class="ok">✓</span></button>`).join("");
  }
  function aplica() {
    document.documentElement.dataset.theme = real(pref);
    desenha();
    dispatchEvent(new Event("taff-tema"));
  }
  $("bTema").addEventListener("click", e => { e.stopPropagation(); $("temaPop").hidden = !$("temaPop").hidden; });
  $("temaPop").addEventListener("click", e => {
    e.stopPropagation();
    const b = e.target.closest(".tema-op"); if (!b) return;
    pref = b.dataset.t;
    try { localStorage.setItem("taff_tema", pref); } catch (x) {}
    $("temaPop").hidden = true; aplica();
  });
  document.addEventListener("click", () => { $("temaPop").hidden = true; });
  mq.addEventListener("change", () => { if (pref === "auto") aplica(); });
  desenha();
})();
