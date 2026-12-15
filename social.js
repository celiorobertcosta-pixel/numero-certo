/* ===== VÍDEOS, POSTS DE CLIENTES E PASTAS =====
   Vídeos: faixa no estilo Reels com os vídeos dos tênis (até 30 s) e os posts de clientes em vídeo.
   Posts de clientes: entram pelo painel (Cartões e posts), só com autorização da pessoa. Link só de Instagram, TikTok ou YouTube.
   Pastas: quem guarda um tênis pode pôr numa pasta (Trabalho, Presente...), pedir orçamento da pasta e mandar o link dela.
   Tudo fica no aparelho do cliente: nada é enviado para fora, só a mensagem que ele mesmo manda no WhatsApp. */
(() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const LINK_OK = /^https:\/\/(www\.|m\.|vm\.)?(instagram\.com|tiktok\.com|youtube\.com|youtu\.be)(\/[\w@.~%?=&#/-]*)?$/;
  const posts = CARTOES.map((c, ix) => ({...c, ix})).filter(c => c.tipo === "post");

  document.head.append(el("style", 0, `
.reels{padding:26px 0 4px}.reels h2{font-size:clamp(23px,2.6vw,32px);font-weight:880;line-height:1.1}.reels p.s{color:var(--cinza);margin-top:4px}
.fita{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:14px 0 10px;scrollbar-width:thin}
.reel{position:relative;flex:0 0 clamp(138px,36vw,196px);aspect-ratio:9/16;border-radius:16px;overflow:hidden;background:var(--carvao);scroll-snap-align:start;text-align:left;color:#fff}
.reel img,.reel video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.reel video{opacity:0;transition:opacity .25s}.reel video.on{opacity:1}
.reel .rc{position:absolute;left:0;right:0;bottom:0;padding:34px 11px 11px;background:linear-gradient(transparent,#000c);font-size:13px;line-height:1.3}
.reel .rc b{display:block;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.reel .rc span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.reel .selo,.post .selo{position:absolute;left:10px;top:10px;background:#fff;color:#000;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:800}
.post .foto{position:relative}.post .fr{position:absolute;left:0;right:0;bottom:0;padding:38px 12px 12px;background:linear-gradient(transparent,#000d);color:#fff;font-weight:700;font-size:15px;line-height:1.3;text-align:left}
.post .txt small{display:block;color:var(--cinza);font-size:13px}.post .tp{display:block;width:100%;text-align:left;margin-top:8px;padding:9px 11px;border-radius:10px;background:var(--carvao);color:#fff;font-size:13px;line-height:1.3}
.post .tp b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.post .vp{display:inline-block;margin-top:8px;color:#fff;font-weight:750;font-size:14px}
#pastas{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;width:min(440px,calc(100% - 24px));background:#fff;color:#000;border-radius:16px;padding:14px;box-shadow:0 14px 40px #0008}
#pastas .l{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800}#pastas .l button{width:40px;height:40px;border-radius:50%;background:#eee;font-size:20px;color:#000}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.chips button{min-height:40px;padding:0 14px;border-radius:99px;border:1.5px solid currentColor;background:none;color:inherit;font-weight:700;font-size:14px}
.chips button[aria-pressed=true]{background:var(--verm);border-color:var(--verm);color:var(--sobre)}
#pastas form{display:flex;gap:8px;margin-top:10px}#pastas input{flex:1;min-width:0;min-height:44px;border:1.5px solid #888;border-radius:10px;padding:0 12px;font:inherit;color:#000;background:#fff}#pastas form button{min-height:44px;padding:0 16px;border-radius:10px;background:#000;color:#fff;font-weight:750}
.barP{margin:4px 0 16px}.barP .bts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.barP .bts .bt{min-height:44px}.barP p{color:var(--cinza);margin-top:8px;font-size:14px}
.ficha .acs{display:flex;gap:18px;flex-wrap:wrap}.ficha .avisa{display:inline-flex;align-items:center;min-height:36px;margin-top:2px;padding:0;background:none;color:var(--cinza);font-size:14px;font-weight:650;text-decoration:underline;text-underline-offset:3px;transition:color .18s}.ficha .avisa:hover,.ficha .avisa:active{color:var(--verm)}
a.bt.o,.barP .bt.o{color:#fff}a.bt.o:hover,a.bt.o:active{color:#000}
`));

  /* ---------- posts de clientes no mosaico ---------- */
  const linkPerfil = c => LINK_OK.test(c.link || "") ? `<a class="vp" href="${esc(c.link)}" target="_blank" rel="nofollow ugc noopener">Ver perfil ↗</a>` : "";
  window.postPin = c => { const p = c.produto && achar(c.produto);
    return `<article class="pin post"><button class="foto" data-post="${c.ix}" aria-label="Ver post de @${esc(c.autor)}"><img src="${esc(c.foto)}" alt="Foto de @${esc(c.autor)}" style="aspect-ratio:1/${c.alt}" loading="lazy">${c.video ? `<video data-src="${esc(c.video)}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>` : ""}<span class="selo">Quem comprou</span><span class="fr">“${esc(c.texto)}”</span></button>
      <div class="txt"><h3>@${esc(c.autor)}</h3><small>Post de cliente</small>${p ? `<button class="tp" data-prod="${p.id}">Tênis do post<b>${esc(p.nome)}</b><span class="num">${brl(p.v)}</span></button>` : ""}${linkPerfil(c)}</div></article>`; };

  function verPost(c){
    const p = c.produto && achar(c.produto), d = $("#vid"); vp = p || null;
    d.innerHTML = `${c.video ? `<video src="${esc(c.video)}" poster="${esc(c.foto)}" autoplay muted loop playsinline aria-label="Vídeo de @${esc(c.autor)}"></video>` : `<img src="${esc(c.foto)}" alt="Foto de @${esc(c.autor)}" style="width:100%;height:100%;object-fit:contain;background:#000">`}
      <div class="vt">${c.video ? `<button class="x" data-v="pausa" aria-label="Pausar vídeo">❚❚</button>` : ""}<button class="x" data-fecha aria-label="Fechar">×</button></div>
      <div class="vb"><div class="vn"><div><h2>@${esc(c.autor)}</h2><span>“${esc(c.texto)}”</span></div>${p ? `<b class="num">${brl(p.v)}</b>` : ""}</div>
      ${p ? `<button class="bt v" data-v="ficha">Ver o tênis do post: ${esc(p.nome)}</button>` : ""}${LINK_OK.test(c.link || "") ? `<div class="duo"><a class="bt o" href="${esc(c.link)}" target="_blank" rel="nofollow ugc noopener">Ver perfil ↗</a></div>` : ""}</div>`;
    if (!d.open) d.showModal(); d.querySelector("video")?.play().catch(() => {});
  }
  $("#mosaico").addEventListener("click", e => {
    const t = e.target.closest("[data-prod]"), f = e.target.closest("[data-post]");
    if (t) { e.stopPropagation(); return abrir(achar(Number(t.dataset.prod))); }
    if (f) { e.stopPropagation(); return verPost(CARTOES[Number(f.dataset.post)] && {...CARTOES[Number(f.dataset.post)], ix: Number(f.dataset.post)}); }
  }, true);

  /* ---------- faixa de vídeos, estilo Reels ---------- */
  const sec = el("section", "reels"); sec.id = "videos"; sec.setAttribute("aria-label", "Vídeos"); $("#catalogo").before(sec);
  const vObs = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(({target:v, isIntersecting:ve}) => { v.dataset.ve = ve ? 1 : ""; v.onplaying = () => v.classList.add("on"); vToca(v); }), {threshold:.6}) : null;
  function vToca(v){ if (v.dataset.ve && !document.querySelector("dialog[open]") && !semAuto()) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }
  new MutationObserver(() => sec.querySelectorAll("video").forEach(vToca)).observe(document.body, {subtree:true, attributes:true, attributeFilter:["open"]});
  window.montaFita = () => {
    const pv = posts.filter(c => c.video), tv = PRODUTOS.filter(p => p.video && (!numero || tem(p, numero)));
    const itens = []; for (let i = 0; i < Math.max(pv.length, tv.length) && itens.length < 24; i++) { if (pv[i]) itens.push({c: pv[i]}); if (tv[i]) itens.push({p: tv[i]}); }
    vObs?.disconnect(); if (soGuard) itens.length = 0; sec.hidden = !itens.length; if (!itens.length) return sec.replaceChildren();
    sec.innerHTML = `<div class="wrap"><h2>Vídeos</h2><p class="s">Até 30 segundos. Toque para ver grande e pedir.</p><div class="fita">${itens.map(({c, p}) => c
      ? `<button class="reel" data-rp="${c.ix}" aria-label="Vídeo de @${esc(c.autor)}"><img src="${esc(c.foto)}" alt="" loading="lazy"><video data-src="${esc(c.video)}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span class="selo">Quem comprou</span><span class="rc"><b>@${esc(c.autor)}</b><span>${esc(c.texto)}</span></span></button>`
      : `<button class="reel" data-rt="${p.id}" aria-label="Vídeo do ${esc(p.nome)}"><img src="${mini(p.fotos[0], 400, 700)}" alt="" loading="lazy"><video data-src="${esc(p.video)}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span class="rc"><b>${esc(p.nome)}</b><span class="num">${brl(p.v)}</span></span></button>`).join("")}</div></div>`;
    sec.querySelectorAll("video").forEach(v => vObs?.observe(v));
  };
  sec.onclick = e => { const b = e.target.closest(".reel"); if (!b) return;
    if (b.dataset.rt) return verVideo(achar(Number(b.dataset.rt)));
    const i = Number(b.dataset.rp); verPost({...CARTOES[i], ix: i}); };

  /* ---------- pastas ---------- */
  const nomeOk = t => String(t || "").replace(/[<>"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);
  let pastas = pega("nc2_pastas", {}); if (!pastas || typeof pastas !== "object" || Array.isArray(pastas)) pastas = {};
  for (const k of Object.keys(pastas)) { pastas[k] = (Array.isArray(pastas[k]) ? pastas[k] : []).filter(id => achar(id)); }
  let ativa = "";
  const salva = () => grava("nc2_pastas", pastas);
  window.pastaAtiva = () => ativa && pastas[ativa] ? pastas[ativa] : null;
  window.nomePasta = () => window.pastaAtiva() ? ativa : "";

  const caixa = el("div"); caixa.id = "pastas"; caixa.hidden = true; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-label", "Pôr numa pasta"); document.body.append(caixa);
  let fecha = 0; const prazo = () => { clearTimeout(fecha); fecha = setTimeout(() => { if (!caixa.contains(document.activeElement)) caixa.hidden = true; }, 9000); };
  function pastaPara(id){
    const p = achar(id); if (!p) return;
    const l = el("div", "l"); l.append(el("span", 0, "Guardado. Pôr numa pasta?")); const x = el("button", 0, "×"); x.type = "button"; x.setAttribute("aria-label", "Fechar"); x.onclick = () => caixa.hidden = true; l.append(x);
    const ch = el("div", "chips");
    const pinta = () => ch.replaceChildren(...Object.keys(pastas).map(n => { const b = el("button", 0, n); b.type = "button"; b.setAttribute("aria-pressed", pastas[n].includes(id));
      b.onclick = () => { pastas[n] = pastas[n].includes(id) ? pastas[n].filter(i => i !== id) : [...pastas[n], id]; salva(); pinta(); prazo(); }; return b; }));
    const f = el("form"), i = el("input"), ok = el("button", 0, "Criar"); i.placeholder = Object.keys(pastas).length ? "Nova pasta" : "Ex.: Trabalho, Presente, Corrida"; i.maxLength = 30; i.setAttribute("aria-label", "Nome da nova pasta"); f.append(i, ok);
    f.onsubmit = e => { e.preventDefault(); const n = nomeOk(i.value); if (!n) return i.focus(); pastas[n] = [...new Set([...(pastas[n] || []), id])]; salva(); i.value = ""; pinta(); prazo(); };
    i.onfocus = () => clearTimeout(fecha); i.onblur = prazo;
    pinta(); caixa.replaceChildren(l, ch, f); const dono = document.querySelector("dialog[open]") || document.body; if (caixa.parentElement !== dono) dono.append(caixa); caixa.hidden = false; prazo();
  }

  const alterna0 = alterna;
  alterna = id => { const tinha = guard.includes(id); alterna0(id);
    if (!tinha && guard.includes(id)) pastaPara(id);
    else if (tinha) { for (const k of Object.keys(pastas)) pastas[k] = pastas[k].filter(i => i !== id); salva(); caixa.hidden = true; } };

  /* barra das pastas dentro de Guardados: escolher, pedir orçamento, mandar o link */
  const barra = el("div", "barP"); $("#mosaico").before(barra);
  const linkPasta = n => { const u = new URL(location.href.split(/[?#]/)[0]); u.search = new URLSearchParams({pasta: n, ids: pastas[n].join(".")}); return u.href; };
  function pintaBarra(){
    barra.hidden = !soGuard; if (!soGuard) return barra.replaceChildren();
    const ns = Object.keys(pastas); if (ativa && !pastas[ativa]) ativa = "";
    const ch = el("div", "chips"); [["", `Todos (${guard.length})`], ...ns.map(n => [n, `${n} (${pastas[n].length})`])].forEach(([n, t]) => {
      const b = el("button", 0, t); b.type = "button"; b.setAttribute("aria-pressed", n === ativa); b.onclick = () => { ativa = n; lista(); }; ch.append(b); });
    const bs = el("div", "bts"), lista_ = ativa ? pastas[ativa] : guard;
    if (lista_.length) {
      const a = el("a", "bt v", ativa ? "Pedir orçamento da pasta" : "Pedir orçamento dos guardados"); a.target = "_blank"; a.rel = "noopener";
      a.href = zap([`*${LOJA.nome.toUpperCase()}*`, `*Orçamento${ativa ? ` da pasta ${ativa}` : ""}*`, LINHA, ...lista_.map(achar).filter(Boolean).map(p => `• ${p.nome} (${cod(p)}): ${brl(p.v)}`), LINHA, "Meu número:", "Quero saber o total e o prazo."].join("\n"));
      bs.append(a);
    }
    if (ativa && pastas[ativa].length) { const m = el("a", "bt o", "Mandar a pasta no WhatsApp"); m.target = "_blank"; m.rel = "noopener";
      m.href = "https://wa.me/?text=" + encodeURIComponent(`Olha a minha pasta "${ativa}" na ${LOJA.nome}:\n${linkPasta(ativa)}`); bs.append(m);
      const c = el("button", "bt o", "Copiar link da pasta"); c.type = "button"; c.onclick = () => copiar(linkPasta(ativa), "Link da pasta copiado"); bs.append(c); }
    if (ativa) { const x = el("button", "bt o", "Apagar pasta"); x.type = "button"; x.onclick = () => { if (confirm(`Apagar a pasta "${ativa}"? Os tênis continuam nos guardados.`)) { delete pastas[ativa]; ativa = ""; salva(); lista(); } }; bs.append(x); }
    barra.replaceChildren(ch, bs); if (!ns.length && guard.length) barra.append(el("p", 0, "Dica: ao guardar um tênis, ponha numa pasta (Trabalho, Presente...) para pedir o orçamento de tudo junto."));
  }
  const lista0 = lista;
  lista = (...a) => { const r = lista0(...a); if (soGuard) caixa.hidden = true; pintaBarra(); if (soGuard && window.nomePasta()) $("#titulo").textContent = `Pasta ${window.nomePasta()}`; montaFita(); return r; };

  /* link de pasta recebido: ?pasta=Trabalho&ids=17.35 entra nos guardados de quem abriu */
  const pn = nomeOk(par.get("pasta")), pids = String(par.get("ids") || "").split(".").map(Number).filter(id => achar(id)).slice(0, 60);
  if (pn && pids.length) {
    pastas[pn] = [...new Set([...(pastas[pn] || []), ...pids])]; salva();
    guard = [...new Set([...guard, ...pids])]; grava("nc2_guard", guard);
    ativa = pn; soGuard = true; lista(); const vai = () => $("#catalogo").scrollIntoView({behavior: "instant"}); requestAnimationFrame(vai); addEventListener("load", vai, {once: true});
    avisar(`Pasta "${pn}" guardada para você`);
  } else lista();

  /* ---------- avise se baixar, na ficha do tênis ---------- */
  const ficha0 = ficha;
  ficha = (...a) => { const r = ficha0(...a); const vl = $("#prod .valor"); if (vl && !$("#prod .avisa")) { const w = el("div", "acs"), g = el("button", "avisa", guard.includes(at.p.id) ? "Guardado ✓" : "Guardar"), b = el("button", "avisa", "Avise se o preço baixar");
      g.type = b.type = "button"; g.dataset.k = "guarda"; b.dataset.k = "baixa"; g.setAttribute("aria-pressed", guard.includes(at.p.id)); w.append(g, b); vl.after(w); } return r; };
  const guardaFicha = () => { const g = $('#prod [data-k="guarda"]'); if (!g) return; const s = guard.includes(at.p.id); g.textContent = s ? "Guardado ✓" : "Guardar"; g.setAttribute("aria-pressed", s); };
  const ficha1 = ficha; ficha = (...a) => { const r = ficha1(...a); guardaFicha(); return r; };
  $("#prod").addEventListener("click", e => {
    if (e.target.closest('[data-k="guarda"]')) { e.stopPropagation(); alterna(at.p.id); if (soGuard) lista(); return guardaFicha(); }
    if (!e.target.closest('[data-k="baixa"]')) return; e.stopPropagation(); const {p, n} = at;
    window.open(zap([`*${LOJA.nome.toUpperCase()}*`, "*Avise se baixar*", LINHA, `*${p.nome}*`, `Código ${cod(p)}`, ...(n ? [`Número ${n}`] : []), `Hoje: ${brl(p.v)}`, LINHA, "Me avise aqui no WhatsApp se o preço baixar."].join("\n")), "_blank", "noopener");
  }, true);
})();
