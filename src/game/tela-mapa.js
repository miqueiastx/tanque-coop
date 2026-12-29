// ============================================================================
// MAPA DE FASES (tela "Escolha a fase", v0.31.0): pintura de tela cheia, marcadores pequenos em
// cima da estrada e um rodapé discreto. Pinturas, marcadores, medidas e cores: data/mapa-fases.js.
// v0.36.0: um canvas por pintura (as duas juntas passariam dos 4096 px de textura); só entram na tela as que aparecem.
// ============================================================================
import {
  diamante as desenharDiamante, fonteCss, estrela, forma,
  caminhoCirculo, caminhoRetanguloArredondado, preRenderizar, espessuraContorno
} from '../engine/desenho.js';
import { brilhosGema } from '../engine/gema.js';
import { imagem, soltarImagens } from '../engine/imagens.js';
import { formatar } from '../engine/matematica.js';
import { RoboMapa } from './robo-mapa.js';

const W = 1920, H = 1080;
export const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');   // 8420 -> 8.420

export class TelaMapa {
  constructor(hud) {
    this.h = hud;
    this.t = hud.t;
    this.cores = hud.cores;
    this.e = hud.estilo;
    this.centroIcone = { x: 0, y: 0 };
    this.mapaPronto = null;    // pinturas do mapa de fases na resolução da tela: um canvas para cada (feitos uma vez)
    this.robo = new RoboMapa();   // o robô do jogador andando pela estrada (v0.39.0)
    this.rolagem = null;       // rolagem horizontal do mapa de fases (px)
  }

  // Aberto pelo JOGAR: já na fase certa, sem rolar nem andar até lá.
  abrirMapa() { this.robo.chegar(); this.rolagem = this.mapaLivre = null; }

  diamante(ctx, x, y, r) { desenharDiamante(ctx, this.e, x, y, r * 2); }

  // "◆ 340" com o diamante desenhado; alinhamento 'left', 'right' ou 'center'.
  // Devolve o centro do ícone (o HUD usa para o "+N" voar até ele).
  saldo(ctx, valor, x, y, tam, alinhamento) {
    const h = this.h;
    ctx.font = fonteCss(this.e, tam, tam >= this.e.fonte.tamanhos.subtitulo);
    const s = String(valor);
    const w = ctx.measureText(s).width, r = tam * 0.45, esp = tam * 0.28;
    const total = r * 2 + esp + w;
    const x0 = alinhamento === 'right' ? x - total : (alinhamento === 'center' ? x - total / 2 : x);
    this.diamante(ctx, x0 + r, y, r);
    h.escrever(ctx, s, x0 + r * 2 + esp, y, tam, 'left', this.e.ui.diamante.claro);
    this.centroIcone.x = x0 + r; this.centroIcone.y = y;
    return this.centroIcone;
  }

  // Véu marrom por cima do jogo (atrás dos menus).
  veu(ctx, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = this.e.ui.cobrir;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------ mapa de fases
  // [{ arquivo, largura, x }]: um texto simples na ficha vale 1920 px; x = onde a pintura começa no mapa
  pinturasMapa(p) {
    if (this.pinturas) return this.pinturas;
    let x = 0;
    return (this.pinturas = p.f.mapaFases.pinturas.map((q) => { const o = { arquivo: q.arquivo || q, largura: q.largura || W, x }; x += o.largura; return o; }));
  }
  larguraMapa(p) { const l = this.pinturasMapa(p), u = l[l.length - 1]; return u.x + u.largura; }


  // Os canvases das pinturas, copiadas uma vez na resolução da tela. Até elas chegarem: null (só o céu).
  // Cada um começa e acaba num pixel inteiro da tela: é o que deixa a emenda sem linha em qualquer escala.
  pinturaMapa(p) {
    if (this.mapaPronto) return this.mapaPronto;
    const mf = p.f.mapaFases, l = this.pinturasMapa(p), ims = l.map((q) => imagem(q.arquivo)), k = this.ui.k, px = (v) => Math.round(v * k);
    if (ims.some((im) => !im.pronta && !im.erro)) return null;   // com erro: fica a cor do céu no lugar
    this.mapaPronto = ims.map((im, i) => preRenderizar(px(l[i].x + l[i].largura) - px(l[i].x), H * k, (g, w, h) => {
      g.imageSmoothingQuality = 'high';
      g.fillStyle = mf.ceu; g.fillRect(0, 0, w, h);
      if (im.pronta) g.drawImage(im.img, 0, 0, w, h);
    }, true));
    soltarImagens(l.map((q) => q.arquivo));   // já copiadas: a memória fica só com o canvas
    return this.mapaPronto;
  }

  mapaFases(ctx, p) {
    const t = this.t, m = p.menus, pr = p.progresso, ui = this.ui, mg = this.u.margem;
    const mf = p.f.mapaFases, ordem = p.f.ordemMapa, L = this.larguraMapa(p);
    const sel = Math.max(0, Math.min(m.fase, ordem.length - 1)), pos = (i) => mf.marcadores[ordem[i]];
    // mapa mais largo que a tela: rola até a fase escolhida, sem passar das bordas
    this.robo.andar(p, sel);
    if (this.mapaDe !== sel) { this.mapaDe = sel; this.mapaLivre = null; }   // toque: arrastado, fica onde o dedo deixou até escolher outra fase
    const alvo = this.mapaLivre ?? this.robo.camera(pos(sel).x - W / 2, L);   // sem perder o robô de vista
    this.rolagem = this.rolagem === null ? alvo : this.rolagem + (alvo - this.rolagem) * 0.18;
    const k = ui.k, desliza = Math.round(this.rolagem * k), ox = -desliza / k;   // pixels inteiros da tela

    const pintura = this.pinturaMapa(p);
    if (pintura) this.pinturasMapa(p).forEach((q, i) => {
      const c = pintura[i], x = Math.round(q.x * k) - desliza;
      if (x < W * k && x + c.width > 0) ctx.drawImage(c, x / k, 0, c.width / k, H);
    });
    else { ctx.fillStyle = mf.ceu; ctx.fillRect(0, 0, W, H); }

    for (let i = 0; i < ordem.length; i++) { const r = mf.marcador.raio, x = pos(i).x + ox; if (x > 0 && x < W) ui.zonaBotao(x, pos(i).y, r * 2, r * 2, { foco: i === sel, escolher: () => { m.fase = i; } }); }
    this.robo.linhas(ctx, (id) => this.faseAberta(p, id), sel, ox);
    for (let i = 0; i < ordem.length; i++) if (i !== sel) this.marcador(ctx, p, i, pos(i).x + ox, pos(i).y, false);
    this.marcador(ctx, p, sel, pos(sel).x + ox, pos(sel).y, true);
    this.robo.desenhar(ctx, p, ox, (m) => this.morroMapa(ctx, p, m, desliza));

    // cabeçalho: título com sombra suave e pílula pequena de diamantes
    const tt = mf.titulo.tamanho;
    ui.colar(ctx, ui.peca('mapa-titulo', ui.largura(t.escolhaFase, tt) + 4, tt * 1.4, 16, (g) => {
      g.shadowColor = 'rgba(40, 22, 10, 0.75)'; g.shadowBlur = 10 * ui.k; g.shadowOffsetY = 3 * ui.k;
      ui.escrita(g, t.escolhaFase, 0, tt * 0.7, tt, '#fff6dc', null, 'left');
      ui.escrita(g, t.escolhaFase, 0, tt * 0.7, tt, '#fff6dc', null, 'left');
    }), mg.x, mg.y - tt * 0.06);
    if (pr) this.pilulaMapa(ctx, pr.diamantes, W - mg.x, mg.y, mf.diamantes);
    if (this.rolagem > 4) ui.icone(ctx, 'voltar', mg.x + 30, 600, 30);
    if (this.rolagem < L - W - 4) ui.icone(ctx, 'proximo', W - mg.x - 30, 600, 30);
    for (const s of [-1, 1]) if (s < 0 ? this.rolagem > 4 : this.rolagem < L - W - 4) ui.zonaBotao(s < 0 ? mg.x + 30 : W - mg.x - 30, 600, 90, 90, { fazer: () => this.arrastarMapa(p, s * W * 0.6) });
    this.rodapeMapa(ctx, p, sel);
    this.h.avisoProgresso(ctx, p, mg.y + 86);
  }

  arrastarMapa(p, dx) { const L = this.larguraMapa(p); this.rolagem = this.mapaLivre = Math.max(0, Math.min(L - W, (this.rolagem || 0) + dx)); }

  // O morro que passa na frente da estrada, copiado da pintura por cima do robô (cada um recortado uma vez).
  morroMapa(ctx, p, m, desliza) {
    const pintura = this.mapaPronto, k = this.ui.k;
    if (!pintura) return;
    if (this.morrosDe !== pintura) { this.morrosDe = pintura; this.morros = new Map(); }
    let c = this.morros.get(m);
    if (!c) {
      const xs = m.pol.map((q) => q[0] * k), ys = m.pol.map((q) => q[1] * k), x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys)), i = this.pinturasMapa(p).findIndex((q) => m.pol[0][0] < q.x + q.largura);
      const t = preRenderizar(Math.ceil(Math.max(...xs)) - x0, Math.ceil(Math.max(...ys)) - y0, (g) => {
        g.beginPath(); xs.forEach((x, j) => g.lineTo(x - x0, ys[j] - y0)); g.clip();
        g.drawImage(pintura[i], Math.round(this.pinturasMapa(p)[i].x * k) - x0, -y0);
      });
      this.morros.set(m, c = { t, x0, y0 });
    }
    ctx.drawImage(c.t, (c.x0 - desliza) / k, c.y0 / k, c.t.width / k, c.t.height / k);
  }

  pilulaMapa(ctx, valor, xd, y, c) {
    const ui = this.ui, s = milhar(valor), h = c.altura, w = ui.largura(s, c.tamanho) + h * 1.5;
    ui.colar(ctx, ui.peca('mapa-pilula|' + s, w, h, 2, (g) => {
      caminhoRetanguloArredondado(g, 0, 0, w, h, h / 2); g.fillStyle = c.fundo; g.fill();
      desenharDiamante(g, this.e, h * 0.6, h / 2, h * 0.56);
      ui.escrita(g, s, w - h * 0.42, h / 2 + 2, c.tamanho, '#fff6dc', null, 'right');
    }), xd - w, y);
    brilhosGema(ctx, this.e, xd - w + h * 0.6, y + h / 2, h * 0.56);
  }

  // Marcador redondo com o número ou o cadeado; estrelas embaixo só nas fases vencidas. O escolhido
  // é maior, com anel branco, brilho e uma pulsação leve.
  marcador(ctx, p, i, x, y, foco) {
    const mf = p.f.mapaFases, M = mf.marcador, C = mf.cores, pr = p.progresso, e = this.e, ui = this.ui;
    const id = p.f.ordemMapa[i], aberta = this.faseAberta(p, id), n = pr && pr.concluida(id) ? pr.registro(id).estrelas || 0 : -1;
    const r = foco ? M.raioEscolhido : M.raio, m = r + M.anel + M.brilho, K = e.paleta.contorno;
    const peca = ui.peca('marcador|' + i + '|' + foco + '|' + aberta, m * 2, m * 2, 0, (g) => {
      if (foco) {
        const gr = g.createRadialGradient(m, m, r, m, m, m);
        gr.addColorStop(0, 'rgba(' + C.brilho + ',0.75)'); gr.addColorStop(1, 'rgba(' + C.brilho + ',0)');
        g.fillStyle = gr; g.fillRect(0, 0, m * 2, m * 2);
        caminhoCirculo(g, m, m, r + M.anel); g.fillStyle = C.anel; g.fill();
      }
      caminhoCirculo(g, m, m, r - 2); g.fillStyle = !aberta ? C.bloqueado : foco ? C.escolhido : C.normal; g.fill();
      g.lineWidth = 4; g.strokeStyle = K; g.stroke();
      if (aberta) ui.escrita(g, String(i + 1), m, m + 2, r * 1.1, C.numero, null);
      else {   // cadeado de uma cor só (o do selo é claro, para fundo escuro)
        const s = r * 0.36; g.strokeStyle = g.fillStyle = C.numero; g.lineWidth = s * 0.42;
        g.beginPath(); g.arc(m, m - s * 0.35, s * 0.62, Math.PI, 0); g.lineTo(m + s * 0.62, m); g.moveTo(m - s * 0.62, m - s * 0.35); g.lineTo(m - s * 0.62, m); g.stroke();
        caminhoRetanguloArredondado(g, m - s, m - s * 0.1, s * 2, s * 1.5, s * 0.28); g.fill();
      }
    });
    ui.colar(ctx, peca, x - m, y - m, foco ? 1 + M.pulso * Math.sin(p.tempo * 4) : 1);
    if (n >= 0) {
      const s = 13, w = s * 7;
      ui.colar(ctx, ui.peca('marcador-estrelas|' + n, w, s * 2, 4, (g) => {
        for (let k = 0; k < 3; k++) estrela(g, e, w / 2 + (k - 1) * s * 2.2, s, s, k < n);
      }), x - w / 2, y + r + (foco ? M.anel : 0) + 6);
    }
    // selo da fase bônus "Defenda a Base": só na fase escolhida (com cadeado até as 3 estrelas)
    if (foco && aberta && p.f.bonusDaFase[id]) {
      const livre = !pr || pr.bonusLiberado(id), s = 17;
      ui.colar(ctx, ui.peca('marcador-bonus|' + livre, s * 3.4, s * 3.4, 0, (g) => this.seloBonus(g, s * 1.5, s * 1.5, s, livre)), x + r + 14, y - r - 12);
    }
  }
  // Pode ser jogada por este mapa? ("em breve" nunca pode)
  faseAberta(p, id) { return !p.f.mapaFases.emBreve.includes(id) && (!p.progresso || p.progresso.liberada(id)) && !p.faltaNaFase(id); }
  // Fase com o campo "exige": o que falta para entrar, nesta ordem: 'fase' (vencer a anterior), 'veiculo', 'melhoria' ou null
  compraDaFase(p, id) {
    if (p.f.mapaFases.emBreve.includes(id) || !p.progresso || !p.f.fases[id] || !p.f.fases[id].exige) return null;
    return p.progresso.liberada(id) ? p.faltaNaFase(id) : 'fase';
  }
  textoFalta(p, id, falta) { return formatar(this.t.faseFalta[falta], { n: p.f.ordemFases.indexOf(id) }); }

  // Selo redondo da fase bônus "Defenda a Base": forte laranja (liberada) ou cinza com cadeado.
  seloBonus(ctx, x, y, s, livre) {
    const e = this.e;
    forma(ctx, () => caminhoCirculo(ctx, x, y, s), {
      cor: livre ? '#ff9b2e' : '#a89a8a', sombra: 'rgba(78,48,32,0.35)', deslocamento: s * 0.16,
      contorno: e.paleta.contorno, espessura: espessuraContorno(e, s * 2)
    });
    this.ui.iconeContornado(ctx, 'forte', x, y + s * 0.05, s * 0.58, livre ? '#fff6dc' : '#ded4c6', 3);
    if (!livre) this.cadeado(ctx, x + s * 0.72, y + s * 0.62, s * 0.42);
  }

  cadeado(ctx, x, y, s) {
    const e = this.e;
    ctx.beginPath();
    ctx.arc(x, y - s * 0.3, s * 0.5, Math.PI, 0);
    ctx.lineWidth = s * 0.3;
    ctx.strokeStyle = e.paleta.contorno;
    ctx.stroke();
    forma(ctx, () => caminhoRetanguloArredondado(ctx, x - s * 0.8, y - s * 0.35, s * 1.6, s * 1.2, s * 0.25), {
      cor: '#8e8070', contorno: e.paleta.contorno, espessura: 4
    });
    caminhoCirculo(ctx, x, y + s * 0.2, s * 0.18);
    ctx.fillStyle = e.paleta.contorno;
    ctx.fill();
  }

  // Rodapé: nome da fase, uma linha de informações e, à direita, só os botões que valem agora.
  rodapeMapa(ctx, p, i) {
    const mf = p.f.mapaFases, R = mf.rodape, t = this.t, ui = this.ui, pr = p.progresso, mg = this.u.margem;
    const id = p.f.ordemMapa[i], aberta = this.faseAberta(p, id), breve = mf.emBreve.includes(id), compra = this.compraDaFase(p, id);
    const chave = 'mapa-rodape|' + R.altura;
    ctx.drawImage(ui.peca(chave, 4, R.altura, 0, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, R.altura);
      for (const [q, a] of [[0, 0], [0.3, 0.42], [0.62, 0.82], [1, 1]]) gr.addColorStop(q, 'rgba(' + R.cor + ',' + a * R.forca + ')');
      g.fillStyle = gr; g.fillRect(0, 0, 4, R.altura);
    }).c, 0, H - R.altura, W, R.altura);

    const bonus = aberta && p.f.bonusDaFase[id] && (!pr || pr.bonusLiberado(id)), botoes = [];
    if (aberta) botoes.push(['A', t.dicas.jogar]); else if (compra) botoes.push(['A', compra === 'fase' ? t.dicas.irFase : t.dicas.garagem]);
    if (bonus) botoes.push(['Y', t.dicas.bonusCurto]);
    if (!breve) botoes.push(['X', t.dicas.semFim]);
    botoes.push(['B', t.dicas.voltar]);
    const xb = ui.dicas(ctx, botoes, W, { direita: mg.x, y: R.linha.y, limpa: R.botoes, comA: true });

    ui.texto(ctx, p.f.fases[id].nome, mg.x, R.nome.y, R.nome.tamanho, { alinhar: 'left', cor: '#fff6dc', contorno: null });
    const itens = breve ? [{ texto: t.emBreve }] : !aberta ? [{ texto: compra ? this.textoFalta(p, id, compra) : t.faseBloqueadaDica }] : this.itensRodape(p, id);
    this.linhaRodape(ctx, itens, mg.x, xb - R.linha.espaco, R);
  }

  // Informações da fase aberta. corta: ordem em que o item sai quando a linha não cabe (1 = primeiro).
  itensRodape(p, id) {
    const t = this.t, pr = p.progresso, R = p.f.mapaFases.rodape, fase = p.f.fases[id], reg = pr ? pr.registro(id) : null, l = [];
    const ultima = fase.ondas[fase.ondas.length - 1], chefe = ultima && ultima.chefe, faixa = p.faixaPoderFase(fase), premio = fase.recompensa && fase.recompensa.diamantes;
    if (chefe) { const n = p.f.chefes[chefe].nome; l.push({ texto: t.mapaChefe, valor: n[0] + n.slice(1).toLowerCase(), corta: 3 }); }
    if (faixa) l.push({ texto: t.mapaPoder, valor: String(fase.poderRecomendado), cor: R.poder[faixa] });
    if (reg && reg.melhorPontos) l.push({ texto: t.mapaRecorde, valor: milhar(reg.melhorPontos), cor: R.linha.destaque, corta: 2 });
    if (premio) {
      const v = pr && pr.concluida(id) ? Math.round(premio * (fase.recompensa.repetida ?? p.f.ajustes.progresso.bonusRepetido)) : premio;
      l.push({ texto: t.mapaPremio, valor: milhar(v), icone: 'diamante', corta: 1 });
    }
    const metas = pr ? pr.metas(id) : [], crit = p.f.ajustes.progresso.estrelas, falta = crit.findIndex((c, k) => !metas[k]);
    if (falta < 0) l.push({ icone: 'estrela', texto: '', valor: formatar(t.mapaTodas, { n: crit.length }), cor: R.linha.destaque });
    else { const s = crit[falta].texto; l.push({ texto: t.mapaFalta, icone: 'estrela', valor: s[0].toLowerCase() + s.slice(1) }); }
    return l;
  }

  linhaRodape(ctx, itens, x0, x1, R) {
    const ui = this.ui, L = R.linha, tam = Math.max(L.tamanho, ui.minimo), meio = tam * 0.34, fonte = fonteCss(this.e, tam);   // meio = espaço entre as palavras
    const lt = (s) => { ui.medidor.font = fonte; return ui.medidor.measureText(s).width; };
    const larg = (o) => (o.texto ? lt(o.texto) : 0) + (o.icone ? tam * 1.05 : 0) + (o.valor ? lt(o.valor) : 0) + meio * ((o.texto ? 1 : 0) + (o.icone ? 1 : 0) + (o.valor ? 1 : 0) - 1);
    const total = (l) => l.reduce((s, o) => s + larg(o), 0) + L.espaco * (l.length - 1);
    let l = itens;
    for (const c of [1, 2, 3]) if (total(l) > x1 - x0) l = l.filter((o) => o.corta !== c);
    this.sobraRodape = x1 - x0 - total(l);   // px livres (conferido nos testes: nunca negativo)
    const w = total(l), chave = 'mapa-linha|' + l.map((o) => [o.texto, o.valor, o.cor, o.icone].join(',')).join('|');
    ui.colar(ctx, ui.peca(chave, w, tam * 1.5, 4, (g) => {
      let x = 0; const y = tam * 0.75, poe = (s, cor) => { g.font = fonte; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = cor; g.fillText(s, x, y + 1); x += lt(s) + meio; };
      for (const o of l) {
        if (o.texto) poe(o.texto, L.cor);
        if (o.icone) { if (o.icone === 'diamante') desenharDiamante(g, this.e, x + tam * 0.52, y, tam * 0.9); else estrela(g, this.e, x + tam * 0.52, y - 1, tam * 0.5, true); x += tam * 1.05 + meio; }
        if (o.valor) poe(o.valor, o.cor || L.cor);
        x += L.espaco - meio;
      }
    }), x0, L.y - tam * 0.75);
  }
}
