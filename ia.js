/* ===== VENDEDORA DO SITE =====
   Entende número, valor, tipo e momento, mostra os tênis certos e leva ao pedido.
   Com a I.A. ligada (functions/api/ia.js + chave), quem conversa é a Claude; se ela falhar, entra o modo simples abaixo.
   Preço e numeração vêm sempre da loja, nunca do texto da I.A. */
const VENDEDORA = {
  ligada: true,
  ia: ""     // vazio = modo simples. "api/ia" = I.A. completa (só na Cloudflare, com a chave)
};
(() => {
  if (!VENDEDORA.ligada || LOJA.vendedora === false) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  document.head.append(el("style", 0, `
.iabt{position:fixed;right:84px;bottom:calc(19px + env(safe-area-inset-bottom));z-index:20;min-height:52px;padding:0 20px;border-radius:26px;background:#fff;color:#000;font-weight:780;box-shadow:0 6px 24px #000a}.iabt:hover{background:#ddd}
#ia{margin:auto 16px 16px auto;width:min(430px,calc(100% - 32px));height:min(680px,calc(100dvh - 32px));max-height:none;border-radius:18px;background:#141416;overflow:hidden}#ia[open]{display:grid;grid-template-rows:auto 1fr auto}
.iat{display:flex;gap:12px;justify-content:space-between;align-items:center;padding:14px 16px;background:var(--verm);color:var(--sobre)}.iat h2{font-size:20px;font-weight:860;font-stretch:112%;line-height:1.15}.iat p{font-size:14px;margin-top:2px}.iat .x{background:var(--verm-esc);color:var(--sobre)}
.iac{overflow-y:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:10px}
.iam{max-width:86%;padding:11px 14px;border-radius:14px;line-height:1.42;white-space:pre-line;overflow-wrap:anywhere}.iam.l{background:#26262b;align-self:flex-start;border-bottom-left-radius:4px}.iam.c{background:#fff;color:#000;align-self:flex-end;border-bottom-right-radius:4px}.iam.p{color:var(--cinza)}
.iap{display:grid;gap:8px}.iap button{display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:center;text-align:left;background:#26262b;border-radius:12px;overflow:hidden;padding:0 14px 0 0;min-height:76px}.iap button:hover{background:var(--fio)}.iap img{width:76px;height:100%;min-height:76px;object-fit:cover}.iap b{display:block;font-size:17px}.iap small{display:block;color:var(--cinza);font-size:14px;line-height:1.35}.iap .v{font-weight:820}
.ias{display:flex;flex-wrap:wrap;gap:8px}.ias button,.ias a{min-height:44px;display:inline-flex;align-items:center;padding:0 15px;border-radius:22px;border:1.5px solid #74747e;font-weight:680;font-size:15px;text-decoration:none;color:#fff}.ias :is(button,a):hover{border-color:#fff}.ias a{background:var(--verm);border-color:var(--verm);color:var(--sobre)}
.iaf{display:grid;grid-template-columns:1fr auto;gap:8px;padding:12px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--fio)}.iaf input{height:50px;min-width:0;border:1.5px solid #74747e;border-radius:10px;background:var(--carvao);padding:0 14px;font-size:16px}.iaf p{grid-column:1/-1;font-size:13px;color:var(--cinza)}
.aviso{bottom:calc(84px + env(safe-area-inset-bottom))!important}
footer{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}
@media(max-width:600px){#ia{margin:auto 0 0;width:100%;max-width:none;height:min(92dvh,720px);border-radius:18px 18px 0 0}}`));
  const bt = el("button", "iabt", "Me ajuda a escolher"), dlg = el("dialog"); dlg.id = "ia"; dlg.setAttribute("aria-labelledby", "iaT");
  const topo = el("div", "iat"), tt = el("div"), h = el("h2", 0, "Eu acho o seu par"), x = el("button", "x", "×"), chat = el("div", "iac"), f = el("form", "iaf"), inp = el("input"), env = el("button", "bt v", "Enviar");
  h.id = "iaT"; x.setAttribute("aria-label", "Fechar"); x.onclick = () => dlg.close(); tt.append(h, el("p", 0, "Assistente virtual da loja")); topo.append(tt, x);
  chat.setAttribute("role", "log"); chat.setAttribute("aria-live", "polite"); inp.placeholder = `Ex.: rasteira 36 ou tênis 39 para caminhar`; inp.maxLength = 300; inp.setAttribute("aria-label", "Sua mensagem"); inp.autocomplete = "off"; inp.enterKeyHint = "send";
  f.append(inp, env); if (VENDEDORA.ia) f.append(el("p", 0, "Respostas por inteligência artificial. Não envie senha nem documento."));
  dlg.append(topo, chat, f); document.body.append(bt, dlg); dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

  let mem = {n: null, max: null, tipo: "", cena: "", vistos: []}, hist = [], ocupada = false;
  const desce = () => { chat.scrollTop = chat.scrollHeight; };
  const fala = (t, q = "l") => { const m = el("div", "iam " + q, t); chat.append(m); desce(); return m; };
  function mostra(r){
    chat.querySelectorAll(".ias").forEach(e => e.remove());
    const m = fala(r.texto);
    if (r.produtos?.length) {
      const c = el("div", "iap");
      r.produtos.forEach(p => { const b = el("button"), i = el("img"), d = el("div"); i.src = mini(p.fotos[0], 160, 160); i.alt = ""; const n = mem.n && tem(p, mem.n) ? mem.n : null;
        d.append(el("b", 0, p.nome), el("small", 0, n ? `Tem no ${n}` : `Do ${p.num[0]} ao ${p.num[1]}`), el("span", "v num", brl(p.v))); b.append(i, d); b.setAttribute("aria-label", `Ver ${p.nome}, ${brl(p.v)}`);
        b.onclick = () => { if (n && n !== numero) escolher(n); dlg.close(); abrir(p); }; c.append(b); });
      chat.append(c); mem.vistos.push(...r.produtos.map(p => p.id));
    }
    if (r.chips?.length || r.zap) { const s = el("div", "ias");
      if (r.zap) { const a = el("a", 0, r.zapTexto || "Falar com a loja"); a.href = `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(r.zap)}`; a.target = "_blank"; a.rel = "noopener"; s.append(a); }
      (r.chips || []).forEach(t => { const b = el("button", 0, t); b.type = "button"; b.onclick = () => envia(t); s.append(b); }); chat.append(s); }
    chat.scrollTop = m.offsetTop - chat.offsetTop - 12;
  }

  /* ---------- modo simples: regras, sem custo e sem mandar nada para fora ---------- */
  const R = window.REGRAS?.respostas || [], regra = re => R.find(x => re.test(limpa(x.a)))?.r, ds = LOJA.desconto || {};
  const loja = (a, re, zap) => { const r = regra(re); return r ? {texto: r} : {texto: `Essa resposta eu prefiro que venha da loja, para não te dizer nada errado sobre ${a}.`, zap: `Oi! Tenho uma dúvida sobre ${a}.`, zapTexto: "Perguntar à loja", sabe: false}; };
  const FALAS = [
    [/\b(grupo|grupos|anfitri\w*|convid\w*|juntar (os )?amigos)\b/, () => window.sobreGrupo ? {texto: sobreGrupo, chips: ["Ver opções para mim"]} : {texto: `Hoje a loja não tem compra em grupo.${ds.porPar ? ` Mas levando ${ds.apartir} pares ou mais, cada um sai ${brl(ds.porPar)} mais barato.` : ""}`}],
    [/\bdesconto\b/, () => ({texto: "Dentro do grupo os preços já aparecem com o desconto, mesmo levando um par só."}), () => window.emGrupo?.()],
    [/\b(confianca|confiavel|golpe|seguro|segura|seguranca|verdade)\b/, () => ({texto: regra(/confianca|seguranca/) || "Boa pergunta. Aqui você fala com a loja no WhatsApp antes, só paga depois que ela confirmar o seu par e tem 7 dias após receber para desistir.", zap: "Oi! Vim pelo site e quero conhecer a loja antes de comprar.", zapTexto: "Falar com a loja"})],
    [/desconto.*\b(um|1)\b( so| unico)? par\b|\b(um|1)\b( so| unico)? par\b.*desconto/, () => ({texto: `Para um par só, o preço é o da foto.${ds.porPar ? ` Levando ${ds.apartir}, cada um sai ${brl(ds.porPar)} mais barato. Dá para juntar com o de alguém da família.` : ""}`})],
    [/\b(atacado|revend\w*|lojista)\b/, () => loja("atacado", /atacado/)],
    [/\b(horario|abre|aberto|funciona|domingo|feriado)\b/, () => loja("o horário", /horario/)],
    [/\b(retir\w*|buscar)\b/, () => loja("a retirada", /retirada/)],
    [/\b(nota fiscal|nota)\b/, () => loja("a nota fiscal", /nota fiscal/)],
    [/\b(garantia|defeito|descol\w*|rasg\w*)\b/, () => loja("garantia", /garantia/)],
    [/\b(desconto|menos|abaixa|baixar|negoci|chora)\w*/, () => ({texto: `${ds.porPar ? `Consigo sim: levando ${ds.apartir} pares ou mais, cada um sai ${brl(ds.porPar)} mais barato. O desconto entra sozinho na sacola.` : "O preço é o da foto, sem pegadinha."}${LOJA.gratis ? ` E com ${LOJA.gratis} pares a entrega em ${LOJA.cidade} é grátis.` : ""}`, chips: ["Mais baratos"]})],
    [/\b(origina(l|is)|replica|falso|primeira linha|marca)\b/, () => loja("a marca", /marca|origina/)],
    [/\b(troc\w*|devol\w*|arrepend\w*|nao serv\w*)\b/, () => ({texto: (regra(/troca/) || "Comprou pela internet, você tem 7 dias depois de receber para desistir. Para trocar o número, combine direto com a loja.") + "\n\nPara acertar de primeira, meça o pé: eu digo o seu número.", zap: "Oi! Preciso falar sobre troca.", zapTexto: "Falar sobre troca", chips: ["Não sei meu número"]})],
    [/\b(entreg\w*|frete|prazo|chega\w*|demora|hoje|amanha|24 ?h\w*|urgente|bairro)\b/, () => window.emGrupo?.() ? {texto: `${DOGRUPO.entrega}. ${DOGRUPO.entregaRegra}`, segue: true} : ({texto: `${LOJA.entrega}. ${LOJA.entregaRegra}${LOJA.gratis ? ` Grátis em ${LOJA.cidade} a partir de ${LOJA.gratis} pares.` : ""}`, segue: true})],
    [/\b(pix|pag(o|a|ar|amento)|cartao|parcel\w*|dinheiro|boleto)\b/, () => ({texto: regra(/pagamento/) || "O pagamento é por Pix, e só depois que a loja confirmar o seu par no WhatsApp.", zap: "Oi! Quero saber as formas de pagamento.", zapTexto: "Perguntar à loja"})],
    [/\b(atendente|humano|pessoa de verdade|vendedor\w*|whats\w*|telefone|endereco|loja fisica)\b/, () => ({texto: "Claro. A loja responde no WhatsApp.", zap: "Oi! Vim pelo site e quero ajuda."})]
  ];
  function entende(t){
    const s = limpa(t), o = {}; let r = s;
    const cm = r.match(/(\d{2}(?:[.,]\d)?)\s*(cm|centimetro)/); if (cm) { const k = numDe(parseFloat(cm[1].replace(",", "."))); if (valido(k)) { o.n = k; o.cm = cm[1]; window.cmPe = parseFloat(cm[1].replace(",", ".")); } r = r.replace(cm[0], " "); }
    r = r.replace(/\b\d{1,2}\s*(anos?|aninhos?|mes(es)?|h(oras?)?|pares|dias?|km|minutos?)\b/g, " ");
    const din = r.match(/(?:r\$\s*|ate\s*(?:uns\s*)?(?:r\$\s*)?|maximo\s*(?:de\s*)?|por\s*|tenho\s*|menos de\s*)(\d{2,4})(?:[.,]\d{2})?(?!\d)/) || r.match(/\b(\d{2,4})(?:[.,]\d{2})?\s*(?:reais|real|conto|pila)/);
    if (din && (Number(din[1]) > 49 || /r\$|reais|real|conto/.test(din[0]))) { o.max = Number(din[1]); r = r.replace(din[0], " "); }
    if (!o.n) { const n = (r.match(/\b\d{2}\b/g) || []).map(Number).filter(valido); if (n.length) o.n = n[0]; }
    if (!o.max) { const v = (r.match(/\b\d{3}\b/g) || []).map(Number).filter(k => k >= 60); if (v.length) o.max = v[0]; }
    if (/\b(chuteira\w*|futebol|society|bola|pelada)\b/.test(s)) o.tipo = "Chuteira";
    else if (/\b(praia|piscina|rio|cachoeira|hidro\w*|sapatilha\w*|aquatic\w*|agua)\b/.test(s)) o.tipo = "Aquático";
    else if (/\b(corr(er|ida|o)|caminh\w*|academia|treino|malhar|esporte)\b/.test(s)) o.tipo = "Corrida";
    else if (/\b(filh\w*|crianca\w*|bebe|infantil|menin\w*|net\w*|sobrinh\w*)\b/.test(s)) o.tipo = "Infantil";
    else if (/\b(casual|passeio|sair|festa|trabalh\w*|entrevista|faculdade|dia a dia|social)\b/.test(s)) o.tipo = "Casual";
    if (/\b(presente|presentear|aniversario|natal|amigo secreto|surpresa)\b/.test(s)) o.presente = true;
    if (/\b(barat\w*|em conta|economic\w*)\b/.test(s)) o.ordem = "menor";
    if (/\b(outr\w*|diferente|mais opc\w*|nao gostei)\b/.test(s)) o.outros = true;
    if (/\b(comecar de novo|limpar|recomecar)\b/.test(s)) o.zera = true;
    if (/\b(qualquer|todos os tipos|tanto faz)\b/.test(s)) o.livre = true;
    o.s = s; return o;
  }
  /* mostra modelos diferentes antes de repetir o mesmo em outra cor */
  const varia = ps => { const v = new Set(), a = [], b = []; ps.forEach(p => { const k = p.tipo + p.v; v.has(k) ? b.push(p) : (v.add(k), a.push(p)); }); return [...a, ...b]; };
  const vs = PRODUTOS.map(p => p.v).sort((a, b) => a - b), TETO = `Até R$ ${Math.ceil(vs[vs.length >> 1] / 10) * 10}`;   // valor do meio da loja
  const existe = t => PRODUTOS.some(p => p.tipo === t);
  function simples(t){
    const o = entende(t);
    if (o.zera) { mem = {n: null, max: null, tipo: "", cena: "", vistos: []}; return {texto: "Combinado, do zero. Para qual número você quer?", chips: ["37", "39", "41", "Não sei meu número"]}; }
    if (/\b(nao sei|qual|descobrir|medir|medida)\b.*\b(numero|tamanho|pe)\b/.test(o.s) && !o.n) return {texto: "Pise numa folha com o calcanhar na parede, marque a ponta do dedo maior e meça.\n\nDepois me escreva assim: 25 cm.", chips: []};
    const achou = PRODUTOS.find(p => limpa(p.nome).length > 2 && new RegExp(`\\b${limpa(p.nome).replace(/[^a-z0-9 ]/g, ".")}\\b`).test(o.s)) || PRODUTOS.find(p => o.s.includes(cod(p).toLowerCase()));
    if (o.n) mem.n = o.n; if (o.max) mem.max = o.max; if (o.livre) mem.tipo = "";
    if (o.tipo) { const novo = existe(o.tipo) ? o.tipo : o.tipo === "Corrida" && existe("Esportivo") ? "Esportivo" : ""; if (novo !== mem.tipo) mem.vistos = []; mem.tipo = novo; }
    const c = o.presente ? "Para acertar no presente" : /entrevista/.test(o.s) ? "Para chegar bem na entrevista" : /trabalh/.test(o.s) ? "Para o trabalho" : o.tipo === "Infantil" ? "Para a criança" : o.tipo === "Corrida" ? "Para o treino" : ""; if (c) mem.cena = c;
    if (achou) return {texto: mem.n ? (tem(achou, mem.n) ? `O ${achou.nome} tem no ${mem.n}. A loja confirma o par antes de você pagar.` : (mem.n >= achou.num[0] && mem.n <= achou.num[1] ? `O ${achou.nome} está esgotado no ${mem.n}. Posso mostrar parecidos no seu número.` : `O ${achou.nome} não vem no ${mem.n}. Ele vai do ${achou.num[0]} ao ${achou.num[1]}.`)) : `Este é o ${achou.nome}. Que número você usa?`, produtos: [achou], chips: mem.n ? ["Ver outros parecidos"] : ["37", "39", "41"]};
    const sig = o.s.match(/[a-z0-9]{5,}/g) || [], outra = !FALAS.some(([r]) => r.test(o.s)) && R.find(x => { const q = limpa(x.a).match(/[a-z0-9]{5,}/g) || []; return q.length && q.filter(k => sig.includes(k)).length >= Math.min(2, q.length); });
    if (outra) return {texto: outra.r, chips: ["Ver opções para mim"]};
    const pediu = o.n || o.max || o.tipo || o.ordem || o.outros || o.presente || o.livre, fl = FALAS.find(([r, , se]) => r.test(o.s) && (!se || se()));
    if (fl) { const a = fl[1](); if (!(a.segue && pediu)) return {chips: ["Ver opções para mim"], ...a}; o.antes = a.texto.split(". ")[0] + "."; }
    const ver = /\b(ver|mostr\w*|quero|tem|sugest\w*|indica\w*|recomenda\w*|tenis|sapato)\b/.test(o.s);
    if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|opa)\b/.test(o.s) && !pediu) return {texto: "Oi! Me conta: que número você usa e para que é o tênis?", chips: ["É para trabalhar", "É presente", "É para criança"]};
    if (/\b(obrigad\w*|valeu|brigad\w*)\b/.test(o.s) && !pediu) return {texto: "Eu que agradeço. Se bater dúvida, estou aqui."};
    if (!pediu && !ver) return {texto: "Essa eu não sei responder direito, e não vou chutar. Me diga seu número e até quanto quer gastar, ou fale com a loja.", zap: `Oi! Tenho uma dúvida: ${t}`, zapTexto: "Perguntar à loja", chips: ["Ver opções para mim"]};
    if (o.presente && !mem.n) return {texto: "Que presente bom. Quem ganha usa que número?\n\nSe não souber sem estragar a surpresa, olhe a etiqueta na língua de um tênis que a pessoa já usa.", chips: ["37", "39", "41"]};
    if (!mem.n) return {texto: (o.antes ? o.antes + " " : "") + (mem.tipo === "Infantil" ? "Que número a criança usa? Se não souber, meça o pé e me diga em centímetros." : "Boa. Que número você usa?"), chips: mem.tipo === "Infantil" ? ["22", "26", "30", "Não sei o número"] : ["37", "39", "41", "Não sei meu número"]};

    let base = PRODUTOS.filter(p => tem(p, mem.n)); if (mem.n <= 33) mem.tipo = mem.tipo === "Infantil" ? "Infantil" : "";
    const noTipo = mem.tipo ? base.filter(p => p.tipo === mem.tipo) : base, cabe = noTipo.filter(p => !mem.max || p.v <= mem.max);
    const abre = [o.antes, o.cm ? `${o.cm} cm dá mais ou menos ${mem.n}.` : ""].filter(Boolean).join(" ");
    const avisa = `Oi! Procurei no site e não achei: tênis${mem.tipo ? " " + mem.tipo.toLowerCase() : ""} número ${mem.n}${mem.max ? `, até R$ ${mem.max}` : ""}. Se chegar, me avise.`;
    if (!base.length) return {texto: `${abre} Hoje não tem nenhum modelo no ${mem.n}. Quer que a loja te avise quando chegar?`.trim(), zap: avisa, zapTexto: "Avise quando chegar", chips: []};
    const ord = [...cabe].sort((a, b) => o.ordem || !mem.max ? a.v - b.v : b.v - a.v), novos = ord.filter(p => !mem.vistos.includes(p.id)), usa = varia(o.outros ? novos : ord).slice(0, 3);
    if (!usa.length) {
      if (cabe.length) return {texto: "Esses são todos que combinam com o que você pediu. Posso abrir o valor ou o tipo, se quiser.", chips: ["Qualquer tipo"], zap: avisa, zapTexto: "Pedir outro modelo"};
      const perto = [...(noTipo.length ? noTipo : base)].sort((a, b) => a.v - b.v).slice(0, 2);
      return {texto: `${abre} ${mem.max ? `Até ${brl(mem.max)} não tem${mem.tipo ? " " + mem.tipo.toLowerCase() : ""} no ${mem.n}.` : `Não tem ${mem.tipo.toLowerCase()} no ${mem.n}.`} O mais perto é ${perto.length > 1 ? "isto aqui" : "este"}.`.trim(), produtos: perto, zap: avisa, zapTexto: "Avise quando chegar", chips: mem.tipo ? ["Qualquer tipo"] : []};
    }
    const cena = mem.cena || "Para você", q = Number((o.s.match(/\b(\d)\s*pares\b/) || [])[1]) || 0, leva = q >= ds.apartir && ds.porPar ? ` Com ${q} pares, cada um sai ${brl(ds.porPar)} mais barato${LOJA.gratis && q >= LOJA.gratis ? " e a entrega em ${LOJA.cidade} é grátis" : ""}.` : "";
    return {texto: `${abre} ${cena}, no ${mem.n}${mem.max ? `, até ${brl(mem.max)}` : ""}: ${usa.length === 1 ? "achei este" : `separei ${usa.length}`}.${leva} Toque no que chamar sua atenção.`.trim(), produtos: usa, chips: [...(novos.length > usa.length || o.outros ? ["Ver outros"] : []), ...(mem.max ? [] : [TETO]), "Como é a entrega?"]};
  }

  /* ---------- I.A. completa ---------- */
  async function claude(){
    const r = await fetch(VENDEDORA.ia, {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({mensagens: hist.slice(-11), numero: mem.n}), signal: AbortSignal.timeout(25000)});
    if (!r.ok) throw new Error(r.status); const d = await r.json();
    if (valido(d.numero)) mem.n = d.numero;
    return {texto: String(d.texto).slice(0, 700), produtos: (d.produtos || []).map(achar).filter(Boolean).slice(0, 3), chips: (d.sugestoes || []).slice(0, 3).map(s => String(s).slice(0, 40)), zap: d.falar_com_loja ? "Oi! Vim pelo site e quero ajuda." : ""};
  }
  async function envia(t){
    t = t.trim(); if (!t || ocupada) return; ocupada = true; inp.value = ""; chat.querySelectorAll(".ias").forEach(e => e.remove()); fala(t, "c"); hist.push({role: "user", content: t});
    let r; if (VENDEDORA.ia) { const m = fala("Procurando...", "l p"); try { r = await claude(); } catch { r = simples(t); } m.remove(); } else r = simples(t);
    hist.push({role: "assistant", content: r.texto}); mostra(r); ocupada = false;
  }
  f.onsubmit = e => { e.preventDefault(); envia(inp.value); };
  bt.onclick = () => {
    if (!chat.children.length) { mem.n = numero; mostra({texto: numero ? `Oi! Vi que você está no ${numero}. Me conta para que é o tênis, e eu separo até 3 para você.` : "Oi! Me conta o momento, o número e até quanto quer gastar. Eu separo até 3 para você.", chips: ["É para trabalhar", "É presente", "É para criança", ...(numero ? [TETO] : ["Não sei meu número"])]}); }
    dlg.showModal(); if (innerWidth > 700) inp.focus(); else x.focus();
  };
  window.vendedora = {simples, entende, zera: () => { mem = {n: null, max: null, tipo: "", cena: "", vistos: []}; }, mem: () => mem};
})();
