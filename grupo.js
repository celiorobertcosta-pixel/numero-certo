/* ===== COMPRA EM GRUPO =====
   Quem cria recebe um link com o nome dele. Quem entra pelo link pede normalmente, e o pedido chega com o código do grupo.
   A loja conta os pares no WhatsApp e anota em grupos.txt (ex.: ANA-7K2P 8); "Atualizar modelos.bat" mostra a contagem aqui. */
const GRUPO = Object.assign({
  ligado: true,    // true = aparece para todos. false = só no computador da loja ou com ?grupo=1 no endereço
  pares: 12,
  dias: 5,         // prazo total do grupo
  rapido: 3,       // fechou até este dia, o anfitrião ganha o prêmio maior
  // o preço de grupo de cada tênis vem da planilha ("Desconto na compra em grupo"), nunca abaixo do mínimo da fábrica
  premioRapido: "2 pares", premio: "1 par",   // do anfitrião, quando o grupo fecha com tudo pago
  limite: "À escolha, cada um até o valor médio dos pares do grupo. Sai quando todos os pares estiverem pagos."
}, LOJA.grupo);   // LOJA.grupo vem da tela Editar site
(() => {
  if (GRUPO.desligado) return;
  const teste = !GRUPO.ligado, um = !GRUPO.premioRapido;   // um = prêmio único
  if (teste && !par.has("grupo") && noAr()) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const CODIGO = /^[A-Z]{2,8}-[A-Z0-9]{4}$/, DATA = /^\d{4}-\d{2}-\d{2}$/;
  const fim = g => new Date(g.ate + "T23:59:59"), dia = g => g.ate.slice(8) + "/" + g.ate.slice(5, 7);
  const arruma = g => g && CODIGO.test(g.id) && DATA.test(g.ate) && !isNaN(fim(g)) ? {id: g.id, ate: g.ate, nome: String(g.nome || "").trim().slice(0, 24) || "amigos", meu: !!g.meu} : null;
  const conv = arruma({id: par.get("gr"), ate: par.get("ate"), nome: par.get("de")}), salvo = arruma(pega("nc2_grupo", null));
  let g = conv ? (salvo && salvo.id === conv.id ? salvo : conv) : salvo;
  if (g && !conv && fim(g) < Date.now() - 2 * 864e5) g = null;   // some 2 dias depois de encerrar
  grava("nc2_grupo", g);
  PRODUTOS.forEach(p => { p.cheio = p.v; p.g = p.g > 0 && p.g < p.v ? p.g : p.v; if (p.so) p.v = p.g; });   // p.so = sai só em grupo (grade da fábrica)
  const ate = Math.max(...PRODUTOS.map(p => Math.floor((1 - p.g / p.cheio) * 100 + .3))), rs = `até ${ate}%`, cedo = g => { const d = new Date(g.ate + "T23:59:59"); d.setDate(d.getDate() - (GRUPO.dias - GRUPO.rapido)); return d; };
  const diaD = d => String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
  window.sobreGrupo = `Na compra em grupo, cada par sai ${rs} mais barato, mesmo levando um só. O preço de grupo aparece em cada calçado. Precisa juntar ${GRUPO.pares} pares em até ${GRUPO.dias} dias, de qualquer modelo e número. Quem cria o grupo ganha ${um ? `${GRUPO.premio} quando ele fechar` : `${GRUPO.premioRapido} se fechar em ${GRUPO.rapido} dias, ou ${GRUPO.premio} se fechar até o dia ${GRUPO.dias}`}. A entrega é em um endereço só, o de quem criou, e em ${LOJA.cidade} é grátis.`;
  const aberto = () => g && fim(g) >= Date.now();
  const extenso = g => porExtenso(fim(g));
  /* link curto, com foto própria no WhatsApp: g/?DUDU-CPHV-1912 (código e dia/mês). Nome composto vai no fim */
  const convite = () => { if (noAr() && !teste) { const s = limpa(g.nome).replace(/[^a-z ]/g, "").trim(); return new URL(`g/?${g.id}-${g.ate.slice(8)}${g.ate.slice(5, 7)}${/ /.test(s) || s.length > 8 ? "-" + s.replace(/ +/g, ".") : ""}`, location.href.split(/[?#]/)[0]).href; }
    const u = new URL(location.href.split(/[?#]/)[0]); u.search = new URLSearchParams({gr: g.id, de: g.nome, ate: g.ate, ...(teste ? {grupo: 1} : {})}); return u.href; };
  const falta = () => { const d = Math.floor((fim(g) - Date.now()) / 864e5); return d < 1 ? "Último dia" : d === 1 ? "Falta 1 dia" : `Faltam ${d} dias`; };
  const waLoja = t => `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(t)}`;
  const txConvite = () => [`*Bora comprar calçados em grupo?*`, LINHA, `*${rs[0].toUpperCase() + rs.slice(1)} mais barato* em cada par`, "Qualquer modelo e número", `Precisamos de *${GRUPO.pares} pares* até *${extenso(g)}*`, g.meu ? "A entrega vem toda para mim" : `A entrega vai toda para ${g.nome}`, LINHA, "*Entre e escolha o seu:*", convite()].join("\n");
  const waConvite = () => "https://wa.me/?text=" + encodeURIComponent(txConvite());
  const bilhete = () => { const cx = el("div", "bil"); cx.hidden = true; window.Bilhete && setTimeout(() => Bilhete.mostra(cx, {selo: "Compra em grupo", titulo: `${rs[0].toUpperCase() + rs.slice(1)} mais barato`, foto: LOJA.fotoGrupo, linhas: [["Qualquer modelo e número", ""], [`Juntando ${GRUPO.pares} pares`, ""], [`Até ${extenso(g)}`, ""]], pe: `Convite de ${g.nome}`, codigo: g.id, nota: "Entre pelo link e escolha o seu par."}, `grupo-${g.id}`, txConvite())); return cx; };

  /* todo pedido feito dentro do grupo leva o código, e o Pix só vai quando o grupo fechar */
  window.emGrupo = () => !!aberto();
  window.donoGrupo = () => !!(aberto() && g.meu);
  window.notaGrupo = t => aberto() ? t + `\n${LINHA}\n*Grupo ${g.id}*\nCriado por ${g.nome}, até ${extenso(g)}\nO preço de grupo vale quando fechar ${GRUPO.pares} pares. Pago só depois disso.` : t;

  document.head.append(el("style", 0, `
.gru{background:#fff;color:#000;padding:26px 0}
.gru .wrap{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px 36px;align-items:center}
.gru h2{font-size:clamp(23px,2.6vw,34px);font-weight:880;font-stretch:115%;line-height:1.06;letter-spacing:-.01em;text-wrap:balance;overflow-wrap:anywhere}
.gru p{margin-top:8px;max-width:58ch;font-size:16px;color:#333}.gru p b{color:#000}
.gan{display:grid;grid-template-columns:repeat(2,auto);gap:8px;margin-top:14px;max-width:440px}.gan strong,.gan small{grid-column:1/-1}.gan strong{font-size:16px;font-weight:800}.gan small{font-size:14px;line-height:1.35;color:#555}
.gan div{background:var(--verm);color:var(--sobre);border-radius:10px;padding:10px 14px}.gan div b{display:block;font-size:24px;font-weight:880;line-height:1.1}.gan div span{font-size:14px}.gan div.foi{background:#555;color:#fff}.pg{margin-top:2px;font-size:15px;line-height:1.3;color:var(--cinza)}.pin .pg b{font-size:inherit;color:#fff;font-weight:800}.fg{margin:10px 0;color:#e2e2e8}.fg.cx{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--verm);color:var(--sobre);border-radius:12px;padding:12px 14px}.fg.cx span{font-size:15px;line-height:1.3}.fg.cx b{display:block;font-size:25px;font-weight:880;line-height:1.15}.fg.cx small{font-size:14px}.fg.cx .bt{flex:none;padding:0 16px}
.gru .nt{font-size:14px;color:#555}
#grupo .gan{margin-top:16px}#grupo .gan small{color:var(--cinza)}
.gru .bts{display:flex;flex-wrap:wrap;gap:8px}.gru .bt.o{border-color:#000;color:#000}.gru .bt.o:hover{background:#000;color:#fff}
.gru :focus-visible{outline-color:#000}
.cxs{grid-column:1/-1;display:grid;grid-template-columns:repeat(12,1fr);gap:6px}
.cxs i{height:38px;border:2px solid #000;border-radius:4px;position:relative}.cxs i::before{content:"";position:absolute;left:-2px;right:-2px;top:8px;border-top:2px solid}
.cxs i.ok{background:var(--verm);border-color:var(--verm-esc)}.cxs i.ok::before{border-color:var(--verm-esc)}
#grupo{width:min(480px,calc(100% - 24px));padding:22px;border-radius:16px;margin:auto}
#grupo h2{font-size:25px;font-weight:860;line-height:1.1}#grupo p{margin-top:12px;color:var(--cinza)}#grupo p b{color:#fff}
#grupo .bt{width:100%;margin-top:12px}#grupo .erro{min-height:22px;margin-top:8px}
@media(max-width:760px){.gru .wrap{grid-template-columns:1fr}.cxs{grid-template-columns:repeat(6,1fr)}.gru .bts .bt{flex:1 1 140px;padding:0 12px}}`));

  const sec = el("section", "gru"); sec.setAttribute("aria-label", "Compra em grupo"); $("#catalogo").before(sec);
  const dlg = el("dialog"); dlg.id = "grupo"; dlg.setAttribute("aria-labelledby", "gT"); document.body.append(dlg);
  dlg.onclick = e => { if (e.target === dlg || e.target.closest("[data-fecha]")) dlg.close(); };
  const bt = (c, x, f) => { const b = el("button", "bt " + c, x); b.type = "button"; b.onclick = f; return b; };
  const lk = (c, x, h) => { const a = el("a", "bt " + c, x); a.href = h; a.target = "_blank"; a.rel = "noopener"; return a; };
  const cab = t => { const d = el("div", "l1"), h = el("h2", 0, t), x = el("button", "x", "×"); h.id = "gT"; x.dataset.fecha = ""; x.setAttribute("aria-label", "Fechar"); d.append(h, x); return d; };

  /* varejo e grupo lado a lado, na foto e na página do tênis */
  const SO = `${GRUPO.pares} pares deste modelo, na mesma cor`;
  window.soGrupo = p => !!p.so && !aberto();
  window.linhaGrupo = p => p.so ? `<p class="pg">${aberto() ? "Só sai com " + GRUPO.pares + " pares dele" : "Só em grupo"}</p>` : p.g >= p.cheio ? "" : aberto() ? `<p class="pg">Sozinho, sai por <span class="num">${brl(p.cheio)}</span></p>` : `<p class="pg">Em grupo, <b class="num">${brl(p.g)}</b></p>`;
  window.fichaGrupo = p => p.so ? (aberto()
      ? `<p class="fg">Este modelo sai direto da fábrica e só é feito quando o grupo junta <b>${SO}</b>, do ${p.num[0]} ao ${p.num[1]}. Na mensagem do pedido, diga a cor.</p>`
      : `<div class="fg cx"><span>Só em grupo: ${SO}, do ${p.num[0]} ao ${p.num[1]}<b class="num">${brl(p.g)}</b><small>Prazo de ${GRUPO.dias} dias. Ninguém paga antes de fechar.</small></span><button class="bt b" type="button" data-grupo>Criar grupo</button></div>`)
    : p.g >= p.cheio ? "" : aberto()
    ? `<p class="fg">Preço do seu grupo. Sozinho, sai por <span class="num">${brl(p.cheio)}</span>: você economiza <b class="num">${brl(p.cheio - p.g)}</b>.</p>`
    : `<div class="fg cx"><span>Em grupo de ${GRUPO.pares} pares<b class="num">${brl(p.g)}</b><small>Você economiza ${brl(p.cheio - p.g)}</small></span><button class="bt b" type="button" data-grupo>Criar grupo</button></div>`;
  document.addEventListener("click", e => { if (e.target.closest("[data-grupo]")) { e.stopPropagation(); criar(); } }, true);


  /* modelo só em grupo: fora de um grupo, some o pedido avulso (WhatsApp, sacola e Pix) da página e do vídeo */
  { const f0 = ficha; ficha = (...a) => { const r = f0(...a); if (soGrupo(at.p)) { document.querySelectorAll('#prod [data-k="zap"],#prod [data-k="add"],#prod .acoes .bt.v[disabled],#prod .acoes.solta').forEach(x => x.remove()); const t = document.querySelector("#prod .rot"); if (t) t.textContent = "Números do grupo"; } return r; };
    const v0 = verVideo; verVideo = p => { const r = v0(p); if (soGrupo(p)) document.querySelectorAll('#vid [data-v="zap"],#vid [data-v="add"]').forEach(x => x.remove()); return r; };
    sacola = sacola.filter(i => !soGrupo(achar(i.id)));
  }
  /* dentro do grupo todos os preços da loja, da sacola e do pedido já saem com desconto */
  function faixa(){
    const on = aberto();
    PRODUTOS.forEach(p => p.v = on || p.so ? p.g : p.cheio);
    /* na capa, a frase da entrega troca para a do grupo */
    document.querySelectorAll("[data-prazo]").forEach(x => { x.dataset.solo ??= x.textContent; x.textContent = on ? `No grupo, a entrega em ${LOJA.cidade} é grátis.` : x.dataset.solo; });
    if (faixa.on !== on) { faixa.on = on; lista(); }
    const w = el("div", "wrap"), tx = el("div"), bs = el("div", "bts"), p = el("p");
    if (!g) {
      tx.append(el("h2", 0, `Junte ${GRUPO.pares} pares com os amigos`), p);
      p.textContent = `Você cria o grupo e manda o link. Cada par sai ${rs} mais barato, de qualquer modelo e número. O preço de grupo já aparece em cada calçado, e só se paga depois que fechar. A entrega vai toda para o seu endereço, grátis em ${LOJA.cidade}.`;
      tx.append(ganho());
      bs.append(bt("v", "Criar meu grupo", criar));
    } else {
      const q = Number((window.GRUPOS || {})[g.id]) || 0, ok = q >= GRUPO.pares;
      tx.append(el("h2", 0, g.meu ? "Seu grupo" : `Grupo de ${g.nome}`), p);
      if (ok) p.append(el("b", 0, `Grupo fechado com ${q} pares. `), "A loja vai chamar cada um no WhatsApp para pagar. Os pares vão todos para quem criou o grupo.");
      else if (!aberto()) p.append(el("b", 0, `O prazo acabou em ${dia(g)}. `), "Você ainda pode pedir sozinho ou criar outro grupo.");
      else p.append(el("b", 0, `${falta()}, até ${dia(g)}. `), `Os preços abaixo já são os do grupo, com ${rs} a menos. `, q ? `${q} de ${GRUPO.pares} pares confirmados pela loja. Escolha o seu abaixo.` : `O grupo precisa de ${GRUPO.pares} pares. Escolha o seu abaixo: a loja confirma no WhatsApp e atualiza a contagem.`);
      if (!ok && aberto()) tx.append(g.meu ? ganho(g) : el("p", "nt", "Quem criou o grupo ganha um prêmio da loja se ele fechar."));
      if (ok || !aberto()) bs.append(bt("v", "Criar outro grupo", criar)); else bs.append(bt("v", g.meu ? "Convidar amigos" : "Chamar mais gente", chamar));
      bs.append(bt("o", "Sair do grupo", () => { g = null; grava("nc2_grupo", null); try { history.replaceState(null, "", link(teste && par.has("grupo") ? "?grupo=1" : "")); } catch {} faixa(); }));
      if (ok || aberto()) { const c = el("div", "cxs"); c.setAttribute("role", "img"); c.setAttribute("aria-label", `${Math.min(q, GRUPO.pares)} de ${GRUPO.pares} pares`); for (let i = 0; i < GRUPO.pares; i++) c.append(el("i", i < q ? "ok" : "")); w.append(tx, bs, c); sec.replaceChildren(w); return; }
    }
    w.append(tx, bs); sec.replaceChildren(w);
  }
  /* o que o anfitrião ganha, com as datas quando o grupo já existe */
  function ganho(gr){
    const b = el("div", "gan"); b.append(el("strong", 0, "O anfitrião ganha"));
    [...(um ? [] : [[GRUPO.premioRapido, gr ? `fechando até ${diaD(cedo(gr))}` : `fechando em ${GRUPO.rapido} dias`, gr && cedo(gr) < Date.now()]]), [GRUPO.premio, gr ? `fechando até ${dia(gr)}` : `fechando até o dia ${GRUPO.dias}`]].forEach(([q, t, foi]) => { const d = el("div", foi ? "foi" : ""); d.append(el("b", 0, q), el("span", 0, foi ? "prazo encerrado" : t)); b.append(d); });
    b.append(el("small", 0, GRUPO.limite)); return b;
  }
  function criar(){
    const l = el("label", "campo", "Seu primeiro nome"), i = el("input"), er = el("div", "erro"), f = el("form");
    i.autocomplete = "given-name"; i.maxLength = 24; l.append(i); er.setAttribute("role", "alert");
    const b = el("button", "bt v", "Gerar meu link"); f.append(l, er, b);
    f.onsubmit = e => {
      e.preventDefault(); const nome = i.value.trim().replace(/\s+/g, " "), sigla = limpa(nome).replace(/[^a-z]/g, "").slice(0, 8).toUpperCase();
      if (sigla.length < 2) { er.textContent = "Escreva seu nome para gerar o link."; return i.focus(); }
      const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(4)), d = new Date(); d.setDate(d.getDate() + GRUPO.dias);
      g = {id: sigla + "-" + [...r].map(x => a[x % a.length]).join(""), nome, meu: true, ate: [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-")};
      grava("nc2_grupo", g); faixa(); chamar(true);
    };
    dlg.replaceChildren(cab("Criar grupo de compra"), el("p", 0, `Você terá ${GRUPO.dias} dias para juntar ${GRUPO.pares} pares. O seu também conta. Todos os pares chegam no seu endereço, e você entrega a cada um.`), ganho(), f);
    if (!dlg.open) dlg.showModal(); i.focus();
  }
  function chamar(novo){
    const p = el("p"); p.append("Código ", el("b", 0, g.id), `, aberto até ${dia(g)}.`);
    dlg.replaceChildren(cab(novo === true ? "Seu link está pronto" : "Convide para o grupo"), p);
    if (g.meu) dlg.append(el("p", 0, "Primeiro avise a loja, para o grupo valer. Depois mande o convite."), lk("v", "1. Registrar na loja", waLoja([`*${LOJA.nome.toUpperCase()}*`, "*Abrir grupo de compra*", LINHA, "*Código*", g.id, "", "*Anfitrião*", g.nome, "", "*Meta*", `${GRUPO.pares} pares até ${extenso(g)}`, "", "*Prêmio do anfitrião*", ...(um ? [] : [`${GRUPO.premioRapido}, fechando até ${porExtenso(cedo(g))}`]), `${GRUPO.premio}, fechando até ${extenso(g)}`, LINHA, "*Link do grupo:*", convite()].join("\n"))));
    dlg.append(lk(g.meu ? "b" : "v", (g.meu ? "2. " : "") + "Convidar no WhatsApp", waConvite()), bt("o", "Copiar link do grupo", () => { copiar(convite(), "Link do grupo copiado"); dlg.close(); }), bilhete());
    if (!dlg.open) dlg.showModal();
  }
  faixa(); setInterval(() => dlg.open || faixa(), 6e5);
  /* quem chega pelo convite cai direto no grupo, sem precisar rolar a capa */
  if (conv && !g.meu && aberto() && !par.get("p") && !par.get("c")) {
    let mexeu = false; const vai = () => { if (mexeu) return; const h = document.querySelector(".topo")?.offsetHeight || 0; scrollTo({top: Math.max(0, sec.getBoundingClientRect().top + scrollY - h), behavior: "instant"}); };
    requestAnimationFrame(vai); addEventListener("load", vai, {once: true});
    ["wheel", "touchstart", "keydown"].forEach(e => addEventListener(e, () => mexeu = true, {once: true, passive: true}));
  }
})();
