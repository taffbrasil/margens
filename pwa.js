// App Taff Comercial: registra o service worker e oferece a instalação (Android e computador pelo navegador; iPhone com instruções).
(function () {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './proposta.html' }).catch(() => {}));
  const app = window.__APP === true || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (app) { document.documentElement.classList.add('modo-app'); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const K = 'taff_app_dispensado';
  const dispensado = () => { try { return Date.now() - (+localStorage.getItem(K) || 0) < 30 * 864e5; } catch (e) { return false; } };
  let ev = null;
  const css = `#appInst{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9999;display:flex;align-items:center;gap:8px;
    background:#fff;color:#13263a;border:1px solid #c9dbeb;border-radius:999px;box-shadow:0 6px 20px rgba(10,40,70,.18);padding:6px 6px 6px 8px;font:600 14px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
    #appInst img{width:28px;height:28px;border-radius:7px}#appInst .ok{white-space:nowrap;border:0;border-radius:999px;background:#2670ab;color:#fff;font:inherit;padding:9px 14px;cursor:pointer}
    #appInst .x{border:0;background:none;color:#6b8199;font:400 20px/1 system-ui;padding:4px 8px;cursor:pointer}
    #appIos{position:fixed;inset:0;z-index:10000;background:rgba(6,18,31,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px}
    #appIos .b{background:#fff;color:#13263a;border-radius:16px;max-width:420px;width:100%;padding:18px 18px calc(14px + env(safe-area-inset-bottom));font:15px/1.45 system-ui,-apple-system,sans-serif}
    #appIos h3{margin:0 0 10px;font-size:17px;display:flex;align-items:center;gap:10px}#appIos h3 img{width:36px;height:36px;border-radius:9px}
    #appIos ol{margin:0 0 14px;padding-left:20px}#appIos li{margin:6px 0}#appIos .ic{display:inline-block;vertical-align:-3px}
    #appIos button{width:100%;border:0;border-radius:10px;background:#2670ab;color:#fff;font:600 15px system-ui;padding:11px}`;
  function mostra() {
    if (dispensado() || document.getElementById('appInst')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'appInst';
    d.innerHTML = '<img src="icon-192.png" alt=""><button class="ok" type="button">Instalar app</button><button class="x" type="button" aria-label="Agora não">×</button>';
    document.body.appendChild(d);
    d.querySelector('.x').onclick = () => { try { localStorage.setItem(K, Date.now()); } catch (e) {} d.remove(); };
    d.querySelector('.ok').onclick = async () => {
      if (ev) { ev.prompt(); const r = await ev.userChoice; ev = null; if (r.outcome === 'accepted') d.remove(); return; }
      const m = document.createElement('div'); m.id = 'appIos';
      const sh = '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2670ab" stroke-width="2"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
      m.innerHTML = `<div class="b" role="dialog" aria-label="Instalar o app"><h3><img src="icon-192.png" alt="">Instalar o app Taff Comercial</h3><ol>
        <li>Abra esta página no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> ${sh} na barra de baixo.</li>
        <li>Escolha <b>Adicionar à Tela de Início</b> e confirme em <b>Adicionar</b>.</li></ol><button type="button">Entendi</button></div>`;
      document.body.appendChild(m); m.onclick = x => { if (x.target === m || x.target.tagName === 'BUTTON') m.remove(); };
    };
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; mostra(); });
  addEventListener('appinstalled', () => { const d = document.getElementById('appInst'); d && d.remove(); });
  if (ios) addEventListener('load', mostra);
})();
