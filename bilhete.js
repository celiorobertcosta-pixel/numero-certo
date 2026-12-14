/* ===== BILHETE =====
   Desenha o pedido ou o convite do grupo em uma imagem. Tudo acontece no aparelho do cliente: nada é enviado para fora. */
window.Bilhete = (() => {
  const W = 1080, H = 1500, F = `${LOJA.fonte}, Arial, sans-serif`, M = 64;
  const carrega = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
  async function desenha({selo, titulo, foto, linhas, total, pe, codigo, nota}){
    const img = foto && await carrega(foto); try { await document.fonts.load(`900 60px ${LOJA.fonte}`); } catch {}
    const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = W; c.height = H;
    const esc = (t, px, y, o = {}) => { let s = o.s || 40; const w = o.w || 600, m = o.m || W - 2 * M - 120; do { x.font = `${w} ${s}px ${F}`; s -= 2; } while (x.measureText(t).width > m && s > 20); x.fillStyle = o.c || "#000"; x.textAlign = o.a || "left"; x.fillText(t, px, y); };
    const E = M + 60, D = W - M - 60, corte = H - 380;
    x.fillStyle = LOJA.cor; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff"; x.beginPath(); x.roundRect ? x.roundRect(M, M, W - 2 * M, H - 2 * M, 36) : x.rect(M, M, W - 2 * M, H - 2 * M); x.fill();
    x.fillStyle = LOJA.cor; for (const p of [M, W - M]) { x.beginPath(); x.arc(p, corte, 34, 0, 7); x.fill(); }
    x.strokeStyle = "#000"; x.lineWidth = 4; x.setLineDash([16, 14]); x.beginPath(); x.moveTo(M + 56, corte); x.lineTo(W - M - 56, corte); x.stroke(); x.setLineDash([]);
    esc(LOJA.nome, E, M + 92, {w: 900, s: 44, m: 420}); esc(selo, D, M + 90, {w: 700, s: 34, a: "right", m: 400, c: LOJA.corPapel});
    const alt = linhas.length > 3 ? 330 : 430, topo = M + 130;
    if (img) { const k = Math.min((D - E) / img.width, alt / img.height), w = img.width * k, h = img.height * k; x.globalCompositeOperation = "multiply"; x.drawImage(img, (W - w) / 2, topo + (alt - h) / 2, w, h); x.globalCompositeOperation = "source-over"; }
    let y = topo + alt + 86; esc(titulo, E, y, {w: 900, s: 74}); y += 28;
    for (const [a, b] of linhas) { y += 58; esc(a, E, y, {s: 38, w: b ? 500 : 600, m: b ? 600 : undefined}); if (b) esc(b, D, y, {s: 38, w: 800, a: "right", m: 250}); }
    if (total) { esc(total[0], E, corte - 46, {s: 42, w: 700, m: 320}); esc(total[1], D, corte - 42, {s: 76, w: 900, a: "right", m: 500}); }
    esc(pe, E, corte + 78, {s: 36, w: 500}); esc(codigo, E, corte + 182, {s: 104, w: 900}); esc(nota, E, corte + 246, {s: 34, w: 500, c: "#444"});
    return new Promise(r => c.toBlob(r, "image/jpeg", .9));
  }
  /* põe a imagem e o botão dentro de um elemento. Com menu de compartilhar, manda; sem ele, baixa */
  async function mostra(onde, dados, arquivo, texto){
    const b = await desenha(dados); if (!b || !onde.isConnected) return;
    const f = new File([b], arquivo + ".jpg", {type: "image/jpeg"}), u = URL.createObjectURL(b), i = new Image(), bt = document.createElement("button");
    let manda = false; try { manda = matchMedia("(pointer:coarse)").matches && !!navigator.canShare?.({files: [f]}); } catch {}
    const baixa = () => { const a = document.createElement("a"); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); avisar("Bilhete salvo. Agora é só mandar a foto"); };
    i.src = u; i.alt = `Bilhete ${dados.codigo}`; bt.type = "button"; bt.className = "bt b"; bt.textContent = manda ? "Mandar bilhete com foto" : "Baixar bilhete com foto";
    bt.onclick = async () => { if (!manda) return baixa(); try { await navigator.share({files: [f], text: texto}); } catch (e) { if (e.name !== "AbortError") baixa(); } };
    onde.replaceChildren(i, bt); onde.hidden = false;
  }
  return {mostra};
})();
