// ============================================================================
// CENAS (motor) — reproduz uma cena da história em "quadrinho animado":
// quadros em tela cheia com faixas de cinema, câmera lenta em cada quadro (zoom
// e deslizamento de um ponto inicial a um final), dissolve entre quadros, fala
// de cada quadro (arquivo de voz) com legenda numa faixa embaixo e o retrato de quem fala.
//
// O quadro avança sozinho quando a fala termina (mais um respiro) ou depois da
// duração mínima, o que vier por último. Na primeira vez a cena vai até o fim;
// depois disso (rec.podePular), A pula a cena inteira e a dica "A Pular" aparece.
//
// Tudo vem de fichas: a cena (data/historia/<id>.js), os personagens, os tempos
// e tamanhos (data/historia/reproducao.js), os arquivos processados
// (data/historia/arquivos.js) e os textos (data/textos.js). O motor não conhece
// nenhuma cena.
// ============================================================================
import { texto, fonteCss, caminhoRetanguloArredondado } from './desenho.js';
import { imagem } from './imagens.js';

const suave = (k) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, k)));
const misturar = (a, b, k) => a + (b - a) * k;

export class ReprodutorCena {
  // cena = ficha; rec = { arquivos, personagens, cfg, textos, estilo, sons, legendas, W, H, podePular,
  //   dica(botao, texto, posicao, alfa) = desenha a dica de botão no padrão dos menus }
  constructor(cena, rec) {
    this.cena = cena;
    this.r = rec;
    this.cfg = rec.cfg;
    this.estado = 'carregando';
    this.tGeral = 0;          // desde o começo da cena
    this.i = -1;              // quadro atual
    this.t = 0;               // tempo no quadro atual
    this.anterior = null;     // quadro saindo (dissolve): { q, t }
    this.fala = null;
    this.esperaSoltar = true; // o A que abriu a cena ainda pode estar apertado
    this.tFinal = 0;
    this.tSaida = 0;
    this.pulou = false;       // terminou porque pularam (não conta como assistida)
    // baixa tudo já (imagens e falas)
    for (const q of cena.quadros) {
      const u = this.urlQuadro(q);
      if (u) imagem(u);
      if (q.fala) rec.sons.carregarFala(this.urlFala(q));
    }
    for (const id in rec.personagens) for (const ex in rec.personagens[id].retratos || {}) { const u = this.urlRetrato(id, ex); if (u) imagem(u); }
  }

  urlQuadro(q) { const a = this.r.arquivos.quadros[q.imagem]; return a ? a.arquivo : null; }
  // { mp3: url, m4a: url } (o motor escolhe o formato que o navegador toca)
  urlFala(q) { const a = this.r.arquivos.falas[q.fala]; return a ? (a.arquivos || a.arquivo) : null; }
  // v0.14.1: um retrato por expressão (ficha do personagem: retratos { expressao: nome }); a fala
  // escolhe com "expressao"; sem ela (ou expressão sem retrato), vale a expressão padrão do personagem.
  urlRetrato(id, expressao) {
    const p = this.r.personagens[id], rs = p && p.retratos;
    if (!rs) return null;
    const a = this.r.arquivos.retratos[rs[expressao] || rs[p.expressao]];
    return a ? a.arquivo : null;
  }
  // Segundos desde que a fala do quadro atual começou (antes disso, negativo).
  tempoDeFala() { return this.t - this.cfg.atrasoFala; }
  // Quanto dura a fala do quadro (sem arquivo de voz: tempo de leitura da legenda).
  tempoFalando(q) { return this.duracaoFala(q) || Math.min(4, 0.055 * (q.legenda || '').length); }
  duracaoFala(q) { const a = q.fala ? this.r.arquivos.falas[q.fala] : null; return a ? a.duracao : 0; }

  // v0.32.0: fala sem voz: a legenda aparece sempre (mesmo desligada nas Opções), com tempo folgado para ler.
  leitura(q) { const L = this.cfg.leitura; return !q.fala && q.legenda ? L.base + L.porLetra * q.legenda.length : 0; }
  comLegenda(q) { return !!q.legenda && (this.r.legendas || !q.fala); }

  // Quanto o quadro fica na tela (sem contar o dissolve para o próximo).
  duracaoQuadro(q) {
    const c = this.cfg, fala = q.fala ? c.atrasoFala + this.duracaoFala(q) + c.respiro : q.legenda ? c.atrasoFala + this.leitura(q) : 0;
    return Math.max(q.duracaoMinima || c.duracaoMinima, fala);
  }

  get terminou() { return this.estado === 'fim'; }
  get quadro() { return this.i >= 0 ? this.cena.quadros[this.i] : null; }

  pronto() {
    for (const q of this.cena.quadros) {
      const u = this.urlQuadro(q);
      if (u) { const im = imagem(u); if (!im.pronta && !im.erro) return false; }
    }
    return true;
  }

  // ent = { segA }: A segurado por algum jogador neste passo.
  atualizar(dt, ent) {
    const c = this.cfg;
    this.tGeral += dt;
    if (this.pediuPular(ent, this.tGeral > c.travaPular) && this.estado !== 'saindo' && this.estado !== 'fim') { this.pular(); return; }
    switch (this.estado) {
      case 'carregando':
        if (this.pronto() || this.tGeral > c.esperarCarregar) this.proximo();
        break;
      case 'tocando': {
        this.t += dt;
        if (this.anterior) { this.anterior.t += dt; if (this.t >= c.transicao) this.anterior = null; }
        const q = this.quadro;
        if (q.fala && !this.fala && this.t >= c.atrasoFala) this.fala = this.r.sons.falar(this.urlFala(q));
        if (this.t >= this.duracaoQuadro(q)) this.proximo();
        break;
      }
      case 'final':
        this.tFinal += dt;
        if (this.anterior) this.anterior.t += dt;
        if (this.tFinal >= this.cena.tempoFinal || this.tFinal >= c.tempoFinal) this.estado = 'saindo';
        break;
      case 'saindo':
        this.tSaida += dt;
        if (this.anterior) this.anterior.t += dt;
        if (this.tSaida >= (this.pulou ? c.saidaPulando : c.saida)) { this.estado = 'fim'; this.r.sons.pararFalas(); }
        break;
    }
  }

  // A apertado agora (o A que abriu a cena precisa ser solto antes)?
  pediuPular(ent, liberado) {
    if (this.esperaSoltar) { if (!ent.segA) this.esperaSoltar = false; return false; }
    return !!this.r.podePular && liberado && ent.segA;
  }

  proximo() {
    if (this.fala) { this.fala.parar(); this.fala = null; }
    if (this.i >= 0) this.anterior = { q: this.quadro, t: this.t };
    if (this.i + 1 < this.cena.quadros.length) {
      this.i++;
      this.t = 0;
      this.estado = 'tocando';
    } else if (this.cena.final) {
      this.estado = 'final';
      this.tFinal = 0;
    } else {
      this.estado = 'saindo';
      this.tSaida = 0;
    }
  }

  pular() {
    this.pulou = true;
    this.r.sons.pararFalas();
    if (this.fala) { this.fala.parar(); this.fala = null; }
    this.estado = 'saindo';
    this.tSaida = 0;
  }

  // ------------------------------------------------------------------ desenho
  desenhar(ctx) {
    const { W, H } = this.r, c = this.cfg;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    // quadros (o que sai embaixo, o que entra por cima com transparência crescente)
    if (this.anterior) this.desenharQuadro(ctx, this.anterior.q, this.anterior.t, 1);
    const q0 = this.quadro;
    if (this.estado === 'tocando') this.desenharQuadro(ctx, q0, this.t, Math.min(1, this.t / c.transicao));
    else if (q0 && (!this.anterior || this.anterior.q !== q0)) this.desenharQuadro(ctx, q0, this.t, 1);
    // "Continua..." escurece o último quadro e aparece no meio
    if (this.estado === 'final' || (this.estado === 'saindo' && this.tFinal > 0)) {
      const k = suave(this.tFinal / c.transicao);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.75 * k) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = k;
      texto(ctx, this.r.estilo, this.cena.final, W / 2, H / 2, c.tamanhoFinal, { cor: this.r.estilo.ui.textoDestaque, titulo: true });
      ctx.globalAlpha = 1;
    }
    // faixas de cinema
    const fx = c.faixas * H * suave(this.tGeral / c.entrada);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, fx);
    ctx.fillRect(0, H - fx, W, fx);
    // legenda + retrato
    const q = this.quadro;
    if (q && this.estado === 'tocando' && this.comLegenda(q)) {
      const a = Math.min(1, Math.max(0, (this.t - c.atrasoFala * 0.5) / 0.3)) * Math.min(1, (this.duracaoQuadro(q) + c.transicao * 0.5 - this.t) / 0.3);
      if (a > 0) this.desenharLegenda(ctx, q, Math.min(1, a));
    } else if (q && this.estado === 'tocando' && q.quem && this.t > c.atrasoFala * 0.5) {
      this.desenharLegenda(ctx, q, 1, true);
    }
    this.desenharAjuda();
    // escurece no fim
    if (this.estado === 'saindo' || this.estado === 'fim') {
      ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, this.tSaida / (this.pulou ? c.saidaPulando : c.saida)) + ')';
      ctx.fillRect(0, 0, W, H);
    } else if (this.estado === 'carregando') {
      ctx.globalAlpha = Math.min(1, this.tGeral);
      texto(ctx, this.r.estilo, this.r.textos.cenaCarregando, W / 2, H / 2, 44, {});
      ctx.globalAlpha = 1;
    }
  }

  // Quadro com a câmera lenta: zoom e centro (0..1 da imagem) de "de" até "para".
  desenharQuadro(ctx, q, t, alfa) {
    const u = this.urlQuadro(q);
    if (!u || alfa <= 0) return;
    const im = imagem(u);
    if (!im.pronta) return;
    const { W, H } = this.r, c = this.cfg, img = im.img;
    const cam = q.camera || {}, de = cam.de || { zoom: 1, x: 0.5, y: 0.5 }, para = cam.para || de;
    const k = suave(t / (this.duracaoQuadro(q) + c.transicao));
    const zoom = misturar(de.zoom || 1, para.zoom || 1, k);
    const s = Math.max(W / img.width, H / img.height) * zoom;
    const vw = W / s, vh = H / s;
    let cx = misturar(de.x ?? 0.5, para.x ?? 0.5, k) * img.width, cy = misturar(de.y ?? 0.5, para.y ?? 0.5, k) * img.height;
    cx = Math.max(vw / 2, Math.min(img.width - vw / 2, cx));
    cy = Math.max(vh / 2, Math.min(img.height - vh / 2, cy));
    ctx.globalAlpha = alfa;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, cx - vw / 2, cy - vh / 2, vw, vh, 0, 0, W, H);
    ctx.imageSmoothingQuality = 'low';   // v0.22.0: ficava ligada e deixava a partida inteira de 3 a 5 vezes mais lenta
    ctx.globalAlpha = 1;
  }

  // v0.14.1: retrato SEM moldura, saindo da caixa da legenda: a base do desenho fica na base da
  // caixa (o corte do busto some na borda) e a cabeça passa por cima. Enquanto a fala toca, um
  // balanço leve (sobe e desce e pulsa um pouco). O retrato é pintado UMA vez no tamanho da tela
  // (cache por arquivo e altura); cada quadro só cola a imagem pronta.
  // (x, base) = centro da base; devolve a largura ocupada.
  desenharRetrato(ctx, q, x, base, alfa, altura) {
    const u = this.urlRetrato(q.quem, q.expressao), L = this.cfg.legenda;
    if (!u) return 0;
    const im = imagem(u);
    if (!im.pronta) return altura * 0.85;
    const w = Math.round(altura * im.img.width / im.img.height), k = (this.r.k || 1);
    const chave = u + '|' + altura + '|' + k;
    if (!this.pecasRetrato) this.pecasRetrato = new Map();
    let c = this.pecasRetrato.get(chave);
    if (!c) {
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(altura * k));
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(im.img, 0, 0, c.width, c.height);
      this.pecasRetrato.set(chave, c);
    }
    const tf = this.tempoDeFala(), falando = tf > 0 && tf < this.tempoFalando(q);
    const B = L.balanco || { altura: 5, pulso: 0.025, ritmo: 9 };
    const ent = Math.min(1, Math.max(0, tf + 0.6) / 0.3);   // entra subindo um pouco
    const sobe = falando ? Math.abs(Math.sin(tf * B.ritmo)) * B.altura : 0;
    const esc = 1 + (falando ? Math.sin(tf * B.ritmo * 0.5) * B.pulso : 0);
    const dw = w * esc, dh = altura * esc;
    ctx.globalAlpha = alfa;
    ctx.drawImage(c, x - dw / 2, base - dh - sobe + (1 - ent) * 18, dw, dh);
    ctx.globalAlpha = 1;
    return w;
  }

  // Quebra o texto em linhas de até "largura" (a primeira linha tem "recuo" a menos).
  quebrar(ctx, txt, tam, largura, recuo) {
    ctx.font = fonteCss(this.r.estilo, tam, false);
    const linhas = [];
    let atual = '';
    for (const pal of txt.split(' ')) {
      const tent = atual ? atual + ' ' + pal : pal;
      const lim = largura - (linhas.length ? 0 : recuo);
      if (ctx.measureText(tent).width > lim && atual) { linhas.push(atual); atual = pal; } else atual = tent;
    }
    if (atual) linhas.push(atual);
    return linhas;
  }

  // Legenda: UMA faixa na parte de baixo (sobre a faixa de cinema), com o retrato
  // pequeno ao lado e o nome de quem fala na cor do personagem no começo do texto.
  // Até "maxLinhas" linhas: se não couber, a letra diminui até "tamanhoMinimo".
  // Sem legenda (opção desligada): só o retrato pequeno com o nome.
  desenharLegenda(ctx, q, alfa, semTexto) {
    const { W, H } = this.r, c = this.cfg, L = c.legenda, e = this.r.estilo;
    const p = this.r.personagens[q.quem], urlR = p ? this.urlRetrato(q.quem, q.expressao) : null, comRetrato = !!urlR;
    // largura que o retrato ocupa ao lado do texto (altura L.retrato, proporção da imagem)
    const altR = Math.round(L.retrato * ((p && p.escalaRetrato) || 1));
    const imR = urlR ? imagem(urlR) : null, wr = comRetrato ? Math.round(altR * (imR.pronta ? imR.img.width / imR.img.height : 0.85) * (L.larguraUtil || 0.8)) : 0;
    const prefixo = p ? p.nome + ': ' : '';
    let tam = Math.max(L.tamanho, this.r.letraMinima || 0), linhas = [], recuo = 0;
    if (!semTexto) {
      for (;;) {
        ctx.font = fonteCss(e, tam, true);
        recuo = prefixo ? ctx.measureText(prefixo).width : 0;
        linhas = this.quebrar(ctx, q.legenda, tam, L.larguraMax, recuo);
        if (linhas.length <= L.maxLinhas || tam <= Math.max(L.tamanhoMinimo, this.r.letraMinima || 0)) break;
        tam -= 2;
      }
    }
    const passo = tam * 1.22;
    let largura = 0;
    if (!semTexto) {
      ctx.font = fonteCss(e, tam, false);
      linhas.forEach((l, i) => { largura = Math.max(largura, ctx.measureText(l).width + (i ? 0 : recuo)); });
    }
    const altTexto = semTexto ? 0 : linhas.length * passo;
    const blocoL = (comRetrato ? wr + L.espaco : 0) + largura;
    const fl = this.legendaFlutuante;   // apresentação do chefe: caixa acima da faixa de baixo
    let alt, by, x0 = semTexto ? L.margem : W / 2 - blocoL / 2;
    ctx.globalAlpha = alfa;
    if (fl) {
      alt = Math.max(altTexto, comRetrato ? L.alturaCaixa || 0 : 0) + L.folga * 2;
      by = fl.base - fl.margem - alt;
      caminhoRetanguloArredondado(ctx, x0 - fl.folgaLados, by, blocoL + fl.folgaLados * 2, alt, fl.raio);
      ctx.fillStyle = L.fundo;
      ctx.fill();
    } else {
      alt = Math.max(c.faixas * H, Math.max(altTexto, comRetrato ? L.alturaCaixa || 0 : 0) + L.folga * 2);
      by = H - alt;
      // faixa (por cima da faixa de cinema; se a legenda for mais alta, invade pouco o quadro)
      ctx.fillStyle = L.fundo;
      ctx.fillRect(0, by, W, alt);
    }
    const cy = by + alt / 2;
    if (comRetrato) {
      // o retrato fica na base da caixa e "sai" por cima dela (sem círculo nem fundo)
      this.desenharRetrato(ctx, q, x0 + wr / 2, by + alt + (L.baseRetrato || 0), alfa, altR);
      x0 += wr + L.espaco;
      if (semTexto) texto(ctx, e, p.nome, x0, cy, L.tamanhoNome, { cor: p.cor, titulo: true, alinhamento: 'left' });
      ctx.globalAlpha = alfa;
    }
    let y = cy - altTexto / 2 + passo / 2;
    linhas.forEach((l, i) => {
      let x = x0;
      if (i === 0 && prefixo) {
        texto(ctx, e, prefixo, x, y, tam, { cor: p.cor, titulo: true, alinhamento: 'left' });
        x += recuo;
      }
      texto(ctx, e, l, x, y, tam, { cor: '#ffffff', alinhamento: 'left' });
      y += passo;
    });
    ctx.globalAlpha = 1;
  }

  // Dica "A Pular" na faixa de cima, só para quem já assistiu até o fim.
  desenharAjuda() {
    if (this.estado === 'saindo' || this.estado === 'fim') return;
    this.dicaPular(1);
  }
  dicaPular(alfa) { if (this.r.podePular && this.r.dica) this.r.dica('A', this.r.textos.dicas.pular, this.cfg.ajuda, alfa); }
}
