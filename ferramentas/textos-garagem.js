// ============================================================================
// CONFERIR TEXTOS DA GARAGEM (v0.18.2) — desenha de verdade cada tela da garagem e mede cada
// texto contra a caixa em que ele foi pintado. Página: ferramentas/textos-garagem.html.
//   Dentro de uma peça (cartão, painel, botão, balão): não pode passar da borda da peça.
//   Solto na tela: dentro do painel que está embaixo dele ou, sem painel, da margem da TV.
//   Letra menor que layout.textoMinimo (data/garagem.js) também é acusada.
// Usa um progresso à parte (outra chave, apagada no fim): o save do jogador não é tocado.
// ============================================================================
const CHAVE = 'tanqueCoop.conferirTextos', MARGEM_TV = 40, W = 1920;

export async function conferir(p, raiz = '/') {
  const imp = (c) => p.f && import(raiz + c);
  const { criarProgressoJogo } = await imp('src/game/progresso-jogo.js'), { opcoesEquipamentos, encaixesDe } = await imp('src/game/equipar.js');
  localStorage.removeItem(CHAVE);
  const f = p.f, pr = criarProgressoJogo(f.ordemFases || [], { tanqueInicial: f.partida.tanque, droneInicial: f.partida.drone, equipamentos: opcoesEquipamentos(f), chave: CHAVE });
  const ui = p.hud.telas.ui, G = p.menus.garagem, guarda = { pr: p.progresso, estado: p.estado, atualizar: p.atualizar, desenhar: p.desenhar, aurora: f.ui.aurora.guia, atual: p.guia.atual };
  const minimo = f.garagem.layout.textoMinimo, problemas = new Map(), pilha = [];
  let onde = '', telas = 0, textos = 0, paineis = [], faixas = [];
  const acusar = (s, motivo) => { const k = '"' + s + '" ' + motivo; if (!problemas.has(k)) problemas.set(k, onde); };
  const orig = { peca: ui.peca, escrita: ui.escrita, texto: ui.texto, painel: ui.painel, balao: ui.balao, faixa: ui.faixa };
  const caixaTexto = (x, larg, al) => (al === 'center' ? [x - larg / 2, x + larg / 2] : al === 'right' ? [x - larg, x] : [x, x + larg]);

  ui.peca = function (chave, w, h, m, fn) { return orig.peca.call(this, chave, w, h, m, (g) => { pilha.push({ chave, w, h }); try { fn(g); } finally { pilha.pop(); } }); };
  ui.escrita = function (g, s, x, y, tam, cor, ct, al = 'center', gr) {
    const c = pilha[pilha.length - 1];
    if (c && !c.chave.startsWith('t|')) {
      textos++;
      const [a, b] = caixaTexto(x, this.largura(String(s), tam), al), t = c.chave.split('|')[0];
      if (a < 6 || b > c.w - 6) acusar(s, 'sai ' + Math.ceil(Math.max(6 - a, b - c.w + 6)) + ' px da caixa (' + t + ', ' + Math.round(c.w) + ' px)');
      if (y - tam * 0.45 < 0 || y + tam * 0.45 > c.h) acusar(s, 'sai da caixa na vertical (' + t + ')');
      if (tam < minimo && String(s).length > 2) acusar(s, 'com letra ' + tam + ' (mínimo ' + minimo + ')');
    }
    return orig.escrita.call(this, g, s, x, y, tam, cor, ct, al, gr);
  };
  ui.painel = function (ctx, x, y, w, h, ...r) { paineis.push({ x, y, w, h }); return orig.painel.call(this, ctx, x, y, w, h, ...r); };
  ui.texto = function (ctx, s, x, y, tam, op = {}) {
    textos++;
    const [a, b] = caixaTexto(x, this.largura(String(s), tam), op.alinhar || 'center'), q = paineis.slice().reverse().find((k) => (a + b) / 2 > k.x && (a + b) / 2 < k.x + k.w && y > k.y && y < k.y + k.h + 40);
    const e = q ? q.x + 10 : MARGEM_TV, d = q ? q.x + q.w - 10 : W - MARGEM_TV;
    if (a < e || b > d) acusar(s, 'sai ' + Math.ceil(Math.max(e - a, b - d)) + ' px ' + (q ? 'do painel' : 'da margem da TV'));
    if (q && y + tam * 0.5 > q.y + q.h - 6) acusar(s, 'passa do pé do painel');
    if (tam < minimo) acusar(s, 'com letra ' + tam + ' (mínimo ' + minimo + ')');
    return orig.texto.call(this, ctx, s, x, y, tam, op);
  };
  ui.faixa = function (ctx, s, x, y, tam, cor, icone) {
    const w = orig.faixa.call(this, ctx, s, x, y, tam, cor, icone);
    faixas.push({ x: x - w / 2, y: y - tam * 0.82, w, h: tam * 1.65, s });
    if (x - w / 2 < MARGEM_TV || x + w / 2 > W - MARGEM_TV) acusar(s, 'faixa sai da margem da TV');
    return w;
  };
  // balão: longe dos painéis dos lados e dentro da tela
  ui.balao = function (ctx, im, s, x, y, cfg, lado, u) {
    const l = this.quebrar(s, cfg.tamanho, cfg.larguraTexto), w = Math.max(...l.map((q) => this.largura(q, cfg.tamanho))) + 64, h = l.length * cfg.tamanho * 1.28 + 46;
    const meia = cfg.altura * 0.62, a = lado === 'esquerda' ? x - meia - w : x + meia, b = a + w;
    for (const q of paineis) if (a < q.x + q.w && b > q.x && y - h / 2 < q.y + q.h && y + h / 2 > q.y) acusar(s, 'balão por cima de um painel');
    for (const q of faixas) if (a < q.x + q.w && b > q.x && y - h / 2 < q.y + q.h && y + h / 2 > q.y) acusar(s, 'balão por cima do título "' + q.s + '"');
    if (y - h / 2 < 6) acusar(s, 'balão sai por cima da tela');
    return orig.balao.call(this, ctx, im, s, x, y, cfg, lado, u);
  };

  const ctx = p.tela.ctx, espera = () => new Promise((r) => setTimeout(r, 0));
  const mostrar = async (nome) => {
    onde = nome; paineis = []; faixas = []; telas++;
    G.tFala = -1; G.falaAntes = undefined; G.saldoT = 1; G.saldoMostrado = pr.diamantes; G.gasto = null; G.festa = null; G.tTroca = Infinity;
    G.desenhar(ctx, p, p.hud.telas);
    if (telas % 25 === 0) await espera();
  };
  try {
    p.atualizar = () => {}; p.desenhar = () => {};
    p.progresso = pr; p.estado = 'garagem'; p.guia.atual = null;
    const eq = pr.equipamentos, pecas = Object.keys(f.equipamentos);
    G.abrir(p);
    // confirmações, avisos e compras (cada nome que existe)
    const t = f.textos, frase = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
    for (const aurora of [true, false]) {
      f.ui.aurora.guia = aurora;
      const pgs = G.paginas(p);
      for (let i = 0; i < pgs.length; i++) {
        const id = pgs[i], fi = G.fichaPagina(p, id), dr = G.ehDroneId(p, id), nome = fi.garagem.nome + (aurora ? '' : ' (sem Aurora)');
        G.pagina = i; G.alerta = null; G.avisoTempo = 0;
        for (const rico of [false, true]) {
          if (rico && pr.diamantes < 1) pr.registrarBonus({ faseId: f.ordemFases[0], diamantes: 99999 });   // só na chave à parte
          G.modo = 'pagina'; await mostrar(nome + ', página');
        }
        if (aurora) {
          for (const s of [frase(dr ? t.garagemDroneEmUso : t.garagemSelecionadoAviso, { nome: fi.garagem.nome }), frase(dr ? t.garagemDroneComprado : t.garagemComprado, { nome: fi.garagem.nome }), frase(t.garagemFaltamAviso, { n: 99999 })]) { G.aviso = s; G.avisoTempo = 1; await mostrar(nome + ', aviso'); }
          G.avisoTempo = 0;
          G.compra = { tipo: 'tanque', preco: fi.garagem.preco || 0, nome: fi.garagem.nome, drone: dr }; G.modo = 'confirmar'; G.modoAntes = 'pagina'; await mostrar(nome + ', confirmar');
          p.guia.atual = { tela: 'garagem', frase: (dr && t.guia.garagemDrone) || t.guia.garagem, t: 1, fim: 0 }; G.modo = 'pagina'; await mostrar(nome + ', 1ª visita'); ui.balao(ctx, null, p.guia.atual.frase, 1240, 222, { ...f.ui.aurora, ...f.ui.aurora.posicoes.garagem }, 'esquerda', 1); p.guia.atual = null;
        }
        // comprado: melhorias em todos os níveis
        const pos = G.possui; G.possui = () => true;
        G.modo = 'pagina'; await mostrar(nome + ', página comprada');
        const ms = G.linhas(p), niv = pr.niveis(id);
        G.modo = 'melhorias';
        for (let k = 0; k < ms.length; k++) for (let n = 0; n <= fi.garagem.melhorias[ms[k]].niveis.length; n++) {
          for (const m of ms) niv[m] = n;
          G.focoLista = k; await mostrar(nome + ', ' + fi.garagem.melhorias[ms[k]].nome + ' nível ' + n);
        }
        for (const m of ms) niv[m] = 0;
        // encaixes e peças: comprar, equipar e melhorar em cada nível
        const encs = encaixesDe(f, id);
        for (let e = 0; e < encs.length; e++) {
          G.encFoco = e; G.modo = 'encaixes';
          eq.possuidos.length = 0; await mostrar(nome + ', encaixe ' + encs[e].id);
          const l = G.pecasDe(p, encs[e]), esc = pr.encaixes(id), antes = esc[encs[e].id];
          for (let q = 0; q < l.length; q++) {
            G.pecaFoco = q; G.modo = 'pecas';
            eq.possuidos.length = 0; await mostrar(nome + ', ' + encs[e].id + ' comprar ' + f.equipamentos[l[q]].nome);
            eq.possuidos.push(...pecas);
            for (let n = 0; n <= 5; n++) {
              eq.niveis[l[q]] = n; esc[encs[e].id] = l[q];
              await mostrar(nome + ', ' + encs[e].id + ' ' + f.equipamentos[l[q]].nome + ' nível ' + n);
              if (n === 0 || n === 5) { G.modo = 'encaixes'; await mostrar(nome + ', cartão ' + f.equipamentos[l[q]].nome); G.modo = 'pecas'; }
            }
            esc[encs[e].id] = antes; await mostrar(nome + ', ' + encs[e].id + ' equipar ' + f.equipamentos[l[q]].nome);
            eq.niveis[l[q]] = 0;
            if (aurora && i === (dr ? f.garagem.tanques.length : 0)) {
              G.compra = { tipo: 'peca', preco: 900, nome: f.equipamentos[l[q]].nome }; G.modoAntes = 'pecas'; G.modo = 'confirmar'; await mostrar('confirmar ' + G.compra.nome);
              for (const s of [t.garagemEquipado, t.garagemPecaComprada]) { G.aviso = frase(s, { nome: G.compra.nome }); G.avisoTempo = 1; G.modo = 'pecas'; await mostrar('aviso ' + G.compra.nome); }
              G.avisoTempo = 0;
            }
          }
        }
        G.possui = pos;
        if (Object.prototype.hasOwnProperty.call(G, 'possui')) delete G.possui;
      }
    }
  } finally {
    Object.assign(ui, orig); for (const k in orig) delete ui[k];
    f.ui.aurora.guia = guarda.aurora; p.progresso = guarda.pr; p.guia.atual = guarda.atual;
    p.atualizar = guarda.atualizar; p.desenhar = guarda.desenhar; delete p.atualizar; delete p.desenhar;
    G.abrir(p); p.estado = guarda.estado;
    localStorage.removeItem(CHAVE);
  }
  return { telas, textos, problemas: [...problemas].map(([k, v]) => k + ' — ' + v) };
}
