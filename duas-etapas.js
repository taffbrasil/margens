// Login em duas etapas do portal (código de 6 números do aplicativo autenticador).
// Toda página chama DuasEtapas.garantir(sb) logo depois de achar a sessão e só continua quando ela terminar.
// Aqui é só a tela: quem barra de verdade é o banco (função sessao_ok).
(() => {
const CSS = `
:host{position:fixed;inset:0;z-index:2147483000;display:block}
*{box-sizing:border-box}
.f{position:absolute;inset:0;overflow:auto;display:grid;place-items:center;padding:24px 16px;color:#eaf3fb;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background:radial-gradient(1100px 650px at 15% -10%,#14406b 0%,transparent 60%),linear-gradient(160deg,#081624,#0b2238)}
.c{width:min(430px,100%);background:#0e2338;border:1px solid #2b4a68;border-radius:18px;padding:26px 24px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
.c.l{width:min(720px,100%)}
h1{margin:0 0 6px;font-size:21px;line-height:1.25}h1:focus{outline:0}
p{margin:0 0 14px;color:#b4cadd;font-size:14.5px}b{color:#fff}
ol{margin:0 0 14px;padding-left:20px;color:#b4cadd;font-size:14.5px}li{margin:6px 0}
label{display:block;font-size:13px;color:#b4cadd;margin:14px 0 6px}
input{width:100%;padding:12px 13px;border-radius:10px;border:1px solid #42617f;background:#081624;color:#fff;font:inherit;font-size:16px}
input.cod{font-size:26px;letter-spacing:.35em;text-align:center;font-variant-numeric:tabular-nums;padding-left:calc(13px + .35em)}
input:focus,select:focus{outline:2px solid #5aa9e6;outline-offset:1px}
select{width:100%;padding:11px;border-radius:10px;border:1px solid #42617f;background:#081624;color:#fff;font:inherit;font-size:16px}
button,a.bt{display:block;width:100%;margin-top:16px;padding:12px;border:0;border-radius:10px;background:#2670ab;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer;text-align:center;text-decoration:none}
button:hover:not(:disabled),a.bt:hover{background:#2f80c1}button:disabled{opacity:.6;cursor:wait}
button:focus-visible,a:focus-visible{outline:2px solid #fff;outline-offset:2px}
.s{background:none;border:1px solid #42617f;margin-top:10px;font-weight:500}.s:hover:not(:disabled){background:#17324c}
.k{width:auto;margin:8px auto 0;background:none;color:#b4cadd;font-weight:400;font-size:13.5px;text-decoration:underline;padding:6px}.k:hover:not(:disabled){background:none;color:#fff}
.qr{display:block;width:min(280px,100%);height:auto;aspect-ratio:1;margin:4px auto 12px;background:#fff;border-radius:12px;padding:2px}
code{display:block;word-break:break-all;background:#081624;border:1px solid #2b4a68;border-radius:8px;padding:9px 11px;font-size:13.5px;color:#fff;user-select:all}
details{margin:0 0 4px;font-size:14px;color:#b4cadd}summary{cursor:pointer;padding:4px 0;color:#cfe6fb}
.av{background:#173350;border:1px solid #2f567c;border-radius:10px;padding:10px 12px;margin:0 0 14px;font-size:14px;color:#d8e8f6}
.m{min-height:1.4em;margin:12px 0 0;font-size:14px;color:#b4cadd}.m.e{color:#ff9d9d}.m.o{color:#5fe0ae}
ul{list-style:none;margin:0;padding:0}
.p{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;padding:11px 0;border-top:1px solid #24405b}
.p small{display:block;color:#9fb8cd;font-size:13px;overflow-wrap:anywhere}.p button{width:auto;margin:0;padding:8px 12px;font-size:13.5px}
.ok,.p small.ok{color:#5fe0ae}.pe,.p small.pe{color:#ffd27a}.bl,.p small.bl{color:#ff9d9d}
[hidden]{display:none!important}
@media (max-width:480px){.c{padding:22px 18px}.p{grid-template-columns:1fr}.p button{width:100%}}`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const NUNCA = new Promise(() => {});
let host, raiz;

function tela(html, larga) {
  if (!host) { host = document.createElement("div"); host.id = "duasEtapas"; raiz = host.attachShadow({mode: "open"}); }
  if (!host.isConnected) (document.body || document.documentElement).append(host);
  raiz.innerHTML = `<style>${CSS}</style><div class="f"><main class="c${larga ? " l" : ""}">${html}<p class="m" role="status"></p></main></div>`;
  const h = raiz.querySelector("h1"); h.tabIndex = -1;
  const campo = raiz.querySelector("input"); (campo || h).focus();
  return s => raiz.querySelector(s);
}
const fecha = () => { if (host) host.remove(); };
const recado = (t, c) => { const m = raiz.querySelector(".m"); m.textContent = t; m.className = "m" + (c ? " " + c : ""); };
const quando = d => new Date(d).toLocaleString("pt-BR", {day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"});
function traduz(e) {
  const c = e && (e.code || ""), t = String(e && e.message || e);
  if (c === "mfa_verification_failed" || /invalid totp/i.test(t)) return "Código incorreto ou vencido. Digite o que aparece agora no aplicativo.";
  if (c === "mfa_challenge_expired") return "O código venceu. Digite o que aparece agora no aplicativo.";
  if (c === "over_request_rate_limit" || e && e.status === 429) return "Muitas tentativas seguidas. Espere um minuto e tente de novo.";
  if (c === "weak_password") return e.reasons && e.reasons.includes("pwned") ? "Essa senha já apareceu em vazamentos na internet. Escolha outra." : "Senha fraca. Use pelo menos 8 caracteres, misturando letras, números e símbolos.";
  if (c === "same_password") return "A nova senha precisa ser diferente da atual.";
  if (c === "insufficient_aal") return "Confirme o código do aplicativo antes de trocar a senha.";
  if (/fetch|network/i.test(t)) return "Sem conexão. Confira a internet e tente de novo.";
  return "Não deu certo: " + t;
}
async function sair(sb) { await sb.auth.signOut({scope: "local"}); location.replace("./"); }
const ligaSair = (sb, $) => { $("#sair").onclick = () => sair(sb); };

async function estado(sb) { // antes de o banco ser atualizado a função não existe: vale como desligado
  try { const {data, error} = await sb.rpc("mfa_estado"); return error ? null : data; } catch (_) { return null; }
}
async function fatores(sb) {
  const {data, error} = await sb.auth.mfa.listFactors();
  if (error) throw error;
  return data;
}
function ligaCodigo($, enviar) {
  const i = $("#cod"), f = $("form");
  let ocupado = false;
  const vai = async () => {
    const c = i.value.replace(/\D/g, "");
    if (ocupado) return;
    if (c.length !== 6) return recado("Digite os 6 números que aparecem no aplicativo.", "e");
    ocupado = true; $("#ok").disabled = true; recado("Conferindo...");
    try { await enviar(c); } catch (e) { recado(traduz(e), "e"); i.value = ""; i.focus(); }
    ocupado = false; if ($("#ok")) $("#ok").disabled = false;
  };
  f.onsubmit = e => { e.preventDefault(); vai(); };
  i.oninput = () => { i.value = i.value.replace(/\D/g, "").slice(0, 6); if (i.value.length === 6) vai(); };
}
const CAMPO = `<label for="cod">Código de 6 números</label>
  <input id="cod" class="cod" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required>`;

function pedeCodigo(sb, lista) {
  return new Promise(feito => {
    const $ = tela(`<h1>Confirme que é você</h1>
      <p>Abra o aplicativo autenticador no celular e digite o código do <b>Portal Taff</b>.</p>
      <form novalidate>${lista.length > 1 ? `<label for="qual">Aparelho</label><select id="qual">${lista.map(f => `<option value="${esc(f.id)}">${esc(f.friendly_name || "Celular")}</option>`).join("")}</select>` : ""}
      ${CAMPO}<button id="ok" type="submit">Confirmar</button></form>
      <button class="k" id="perdi" type="button">Perdi ou troquei de celular</button>
      <div class="av" id="ajuda" hidden>Se o código estiver salvo na conta do aplicativo (Google ou Microsoft), entre com ela no aparelho novo.
        Se não, fale com a diretoria. Ela libera o cadastro do celular novo pelo portal, e você tem 24 horas para fazer.</div>
      <button class="k" id="sair" type="button">Entrar com outro e-mail</button>`);
    ligaSair(sb, $);
    $("#perdi").onclick = () => { $("#ajuda").hidden = false; };
    ligaCodigo($, async code => {
      const factorId = $("#qual") ? $("#qual").value : lista[0].id;
      const {error} = await sb.auth.mfa.challengeAndVerify({factorId, code});
      if (error) throw error;
      fecha(); feito();
    });
  });
}

// devolve true quando cadastrou e false quando a pessoa deixou para depois
async function cadastra(sb, {pular, prazo} = {}) {
  const f = await fatores(sb);
  for (const x of f.all) if (x.status !== "verified") await sb.auth.mfa.unenroll({factorId: x.id}); // tentativa que ficou pela metade
  const n = f.totp.length + 1;
  const {data, error} = await sb.auth.mfa.enroll({factorType: "totp", issuer: "Portal Taff", friendlyName: `Celular ${n} (${new Date().toLocaleString("pt-BR")})`});
  if (error) throw error;
  return new Promise(feito => {
    const cel = matchMedia("(pointer:coarse)").matches;
    const $ = tela(`<h1>${n > 1 ? "Adicionar outro celular" : "Proteja seu acesso em 2 minutos"}</h1>
      ${prazo ? `<div class="av">Obrigatório a partir de <b>${quando(prazo)}</b>. Depois disso, quem não cadastrou fica sem acesso até a diretoria liberar.</div>` : ""}
      <ol><li>Instale no celular o <b>Google Authenticator</b> ou o <b>Microsoft Authenticator</b>.</li>
      <li>${cel ? "Toque em <b>Abrir no aplicativo</b>, ou copie a chave e cole no aplicativo." : "No aplicativo, toque em <b>+</b> e leia este QR code."}</li>
      <li>Digite o código que aparecer.</li></ol>
      ${cel ? `<a class="bt" id="abre">Abrir no aplicativo</a>` : `<img class="qr" id="qr" alt="QR code para cadastrar no aplicativo autenticador">`}
      <details${cel ? " open" : ""}><summary>${cel ? "Ou use a chave" : "Não consegue ler o QR code?"}</summary><code id="chave"></code>
        <button class="s" id="copia" type="button">Copiar chave</button></details>
      <form novalidate>${CAMPO}<button id="ok" type="submit">Ativar</button></form>
      ${pular ? `<button class="k" id="pular" type="button">Agora não</button>` : ""}`);
    if (cel) { $("#abre").href = data.totp.uri; $("h1").focus(); } else $("#qr").src = data.totp.qr_code;
    $("#chave").textContent = data.totp.secret;
    $("#copia").onclick = async () => { try { await navigator.clipboard.writeText(data.totp.secret); recado("Chave copiada. Não envie para ninguém.", "o"); } catch (_) { recado("Selecione a chave e copie."); } };
    if (pular) $("#pular").onclick = async () => { await sb.auth.mfa.unenroll({factorId: data.id}).catch(() => {}); fecha(); feito(false); };
    ligaCodigo($, async code => {
      const {error: e} = await sb.auth.mfa.challengeAndVerify({factorId: data.id, code});
      if (e) throw e;
      const $2 = tela(`<h1>Pronto, seu acesso está protegido</h1>
        <p>O código será pedido quando você entrar de novo com a senha. Neste aparelho você continua conectado; nos outros, vai precisar entrar de novo.</p>
        <div class="av">Não apague a conta <b>Portal Taff</b> do aplicativo e ative a cópia na nuvem dele. É isso que evita ficar sem acesso ao trocar de celular.</div>
        <button id="ok" type="button">Continuar</button>`);
      $2("#ok").onclick = () => { fecha(); feito(true); };
    });
  });
}

function bloqueado(sb, e) {
  const $ = tela(`<h1>Acesso pausado</h1>
    <p>${e.tem_fator ? "O celular desta conta foi cadastrado depois do prazo e precisa da liberação da diretoria."
      : `O prazo para cadastrar o celular terminou em <b>${quando(e.prazo)}</b>.`}</p>
    <div class="av">Peça à diretoria para liberar seu cadastro no portal, em <b>Segurança do acesso</b>. Depois da liberação, você tem 24 horas para cadastrar o celular.</div>
    <button id="de_novo" type="button">Já fui liberado, entrar de novo</button><button class="k" id="sair" type="button">Sair</button>`);
  // a liberação encerra as sessões antigas: precisa entrar de novo com a senha
  $("#de_novo").onclick = () => { sessionStorage.removeItem("taff_mfa_depois"); sair(sb); };
  ligaSair(sb, $);
  return NUNCA;
}

function trocaSenha(sb) {
  return new Promise(feito => {
    const $ = tela(`<h1>Troque sua senha</h1>
      <p>A senha que você usa é fraca ou já apareceu em vazamentos na internet. Crie outra, que você não use em nenhum outro site.</p>
      <form novalidate><label for="n1">Nova senha (mínimo 8 caracteres)</label><input id="n1" type="password" autocomplete="new-password">
      <label for="n2">Repita a senha</label><input id="n2" type="password" autocomplete="new-password"><button id="ok" type="submit">Salvar senha</button></form>
      <button class="k" id="sair" type="button">Sair</button>`);
    ligaSair(sb, $);
    $("form").onsubmit = async ev => {
      ev.preventDefault();
      if ($("#n1").value.length < 8) return recado("Use pelo menos 8 caracteres.", "e");
      if ($("#n1").value !== $("#n2").value) return recado("As senhas não conferem.", "e");
      $("#ok").disabled = true; recado("Salvando...");
      const {error} = await sb.auth.updateUser({password: $("#n1").value});
      $("#ok").disabled = false;
      if (error) return recado(traduz(error), "e");
      sessionStorage.removeItem("taff_senha_fraca"); fecha(); feito();
    };
  });
}

async function codigo(sb) { // só a segunda etapa, para quem já cadastrou (usado também antes de criar senha nova)
  const {data} = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!data || data.nextLevel !== "aal2" || data.currentLevel === "aal2") return !!data && data.currentLevel === "aal2";
  const f = await fatores(sb);
  if (f.totp.length) await pedeCodigo(sb, f.totp);
  return true;
}
async function garantir(sb) {
  try {
    const tem = await codigo(sb);
    const e = await estado(sb);
    if (e && e.ativo) {
      if (!e.liberado) return bloqueado(sb, e);
      if (!tem && !sessionStorage.getItem("taff_mfa_depois")) {
        const fez = await cadastra(sb, {pular: true, prazo: e.prazo});
        if (!fez) sessionStorage.setItem("taff_mfa_depois", "1"); // pergunta uma vez por visita
      }
    }
    if (sessionStorage.getItem("taff_senha_fraca")) await trocaSenha(sb);
  } catch (err) {
    const $ = tela(`<h1>Não consegui confirmar seu acesso</h1><p>${esc(traduz(err))}</p><button id="de_novo" type="button">Tentar de novo</button><button class="k" id="sair" type="button">Sair</button>`);
    $("#de_novo").onclick = () => location.reload();
    ligaSair(sb, $);
    return NUNCA;
  }
}
// chamar com a resposta do login: a Supabase avisa quando a senha atual é fraca ou vazada
function senha(data) {
  if (data && data.weakPassword) sessionStorage.setItem("taff_senha_fraca", "1"); else sessionStorage.removeItem("taff_senha_fraca");
}

async function painel(sb) {
  const [f, e] = [await fatores(sb), await estado(sb)];
  const {data: eq} = e && e.diretoria ? await sb.rpc("mfa_equipe") : {data: null};
  const SIT = {protegido: ["ok", "Protegido"], pendente: ["pe", "Falta cadastrar"], bloqueado: ["bl", "Bloqueado"], sem_conta: ["", "Ainda não criou a conta"]};
  const conta = s => (eq || []).filter(p => p.situacao === s).length;
  const $ = tela(`<h1>Segurança do acesso</h1>
    <p>${f.totp.length ? `<b class="ok">Duas etapas ativas.</b> ${f.totp.length} celular${f.totp.length > 1 ? "es cadastrados" : " cadastrado"}.` : "Sua conta ainda usa só a senha."}</p>
    <button id="add" type="button"${f.totp.length > 2 ? " hidden" : ""}>${f.totp.length ? "Adicionar outro celular" : "Ativar duas etapas"}</button>
    ${eq ? `<h1 style="margin-top:26px;font-size:18px">Equipe</h1><p>Protegidos: ${conta("protegido")} de ${eq.length}. Falta cadastrar: ${conta("pendente")}. Bloqueados: ${conta("bloqueado")}.${e.ativo ? "" : " A exigência ainda está desligada."}</p>
    <ul>${eq.map((p, i) => `<li class="p"><div><b>${esc(p.nome || p.email)}</b><small>${esc(p.email)}</small><small class="${SIT[p.situacao][0]}">${SIT[p.situacao][1]}${p.situacao === "pendente" && e.ativo ? " até " + quando(p.prazo) : ""}</small></div>
      ${p.pode_liberar ? `<button class="s" type="button" data-i="${i}">${p.situacao === "protegido" ? "Trocou de celular" : "Liberar por 24 horas"}</button>` : ""}</li>`).join("")}</ul>` : ""}
    <button class="k" id="volta" type="button">Voltar</button>`, !!eq);
  $("#volta").onclick = fecha;
  $("#add").onclick = async () => { try { await cadastra(sb, {pular: true}); await painel(sb); } catch (x) { recado(traduz(x), "e"); } };
  raiz.querySelectorAll("[data-i]").forEach(b => b.onclick = () => libera(sb, eq[+b.dataset.i]));
}
function libera(sb, p) {
  const $ = tela(`<h1>Liberar ${esc(p.nome || p.email)}?</h1>
    <div class="av"><b>Ligue para a pessoa antes.</b> Um golpista com a senha dela pediria exatamente isso.</div>
    <p>O celular atual deixa de valer, a pessoa sai de todos os aparelhos e tem 24 horas para cadastrar o novo. A liberação fica registrada no seu nome.</p>
    <button id="ok" type="button">Confirmei por telefone, liberar</button><button class="k" id="volta" type="button">Cancelar</button>`);
  $("#volta").onclick = () => painel(sb);
  $("#ok").onclick = async () => {
    $("#ok").disabled = true;
    const {error} = await sb.rpc("mfa_liberar", {p_email: p.email});
    if (error) { $("#ok").disabled = false; return recado(error.message, "e"); }
    painel(sb);
  };
}
window.DuasEtapas = {garantir, codigo, senha, painel, traduz};
})();
